/**
 * Category Screen — Shows eligible schemes for a specific category
 */

import { useEffect, useState } from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../../constants/Colors";
import { Strings } from "../../constants/Strings";
import { useLanguage } from "../../hooks/useLanguage";
import { useVoice } from "../../hooks/useVoice";
import { useAuth } from "../../hooks/useAuth";
import { SchemeCard } from "../../components/ui/SchemeCard";
import { SchemeCardSkeleton } from "../../components/ui/Skeleton";
import { getEligibleSchemes, type UserProfile } from "../../lib/eligibility";
import { buildProfile } from "../(tabs)/home";
import type { Scheme } from "../../types/database";

export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { t, lang } = useLanguage();
  const { speak } = useVoice();
  const { currentUser } = useAuth();

  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryName, setCategoryName] = useState("");
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!currentUser || !id) return;
    const fetchSchemes = async () => {
      try {
        const profile = buildProfile(currentUser as unknown as Record<string, unknown>);
        const eligible = await getEligibleSchemes(profile, id);
        setSchemes(eligible);

        // Get category name
        if (eligible.length > 0) {
          const { appDb } = await import("../../lib/supabase/appDb");
          const { data } = await appDb
            .from("scheme_categories")
            .select("name_en, name_ta")
            .eq("id", id)
            .single();
          if (data) {
            setCategoryName(lang === "ta" ? data.name_ta : data.name_en);
          }
        }
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    fetchSchemes();
  }, [currentUser, id]);

  // Speak title when loaded
  useEffect(() => {
    if (categoryName && !loading) {
      speak(`${categoryName}. ${schemes.length} ${lang === "ta" ? "திட்டங்கள்" : "schemes"}`);
    }
  }, [categoryName, loading]);

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => {
            speak(lang === "ta" ? "பின்" : "Back");
            router.back();
          }}
          style={styles.backBtn}
        >
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {categoryName || t(Strings.common.loading)}
          </Text>
          {!loading && (
            <Text style={styles.headerCount}>
              {t(Strings.category.eligibleCount, { count: String(schemes.length) })}
            </Text>
          )}
        </View>
      </View>

      {/* Content */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => <SchemeCardSkeleton key={i} />)
        ) : error ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>⚠️</Text>
            <Text style={styles.emptyText}>{t(Strings.common.networkError)}</Text>
            <TouchableOpacity
              style={styles.retryBtn}
              onPress={() => {
                setError(false);
                setLoading(true);
              }}
            >
              <Text style={styles.retryText}>{t(Strings.common.retry)}</Text>
            </TouchableOpacity>
          </View>
        ) : schemes.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📋</Text>
            <Text style={styles.emptyText}>{t(Strings.category.noSchemes)}</Text>
            <TouchableOpacity
              style={styles.retryBtn}
              onPress={() => router.push("/(tabs)/profile")}
            >
              <Text style={styles.retryText}>{t(Strings.category.updateProfile)}</Text>
            </TouchableOpacity>
          </View>
        ) : (
          schemes.map((scheme) => (
            <SchemeCard
              key={scheme.id}
              id={scheme.id}
              nameEn={scheme.name_en}
              nameTa={scheme.name_ta}
              benefitsEn={scheme.benefits_en || ""}
              benefitsTa={scheme.benefits_ta || ""}
              department={scheme.department || ""}
              launchedBy={scheme.launched_by as "state" | "central"}
            />
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primaryBg,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  backIcon: { fontSize: 20, color: Colors.primary, fontWeight: "700" },
  headerCenter: { flex: 1 },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  headerCount: {
    fontSize: 13,
    color: Colors.primary,
    fontWeight: "600",
    marginTop: 2,
  },
  scroll: { flex: 1 },
  scrollContent: { padding: 16 },
  emptyState: {
    alignItems: "center",
    paddingVertical: 60,
  },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: "center",
    marginBottom: 16,
    paddingHorizontal: 20,
  },
  retryBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    minHeight: 48,
    justifyContent: "center",
  },
  retryText: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.textInverse,
  },
});
