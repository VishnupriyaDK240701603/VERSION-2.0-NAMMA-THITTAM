/**
 * Apply Screen — In-app browser + Floating Bot
 * Opens govt portal with form-filling guidance bot overlay.
 */

import { useState, useRef, useCallback, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Linking,
  ActivityIndicator,
  BackHandler,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { WebView } from "react-native-webview";
import type WebViewType from "react-native-webview";
import { Colors } from "../../constants/Colors";
import { Strings } from "../../constants/Strings";
import { useLanguage } from "../../hooks/useLanguage";
import { useAuth } from "../../hooks/useAuth";
import { appDb } from "../../lib/supabase/appDb";
import { stopSpeaking } from "../../lib/chatbot/voiceOutput";
import FloatingBot from "../../components/FloatingBot/FloatingBot";
import { pageContentScript, clearHighlightsScript, EMPTY_PAGE } from "../../lib/floatingBot";
import type { PageContent } from "../../lib/floatingBot";
import type { Scheme } from "../../types/database";

type BotState = "minimized" | "expanded" | "dismissed";

function normalizeApplyUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;

  const withProtocol = trimmed.startsWith("www.") ? `https://${trimmed}` : trimmed;
  if (!/^https?:\/\//i.test(withProtocol)) return null;

  try {
    const parsed = new URL(withProtocol);
    return parsed.toString();
  } catch {
    return null;
  }
}

export default function ApplyScreen() {
  const router = useRouter();
  const { t, lang } = useLanguage();
  const { currentUser } = useAuth();
  const params = useLocalSearchParams<{ schemeId: string; schemeName: string }>();
  const webViewRef = useRef<WebViewType>(null) as React.RefObject<WebViewType>;

  const [pageLoading, setPageLoading] = useState(true);
  const [pageContent, setPageContent] = useState<PageContent>(EMPTY_PAGE);
  const [botState, setBotState] = useState<BotState>("minimized");
  const [scheme, setScheme] = useState<Scheme | null>(null);
  const [applyUrl, setApplyUrl] = useState("");
  const [urlError, setUrlError] = useState(false);
  const [canGoBack, setCanGoBack] = useState(false);
  const [showAppliedSheet, setShowAppliedSheet] = useState(false);

  const schemeId = params.schemeId || "";
  const schemeName = params.schemeName || "";

  // Fetch scheme data
  useEffect(() => {
    if (!schemeId) return;
    const fetchScheme = async () => {
      try {
        const { data } = await appDb.from("schemes").select("*").eq("id", schemeId).single();
        if (!data) {
          setUrlError(true);
          return;
        }

        const { data: docs } = await appDb.from("scheme_documents").select("*").eq("scheme_id", schemeId);

        const nextScheme = { ...data, documents: docs || [] } as Scheme;
        const normalizedUrl = normalizeApplyUrl(nextScheme.apply_url);
        setScheme(nextScheme);
        if (normalizedUrl) {
          setApplyUrl(normalizedUrl);
          setUrlError(false);
        } else {
          setApplyUrl("");
          setUrlError(true);
        }
      } catch (err) {
        console.error("[apply] Failed to fetch scheme:", err);
        setUrlError(true);
      }
    };

    fetchScheme();
  }, [schemeId]);

  // Auto-expand bot after 2 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      if (botState === "minimized") setBotState("expanded");
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  // Handle Android back button
  useEffect(() => {
    const handler = BackHandler.addEventListener("hardwareBackPress", () => {
      if (canGoBack) {
        webViewRef.current?.goBack();
        return true;
      }
      handleExit();
      return true;
    });
    return () => handler.remove();
  }, [canGoBack]);

  // Handle messages from WebView (page scans)
  const handlePageMessage = useCallback((event: { nativeEvent: { data: string } }) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === "PAGE_CONTENT") {
        setPageContent({ fields: data.fields, pageTitle: data.pageTitle, bodyText: data.bodyText });
      }
    } catch {
      /* ignore */
    }
  }, []);

  // Handle navigation changes
  const handleNavChange = useCallback(
    (navState: { loading: boolean; canGoBack: boolean; url: string }) => {
      setCanGoBack(navState.canGoBack);
      if (!navState.loading) {
        // Re-scan new page
        webViewRef.current?.injectJavaScript(pageContentScript);
        webViewRef.current?.injectJavaScript(clearHighlightsScript);
      }
    },
    []
  );

  // Handle WebView errors — fallback to system browser
  const handleError = useCallback(() => {
    if (!applyUrl) return;
    const msg =
      lang === "ta"
        ? "திட்ட இணையதளம் வெளி உலாவியில் திறக்கப்பட்டது. விண்ணப்பித்த பின் திரும்பி வாருங்கள்."
        : "Opening in external browser. Come back after applying.";
    Alert.alert("", msg, [
      {
        text: "OK",
        onPress: () => {
          Linking.openURL(applyUrl);
          router.back();
        },
      },
    ]);
  }, [applyUrl, lang]);

  // Exit confirmation
  const handleExit = () => {
    stopSpeaking();
    Alert.alert(lang === "ta" ? "விண்ணப்பத்தை விட்டு வெளியேறவா?" : "Leave application?", "", [
      { text: lang === "ta" ? "இல்லை — தொடர்க" : "No — Continue", style: "cancel" },
      { text: lang === "ta" ? "ஆம் — வெளியேறு" : "Yes — Exit", onPress: () => router.back() },
    ]);
  };

  // Mark as applied
  const handleMarkApplied = async () => {
    if (!currentUser || !schemeId) return;
    const userId = (currentUser as unknown as Record<string, unknown>).id as string;
    try {
      const { error } = await appDb.from("applied_schemes").upsert(
        {
          user_id: userId,
          scheme_id: schemeId,
          status: "applied",
          applied_at: new Date().toISOString(),
        },
        { onConflict: "user_id,scheme_id" }
      );
      if (error) throw error;
      setShowAppliedSheet(false);
      Alert.alert(
        "✅",
        lang === "ta" ? "விண்ணப்பம் பதிவு செய்யப்பட்டது!" : "Application recorded!",
        [{ text: "OK", onPress: () => router.back() }]
      );
    } catch (err) {
      console.error("[handleMarkApplied] Error:", err);
      setShowAppliedSheet(false);
      Alert.alert(
        lang === "ta" ? "பிழை" : "Error",
        lang === "ta" ? "பதிவு செய்ய முடியவில்லை." : "Could not record. Please try again."
      );
    }
  };

  const userProfile = (currentUser as unknown as Record<string, unknown>) || {};

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleExit} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title} numberOfLines={1}>
          {schemeName || t(Strings.floatingBot.applyTitle)}
        </Text>
        <TouchableOpacity onPress={() => setShowAppliedSheet(true)} style={styles.doneBtn}>
          <Text style={styles.doneBtnText}>✓</Text>
        </TouchableOpacity>
      </View>

      {/* WebView + Bot */}
      <View style={{ flex: 1 }}>
        {urlError ? (
          <View style={styles.loader}>
            <Text style={styles.errorTitle}>
              {lang === "ta" ? "சரியான விண்ணப்ப இணைப்பு இல்லை" : "Application link unavailable"}
            </Text>
            <Text style={styles.errorText}>
              {lang === "ta"
                ? "இந்த திட்டத்திற்கான அதிகாரப்பூர்வ விண்ணப்ப இணையதளம் தரவுத்தளத்தில் சரியாக இல்லை. திட்ட விவரப் பக்கத்தில் உள்ள உதவி எண்ணை பயன்படுத்தி உறுதிப்படுத்தவும்."
                : "The official application website for this scheme is missing or invalid in the database. Please use the helpline on the scheme detail page to confirm the correct portal."}
            </Text>
            <TouchableOpacity style={styles.errorBtn} onPress={() => router.back()}>
              <Text style={styles.errorBtnText}>
                {lang === "ta" ? "திரும்ப செல்லவும்" : "Go back"}
              </Text>
            </TouchableOpacity>
          </View>
        ) : applyUrl ? (
          <WebView
            ref={webViewRef}
            source={{ uri: applyUrl }}
            style={{ flex: 1 }}
            onLoadStart={() => setPageLoading(true)}
            onLoadEnd={() => {
              setPageLoading(false);
              webViewRef.current?.injectJavaScript(pageContentScript);
            }}
            onMessage={handlePageMessage}
            onNavigationStateChange={handleNavChange}
            onError={handleError}
            onHttpError={handleError}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            startInLoadingState={true}
            renderLoading={() => (
              <View style={styles.loader}>
                <ActivityIndicator size="large" color={Colors.primary} />
                <Text style={styles.loaderText}>{t(Strings.floatingBot.loading)}</Text>
              </View>
            )}
          />
        ) : (
          <View style={styles.loader}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={styles.loaderText}>{t(Strings.floatingBot.loading)}</Text>
          </View>
        )}

        {/* Loading overlay */}
        {pageLoading && applyUrl && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="small" color={Colors.primary} />
          </View>
        )}

        {/* Floating Bot — Expanded */}
        {botState === "expanded" && scheme && (
          <FloatingBot
            scheme={scheme}
            userProfile={userProfile}
            pageContent={pageContent}
            webViewRef={webViewRef}
            language={lang === "ta" ? "tamil" : "english"}
            onMinimize={() => setBotState("minimized")}
            onClose={() => setBotState("dismissed")}
          />
        )}

        {/* Minimized Pill */}
        {botState === "minimized" && (
          <TouchableOpacity
            style={styles.pill}
            onPress={() => setBotState("expanded")}
            activeOpacity={0.8}
          >
            <Text style={styles.pillIcon}>🤖</Text>
            <Text style={styles.pillText}>{t(Strings.floatingBot.needHelp)}</Text>
          </TouchableOpacity>
        )}

        {/* Dismissed — Restore Button */}
        {botState === "dismissed" && (
          <TouchableOpacity
            style={styles.restoreBtn}
            onPress={() => setBotState("minimized")}
            activeOpacity={0.8}
          >
            <Text style={styles.restoreIcon}>🤖</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Applied Bottom Sheet */}
      {showAppliedSheet && (
        <View style={styles.sheetOverlay}>
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>{t(Strings.floatingBot.appliedQuestion)}</Text>
            <View style={styles.sheetBtns}>
              <TouchableOpacity style={styles.sheetBtnYes} onPress={handleMarkApplied}>
                <Text style={styles.sheetBtnYesText}>{t(Strings.floatingBot.appliedYes)}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.sheetBtnNo}
                onPress={() => setShowAppliedSheet(false)}
              >
                <Text style={styles.sheetBtnNoText}>{t(Strings.floatingBot.appliedNo)}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: Colors.primary,
    gap: 8,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  backIcon: { fontSize: 18, color: Colors.textInverse, fontWeight: "700" },
  title: { flex: 1, fontSize: 15, fontWeight: "700", color: Colors.textInverse },
  doneBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  doneBtnText: { fontSize: 18, color: Colors.textInverse, fontWeight: "700" },
  loader: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.background,
  },
  loaderText: { marginTop: 12, fontSize: 14, color: Colors.textSecondary },
  errorTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.textPrimary,
    textAlign: "center",
    marginBottom: 10,
  },
  errorText: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: "center",
    lineHeight: 21,
    paddingHorizontal: 28,
  },
  errorBtn: {
    marginTop: 18,
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  errorBtnText: { fontSize: 15, fontWeight: "700", color: Colors.textInverse },
  loadingOverlay: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "rgba(255,255,255,0.9)",
    borderRadius: 16,
    padding: 6,
  },
  pill: {
    position: "absolute",
    bottom: 16,
    right: 16,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.primary,
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 10,
    elevation: 6,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    gap: 6,
  },
  pillIcon: { fontSize: 18 },
  pillText: { fontSize: 14, fontWeight: "600", color: Colors.textInverse },
  restoreBtn: {
    position: "absolute",
    bottom: 16,
    right: 16,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
    elevation: 6,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  restoreIcon: { fontSize: 22 },
  sheetOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    paddingBottom: 40,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.textPrimary,
    textAlign: "center",
    marginBottom: 20,
  },
  sheetBtns: { flexDirection: "row", gap: 12 },
  sheetBtnYes: {
    flex: 1,
    backgroundColor: Colors.success,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  sheetBtnYesText: { fontSize: 15, fontWeight: "700", color: Colors.textInverse },
  sheetBtnNo: {
    flex: 1,
    backgroundColor: "#F0F0F0",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  sheetBtnNoText: { fontSize: 15, fontWeight: "700", color: Colors.textSecondary },
});
