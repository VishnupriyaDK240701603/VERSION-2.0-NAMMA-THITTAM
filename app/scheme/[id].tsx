/**
 * Scheme Detail Screen
 *
 * Full scheme info: benefits, eligibility, documents, notes, helpline, apply.
 */

import { useEffect, useState } from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput,
  Share, Linking, Alert, Modal, ActivityIndicator,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../../constants/Colors";
import { Strings } from "../../constants/Strings";
import { useLanguage } from "../../hooks/useLanguage";
import { useVoice } from "../../hooks/useVoice";
import { useAuth } from "../../hooks/useAuth";
import { appDb } from "../../lib/supabase/appDb";
import { toBool } from "../../utils/safeCast";
import {
  calculateEligibilityPercentage,
  type EligibilityRules,
} from "../../lib/eligibility";
import { buildProfile } from "../(tabs)/home";
import { Skeleton } from "../../components/ui/Skeleton";

interface SchemeDoc {
  id: string;
  document_name_en: string;
  document_name_ta: string;
  is_mandatory: boolean;
  notes_en: string | null;
  notes_ta: string | null;
}

export default function SchemeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { t, lang } = useLanguage();
  const { speak } = useVoice();
  const { currentUser } = useAuth();

  const [scheme, setScheme] = useState<Record<string, unknown> | null>(null);
  const [docs, setDocs] = useState<SchemeDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [savingSavedState, setSavingSavedState] = useState(false);
  const [notes, setNotes] = useState("");
  const [showApplySheet, setShowApplySheet] = useState(false);
  const [eligResult, setEligResult] = useState<{ met: string[]; not_met: string[]; met_ta: string[]; not_met_ta: string[]; percentage: number } | null>(null);

  useEffect(() => {
    if (!id) return;
    const fetch = async () => {
      try {
        // Fetch scheme
        const { data: s } = await appDb.from("schemes").select("*").eq("id", id).single();
        setScheme(s);

        // Fetch documents
        const { data: d } = await appDb.from("scheme_documents").select("*").eq("scheme_id", id);
        setDocs((d ?? []).map((doc: Record<string, unknown>) => ({
          ...doc,
          is_mandatory: toBool(doc.is_mandatory),
        })) as SchemeDoc[]);

        // Check if saved
        if (currentUser?.id) {
          const { data: saved } = await appDb
            .from("saved_schemes")
            .select("id")
            .eq("user_id", currentUser.id)
            .eq("scheme_id", id)
            .maybeSingle();
          setIsSaved(!!saved);

          // Fetch notes — handle both possible column names
          console.log("[scheme-detail] Fetching note for scheme:", id);
          const { data: noteData, error: noteError } = await appDb
            .from("scheme_notes")
            .select("note_content")
            .eq("user_id", currentUser.id)
            .eq("scheme_id", id)
            .maybeSingle();

          if (noteError) {
            console.warn("[scheme-detail] Note fetch error:", JSON.stringify(noteError));
            // Fallback: try note_text column
            if (
              noteError.message?.includes("note_content") ||
              noteError.code === "42703"
            ) {
              const { data: fallbackNote } = await appDb
                .from("scheme_notes")
                .select("note_text")
                .eq("user_id", currentUser.id)
                .eq("scheme_id", id)
                .maybeSingle();
              if (fallbackNote) {
                setNotes((fallbackNote as Record<string, unknown>).note_text as string || "");
                console.log("[scheme-detail] Loaded note via note_text fallback");
              }
            }
          } else if (noteData) {
            setNotes((noteData as Record<string, unknown>).note_content as string || "");
            console.log("[scheme-detail] Loaded note via note_content");
          }
        }

        // Calculate eligibility
        if (s && currentUser) {
          const profile = buildProfile(currentUser as unknown as Record<string, unknown>);
          const result = calculateEligibilityPercentage(
            profile,
            (s as Record<string, unknown>).eligibility_rules as EligibilityRules
          );
          setEligResult(result);
        }
      } catch (err) {
        console.error("[scheme-detail] Error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id, currentUser]);

  const toggleSave = async () => {
    if (!currentUser?.id || !id || savingSavedState) return;
    const nextSaved = !isSaved;
    setSavingSavedState(true);
    setIsSaved(nextSaved);
    try {
      if (!nextSaved) {
        const { error } = await appDb.from("saved_schemes").delete().eq("user_id", currentUser.id).eq("scheme_id", id);
        if (error) throw error;
        speak(t(Strings.schemeDetail.unsaved));
      } else {
        const { error } = await appDb
          .from("saved_schemes")
          .upsert(
            { user_id: currentUser.id, scheme_id: id },
            { onConflict: "user_id,scheme_id" }
          );
        if (error) throw error;
        speak(t(Strings.schemeDetail.saved));
      }
    } catch (err) {
      setIsSaved(!nextSaved);
      console.error("[toggleSave] Error:", err);
      Alert.alert(lang === "ta" ? "பிழை" : "Error", lang === "ta" ? "சேமிக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்." : "Could not save. Please try again.");
    } finally {
      setSavingSavedState(false);
    }
  };

  const [savingNote, setSavingNote] = useState(false);

  const saveNotes = async () => {
    if (!currentUser?.id || !id) {
      console.warn("[saveNotes] Missing user or scheme ID", { userId: currentUser?.id, schemeId: id });
      return;
    }
    const trimmedNotes = notes.trim();
    if (!trimmedNotes) {
      Alert.alert(
        lang === "ta" ? "குறிப்பு காலியாக உள்ளது" : "Note is empty",
        lang === "ta" ? "சேமிப்பதற்கு முன் குறிப்பை எழுதுங்கள்." : "Write a note before saving."
      );
      return;
    }

    setSavingNote(true);
    const now = new Date().toISOString();

    console.log("[saveNotes] Saving note...", {
      userId: currentUser.id,
      schemeId: id,
      contentLength: trimmedNotes.length,
    });

    try {
      // Primary attempt: use note_content column
      const { data, error } = await appDb
        .from("scheme_notes")
        .upsert(
          {
            user_id: currentUser.id,
            scheme_id: id,
            note_content: trimmedNotes,
            updated_at: now,
          },
          { onConflict: "user_id,scheme_id" }
        )
        .select("id");

      if (error) {
        console.error("[saveNotes] Primary upsert error:", JSON.stringify(error));

        // Fallback: if the column is named note_text instead of note_content
        if (
          error.message?.includes("note_content") ||
          error.code === "PGRST204" ||
          error.code === "42703"
        ) {
          console.log("[saveNotes] Retrying with note_text column...");
          const { data: fallbackData, error: fallbackError } = await appDb
            .from("scheme_notes")
            .upsert(
              {
                user_id: currentUser.id,
                scheme_id: id,
                note_text: trimmedNotes,
                updated_at: now,
              },
              { onConflict: "user_id,scheme_id" }
            )
            .select("id");

          if (fallbackError) {
            console.error("[saveNotes] Fallback upsert error:", JSON.stringify(fallbackError));
            throw fallbackError;
          }
          console.log("[saveNotes] Fallback success:", fallbackData);
        } else {
          throw error;
        }
      } else {
        console.log("[saveNotes] Primary success:", data);
      }

      // Verify the note was actually persisted
      const { data: verifyData, error: verifyError } = await appDb
        .from("scheme_notes")
        .select("id, note_content")
        .eq("user_id", currentUser.id)
        .eq("scheme_id", id)
        .maybeSingle();

      if (verifyError) {
        console.warn("[saveNotes] Verify read error:", JSON.stringify(verifyError));
      } else {
        console.log("[saveNotes] Verified saved note:", verifyData);
      }

      setNotes(trimmedNotes);
      speak(lang === "ta" ? "குறிப்பு சேமிக்கப்பட்டது" : "Notes saved");
      Alert.alert(
        "✅",
        lang === "ta" ? "குறிப்பு சேமிக்கப்பட்டது!" : "Notes saved successfully!"
      );
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : JSON.stringify(err);
      console.error("[saveNotes] Final error:", errMsg);
      Alert.alert(
        lang === "ta" ? "பிழை" : "Error",
        lang === "ta"
          ? "குறிப்பு சேமிக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்."
          : `Could not save note. ${errMsg}`
      );
    } finally {
      setSavingNote(false);
    }
  };

  const handleApply = async () => {
    if (!scheme) return;
    const url = scheme.apply_url as string;
    const sName = lang === "ta" ? (scheme.name_ta as string) : (scheme.name_en as string);
    speak(t(Strings.schemeDetail.goingToApply));
    if (url) {
      // Open in-app browser with floating bot
      router.push({
        pathname: "/apply/[schemeId]",
        params: { schemeId: id, applyUrl: url, schemeName: sName },
      });
    }
  };

  const markAsApplied = async () => {
    if (!currentUser?.id || !id) return;
    try {
      const { error } = await appDb.from("applied_schemes").upsert({
        user_id: currentUser.id,
        scheme_id: id,
        status: "applied",
        applied_at: new Date().toISOString(),
      }, { onConflict: "user_id,scheme_id" });
      if (error) throw error;
      speak(t(Strings.schemeDetail.applied));
      setShowApplySheet(false);
      router.push("/(tabs)/applications");
    } catch (err) {
      console.error("[markAsApplied] Error:", err);
      Alert.alert(lang === "ta" ? "பிழை" : "Error", lang === "ta" ? "நிலையை புதுப்பிக்க முடியவில்லை." : "Could not update status. Please try again.");
      setShowApplySheet(false);
    }
  };

  const handleShare = async () => {
    if (!scheme) return;
    const name = lang === "ta" ? scheme.name_ta : scheme.name_en;
    await Share.share({
      message: `${name}\n${scheme.apply_url || ""}`,
    });
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}><Skeleton width={200} height={24} /></View>
        <View style={{ padding: 16 }}>
          <Skeleton width="100%" height={30} />
          <Skeleton width="70%" height={20} style={{ marginTop: 12 }} />
          <Skeleton width="100%" height={100} style={{ marginTop: 20 }} />
          <Skeleton width="100%" height={100} style={{ marginTop: 16 }} />
        </View>
      </SafeAreaView>
    );
  }

  if (!scheme) return null;

  const name = String(lang === "ta" ? (scheme.name_ta ?? "") : (scheme.name_en ?? ""));
  const benefits = String(lang === "ta" ? (scheme.benefits_ta ?? "") : (scheme.benefits_en ?? ""));
  const description = String(lang === "ta" ? (scheme.description_ta ?? "") : (scheme.description_en ?? ""));
  const launchedBy = scheme.launched_by === "state"
    ? t(Strings.category.stateScheme) : t(Strings.category.centralScheme);
  const met = lang === "ta" ? (eligResult?.met_ta ?? []) : (eligResult?.met ?? []);
  const notMet = lang === "ta" ? (eligResult?.not_met_ta ?? []) : (eligResult?.not_met ?? []);

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={toggleSave} style={[styles.actionBtn, savingSavedState && { opacity: 0.6 }]} disabled={savingSavedState}>
            <Text style={styles.actionIcon}>{isSaved ? "🔖" : "🏷️"}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleShare} style={styles.actionBtn}>
            <Text style={styles.actionIcon}>📤</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Title */}
        <Text style={styles.title}>{name}</Text>
        <Text style={styles.dept}>{String(scheme.department ?? "")}</Text>
        <View style={styles.badges}>
          <View style={[styles.badge, { backgroundColor: scheme.launched_by === "state" ? Colors.stateBadge : Colors.centralBadge }]}>
            <Text style={styles.badgeText}>{launchedBy}</Text>
          </View>
          {eligResult && (
            <View style={[styles.badge, { backgroundColor: eligResult.percentage === 100 ? Colors.success : Colors.accent }]}>
              <Text style={styles.badgeText}>{eligResult.percentage}% {lang === "ta" ? "பொருத்தம்" : "Match"}</Text>
            </View>
          )}
        </View>

        {/* Not Eligible Banner */}
        {eligResult && eligResult.percentage < 100 && (
          <View style={styles.notEligibleBanner}>
            <Text style={styles.notEligibleIcon}>⚠️</Text>
            <Text style={styles.notEligibleText}>{t(Strings.search.notEligibleBanner)}</Text>
          </View>
        )}

        {/* Description */}
        {description ? <Text style={styles.description}>{description}</Text> : null}

        {/* Benefits */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{t(Strings.schemeDetail.benefits)}</Text>
            <TouchableOpacity onPress={() => speak(benefits)}>
              <Text style={styles.listenBtn}>🔊 {t(Strings.schemeDetail.listen)}</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.sectionCard}>
            <Text style={styles.sectionText}>{benefits}</Text>
          </View>
        </View>

        {/* Eligibility */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{t(Strings.schemeDetail.eligibility)}</Text>
            <TouchableOpacity onPress={() => speak(met.join(". "))}>
              <Text style={styles.listenBtn}>🔊 {t(Strings.schemeDetail.listen)}</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.sectionCard}>
            {met.map((item, i) => (
              <View key={`met-${i}`} style={styles.criteriaRow}>
                <Text style={styles.checkIcon}>✅</Text>
                <Text style={styles.criteriaText}>{item}</Text>
              </View>
            ))}
            {notMet.map((item, i) => (
              <View key={`notmet-${i}`} style={styles.criteriaRow}>
                <Text style={styles.checkIcon}>❌</Text>
                <Text style={[styles.criteriaText, { color: Colors.error }]}>{item}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Documents */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t(Strings.schemeDetail.documents)}</Text>
          <View style={styles.sectionCard}>
            {docs.map((doc) => (
              <TouchableOpacity
                key={doc.id}
                style={styles.docRow}
                onPress={() => speak(lang === "ta" ? doc.document_name_ta : doc.document_name_en)}
              >
                <Text style={styles.docName}>
                  {lang === "ta" ? doc.document_name_ta : doc.document_name_en}
                </Text>
                {doc.is_mandatory && (
                  <Text style={styles.mandatoryTag}>{t(Strings.schemeDetail.mandatory)} *</Text>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Notes */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t(Strings.schemeDetail.myNotes)}</Text>
          <TextInput
            style={styles.notesInput}
            value={notes}
            onChangeText={setNotes}
            placeholder={t(Strings.schemeDetail.notesPlaceholder)}
            placeholderTextColor={Colors.textSecondary}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
          {notes.trim().length > 0 && (
            <TouchableOpacity
              style={[styles.saveNotesBtn, savingNote && { opacity: 0.6 }]}
              onPress={saveNotes}
              disabled={savingNote}
              activeOpacity={0.7}
            >
              {savingNote ? (
                <ActivityIndicator size="small" color={Colors.textInverse} />
              ) : (
                <Text style={styles.saveNotesText}>{t(Strings.common.save)}</Text>
              )}
            </TouchableOpacity>
          )}
        </View>

        {/* Helpline */}
        {scheme.helpline_number ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t(Strings.schemeDetail.helpline)}</Text>
            <TouchableOpacity
              style={styles.helplineCard}
              onPress={() => {
                speak(String(scheme.helpline_number));
                Linking.openURL(`tel:${String(scheme.helpline_number)}`);
              }}
            >
              <Text style={styles.helplineNumber}>{String(scheme.helpline_number)}</Text>
              <Text style={styles.callBtn}>📞 {t(Strings.schemeDetail.callHelpline)}</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        <View style={{ height: 80 }} />
      </ScrollView>

      {/* Apply Button — only shown if 100% eligible */}
      {(!eligResult || eligResult.percentage === 100) && (
        <View style={styles.applyBar}>
          <TouchableOpacity style={styles.applyBtn} onPress={handleApply} activeOpacity={0.8}>
            <Text style={styles.applyText}>{t(Strings.schemeDetail.applyNow)}</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Apply Confirmation Modal */}
      <Modal visible={showApplySheet} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{t(Strings.schemeDetail.didYouApply)}</Text>
            <TouchableOpacity style={styles.modalBtnPrimary} onPress={markAsApplied}>
              <Text style={styles.modalBtnPrimaryText}>{t(Strings.schemeDetail.yesApplied)}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.modalBtnSecondary} onPress={() => setShowApplySheet(false)}>
              <Text style={styles.modalBtnSecondaryText}>{t(Strings.schemeDetail.noLater)}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingHorizontal: 16, paddingVertical: 10,
    backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.divider,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.primaryBg,
    alignItems: "center", justifyContent: "center",
  },
  backIcon: { fontSize: 20, color: Colors.primary, fontWeight: "700" },
  headerActions: { flexDirection: "row", gap: 8 },
  actionBtn: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.primaryBg,
    alignItems: "center", justifyContent: "center",
  },
  actionIcon: { fontSize: 18 },

  scroll: { flex: 1 },
  scrollContent: { padding: 16 },

  title: { fontSize: 22, fontWeight: "800", color: Colors.textPrimary, lineHeight: 30 },
  dept: { fontSize: 14, color: Colors.textSecondary, marginTop: 4 },
  badges: { flexDirection: "row", gap: 8, marginTop: 10, marginBottom: 12 },
  badge: { borderRadius: 12, paddingHorizontal: 12, paddingVertical: 4 },
  badgeText: { fontSize: 12, fontWeight: "600", color: Colors.textInverse },
  description: { fontSize: 15, color: Colors.textPrimary, lineHeight: 22, marginBottom: 8 },

  notEligibleBanner: {
    backgroundColor: "#FFF3E0", borderRadius: 12, padding: 14, marginBottom: 12,
    flexDirection: "row", alignItems: "center", gap: 10,
    borderWidth: 1, borderColor: "#FFB74D",
  },
  notEligibleIcon: { fontSize: 20 },
  notEligibleText: { fontSize: 14, fontWeight: "600", color: "#E65100", flex: 1, lineHeight: 20 },

  section: { marginTop: 16 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  sectionTitle: { fontSize: 18, fontWeight: "700", color: Colors.textPrimary, marginBottom: 8 },
  listenBtn: { fontSize: 14, color: Colors.primary, fontWeight: "600" },
  sectionCard: {
    backgroundColor: Colors.surface, borderRadius: 12, padding: 14,
    elevation: 1, shadowColor: "#000", shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04, shadowRadius: 2,
  },
  sectionText: { fontSize: 15, color: Colors.textPrimary, lineHeight: 22 },
  criteriaRow: { flexDirection: "row", alignItems: "flex-start", marginBottom: 8, gap: 8 },
  checkIcon: { fontSize: 16, marginTop: 2 },
  criteriaText: { fontSize: 15, color: Colors.textPrimary, flex: 1, lineHeight: 22 },

  docRow: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: Colors.divider,
  },
  docName: { fontSize: 15, color: Colors.textPrimary, flex: 1 },
  mandatoryTag: { fontSize: 12, color: Colors.error, fontWeight: "600" },

  notesInput: {
    backgroundColor: Colors.surface, borderRadius: 12, padding: 14, fontSize: 15,
    color: Colors.textPrimary, minHeight: 100, borderWidth: 1, borderColor: Colors.border,
  },
  saveNotesBtn: {
    backgroundColor: Colors.primary, borderRadius: 8, paddingVertical: 10,
    alignItems: "center", marginTop: 8,
  },
  saveNotesText: { fontSize: 15, fontWeight: "600", color: Colors.textInverse },

  helplineCard: {
    backgroundColor: Colors.surface, borderRadius: 12, padding: 16,
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    borderWidth: 1, borderColor: Colors.primary,
  },
  helplineNumber: { fontSize: 18, fontWeight: "700", color: Colors.primary },
  callBtn: { fontSize: 14, color: Colors.primary, fontWeight: "600" },

  applyBar: {
    position: "absolute", bottom: 0, left: 0, right: 0,
    backgroundColor: Colors.surface, padding: 16, borderTopWidth: 1, borderTopColor: Colors.divider,
  },
  applyBtn: {
    backgroundColor: Colors.primary, borderRadius: 12, paddingVertical: 16,
    alignItems: "center", minHeight: 56,
  },
  applyText: { fontSize: 18, fontWeight: "700", color: Colors.textInverse },

  modalOverlay: {
    flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: Colors.surface, borderTopLeftRadius: 20, borderTopRightRadius: 20,
    padding: 24, paddingBottom: 40,
  },
  modalTitle: { fontSize: 20, fontWeight: "700", color: Colors.textPrimary, textAlign: "center", marginBottom: 20 },
  modalBtnPrimary: {
    backgroundColor: Colors.primary, borderRadius: 12, paddingVertical: 16,
    alignItems: "center", marginBottom: 12, minHeight: 56,
  },
  modalBtnPrimaryText: { fontSize: 16, fontWeight: "700", color: Colors.textInverse },
  modalBtnSecondary: {
    backgroundColor: Colors.background, borderRadius: 12, paddingVertical: 16,
    alignItems: "center", minHeight: 56,
  },
  modalBtnSecondaryText: { fontSize: 16, fontWeight: "600", color: Colors.textSecondary },
});
