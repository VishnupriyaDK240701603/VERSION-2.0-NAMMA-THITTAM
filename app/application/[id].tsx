/**
 * Application Detail Screen — Full view with timeline, docs checklist, notes
 */

import { useEffect, useState } from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking, Alert,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../../constants/Colors";
import { Strings } from "../../constants/Strings";
import { useLanguage } from "../../hooks/useLanguage";
import { useVoice } from "../../hooks/useVoice";
import { useAuth } from "../../hooks/useAuth";
import { appDb } from "../../lib/supabase/appDb";
import { Skeleton } from "../../components/ui/Skeleton";
import { toBool } from "../../utils/safeCast";

const STATUS_COLORS: Record<string, string> = {
  applied: Colors.statusApplied, pending: Colors.statusPending,
  approved: Colors.statusApproved, rejected: Colors.statusRejected,
};
const STATUS_ICONS: Record<string, string> = {
  applied: "📋", pending: "⏳", approved: "✅", rejected: "❌",
};

interface AppDetail {
  id: string;
  scheme_id: string;
  status: string;
  applied_at: string;
  updated_at: string;
  name_en: string;
  name_ta: string;
  benefits_en: string;
  benefits_ta: string;
  department: string;
  helpline_number: string | null;
  apply_url: string | null;
}

interface DocItem {
  id: string;
  document_name_en: string;
  document_name_ta: string;
  is_mandatory: boolean;
}

export default function ApplicationDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { t, lang } = useLanguage();
  const { speak } = useVoice();
  const { currentUser } = useAuth();

  const [app, setApp] = useState<AppDetail | null>(null);
  const [docs, setDocs] = useState<DocItem[]>([]);
  const [checkedDocs, setCheckedDocs] = useState<Set<string>>(new Set());
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id || !currentUser?.id) return;
    const fetch = async () => {
      try {
        const { data } = await appDb
          .from("applied_schemes")
          .select("id, scheme_id, status, applied_at, updated_at, schemes(name_en, name_ta, benefits_en, benefits_ta, department, helpline_number, apply_url)")
          .eq("id", id)
          .single();

        if (data) {
          const s = data.schemes as unknown as Record<string, unknown> | null;
          setApp({
            id: data.id, scheme_id: data.scheme_id,
            status: data.status, applied_at: data.applied_at,
            updated_at: data.updated_at ?? data.applied_at,
            name_en: (s?.name_en as string) ?? "",
            name_ta: (s?.name_ta as string) ?? "",
            benefits_en: (s?.benefits_en as string) ?? "",
            benefits_ta: (s?.benefits_ta as string) ?? "",
            department: (s?.department as string) ?? "",
            helpline_number: (s?.helpline_number as string) ?? null,
            apply_url: (s?.apply_url as string) ?? null,
          });

          // Fetch docs
          const { data: docData } = await appDb
            .from("scheme_documents")
            .select("id, document_name_en, document_name_ta, is_mandatory")
            .eq("scheme_id", data.scheme_id);
          setDocs((docData ?? []).map((doc: Record<string, unknown>) => ({
            ...doc,
            is_mandatory: toBool(doc.is_mandatory),
          })) as DocItem[]);

          // Fetch notes
          const { data: noteData } = await appDb
            .from("scheme_notes")
            .select("note_content")
            .eq("user_id", currentUser.id)
            .eq("scheme_id", data.scheme_id)
            .maybeSingle();
          if (noteData) setNotes((noteData as Record<string, unknown>).note_content as string || "");
        }
      } catch (err) {
        console.error("[app-detail] Error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id, currentUser?.id]);

  const updateStatus = async (newStatus: string) => {
    if (!app) return;
    setApp({ ...app, status: newStatus, updated_at: new Date().toISOString() });
    speak(t(Strings.applications.statusUpdated));
    await appDb.from("applied_schemes")
      .update({ status: newStatus, updated_at: new Date().toISOString() })
      .eq("id", app.id);
  };

  const removeApp = async () => {
    if (!app) return;
    Alert.alert("", t(Strings.applications.removeTracker), [
      { text: t(Strings.common.cancel), style: "cancel" },
      {
        text: t(Strings.applications.removeTracker), style: "destructive",
        onPress: async () => {
          await appDb.from("applied_schemes").delete().eq("id", app.id);
          router.back();
        },
      },
    ]);
  };

  const toggleDoc = (docId: string) => {
    setCheckedDocs((prev) => {
      const next = new Set(prev);
      if (next.has(docId)) next.delete(docId); else next.add(docId);
      return next;
    });
  };

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
  };

  const getStatusLabel = (s: string) => {
    const map: Record<string, { en: string; ta: string }> = {
      applied: Strings.applications.applied, pending: Strings.applications.pending,
      approved: Strings.applications.approved, rejected: Strings.applications.rejected,
    };
    return map[s] ? t(map[s]) : s;
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}><Skeleton width={200} height={24} /></View>
        <View style={{ padding: 16 }}>
          <Skeleton width="100%" height={28} />
          <Skeleton width="60%" height={16} style={{ marginTop: 10 }} />
          <Skeleton width="100%" height={120} style={{ marginTop: 20 }} />
        </View>
      </SafeAreaView>
    );
  }

  if (!app) return null;

  const name = lang === "ta" ? app.name_ta : app.name_en;
  const benefits = lang === "ta" ? app.benefits_ta : app.benefits_en;
  const statusColor = STATUS_COLORS[app.status] || Colors.textSecondary;
  const statusSteps = ["applied", "pending", app.status === "rejected" ? "rejected" : "approved"];
  const currentStepIdx = statusSteps.indexOf(app.status);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>{name}</Text>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {/* Scheme Info */}
        <Text style={styles.schemeName}>{name}</Text>
        <Text style={styles.dept}>{app.department}</Text>
        <Text style={styles.benefits}>{benefits}</Text>

        {/* Current Status */}
        <View style={[styles.statusCard, { borderLeftColor: statusColor }]}>
          <Text style={styles.statusCardIcon}>{STATUS_ICONS[app.status]}</Text>
          <View>
            <Text style={[styles.statusCardLabel, { color: statusColor }]}>{getStatusLabel(app.status)}</Text>
            <Text style={styles.statusCardDate}>{formatDate(app.updated_at)}</Text>
          </View>
        </View>

        {/* Timeline */}
        <Text style={styles.sectionTitle}>{t(Strings.applications.timeline)}</Text>
        <View style={styles.timeline}>
          {statusSteps.map((step, i) => {
            const reached = i <= currentStepIdx;
            const isLast = i === statusSteps.length - 1;
            const stepColor = reached ? (STATUS_COLORS[step] || Colors.primary) : Colors.border;
            const date = i === 0 ? app.applied_at : i <= currentStepIdx ? app.updated_at : null;
            return (
              <View key={step} style={styles.timelineStep}>
                <View style={styles.timelineDotCol}>
                  <View style={[styles.timelineDot, { backgroundColor: reached ? stepColor : "transparent", borderColor: stepColor }]} />
                  {!isLast && <View style={[styles.timelineLine, { backgroundColor: reached ? stepColor : Colors.border }]} />}
                </View>
                <View style={styles.timelineContent}>
                  <Text style={[styles.timelineLabel, reached && { fontWeight: "700", color: Colors.textPrimary }]}>
                    {STATUS_ICONS[step]} {getStatusLabel(step)}
                  </Text>
                  {date && <Text style={styles.timelineDate}>{formatDate(date)}</Text>}
                  {!reached && <Text style={styles.timelinePending}>{lang === "ta" ? "நிலுவையில்" : "Pending"}</Text>}
                </View>
              </View>
            );
          })}
        </View>

        {/* Documents Checklist */}
        {docs.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>{t(Strings.applications.docsSubmitted)}</Text>
            <View style={styles.docsCard}>
              {docs.map((doc) => {
                const docName = lang === "ta" ? doc.document_name_ta : doc.document_name_en;
                const checked = checkedDocs.has(doc.id);
                return (
                  <TouchableOpacity key={doc.id} style={styles.docRow} onPress={() => toggleDoc(doc.id)}>
                    <Text style={styles.docCheck}>{checked ? "☑️" : "⬜"}</Text>
                    <Text style={[styles.docName, checked && styles.docChecked]}>{docName}</Text>
                    {doc.is_mandatory && <Text style={styles.mandatory}>*</Text>}
                  </TouchableOpacity>
                );
              })}
            </View>
          </>
        )}

        {/* Notes */}
        {notes.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>{t(Strings.schemeDetail.myNotes)}</Text>
            <View style={styles.notesCard}><Text style={styles.notesText}>{notes}</Text></View>
          </>
        )}

        {/* Helpline */}
        {app.helpline_number && (
          <TouchableOpacity style={styles.helplineCard} onPress={() => Linking.openURL(`tel:${app.helpline_number}`)}>
            <Text style={styles.helplineText}>📞 {t(Strings.applications.callHelp)}: {app.helpline_number}</Text>
          </TouchableOpacity>
        )}

        {/* Actions */}
        <View style={styles.actions}>
          <TouchableOpacity style={styles.primaryBtn} onPress={() => {
            if (app.apply_url) Linking.openURL(app.apply_url);
          }}>
            <Text style={styles.primaryBtnText}>{t(Strings.applications.applyAgain)}</Text>
          </TouchableOpacity>

          <View style={styles.actionRow}>
            <TouchableOpacity style={styles.secondaryBtn} onPress={() => router.push(`/scheme/${app.scheme_id}`)}>
              <Text style={styles.secondaryBtnText}>{t(Strings.applications.viewScheme)}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.dangerBtn} onPress={removeApp}>
              <Text style={styles.dangerBtnText}>{t(Strings.applications.removeTracker)}</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 12,
    backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.divider,
  },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.primaryBg, alignItems: "center", justifyContent: "center", marginRight: 12 },
  backIcon: { fontSize: 20, color: Colors.primary, fontWeight: "700" },
  headerTitle: { fontSize: 18, fontWeight: "700", color: Colors.textPrimary, flex: 1 },
  scroll: { flex: 1 },
  scrollContent: { padding: 16 },

  schemeName: { fontSize: 22, fontWeight: "800", color: Colors.textPrimary, lineHeight: 30 },
  dept: { fontSize: 14, color: Colors.textSecondary, marginTop: 4 },
  benefits: { fontSize: 15, color: Colors.textPrimary, lineHeight: 22, marginTop: 8 },

  statusCard: {
    flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: Colors.surface,
    borderRadius: 12, padding: 16, marginTop: 16, borderLeftWidth: 4,
    elevation: 2, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 4,
  },
  statusCardIcon: { fontSize: 28 },
  statusCardLabel: { fontSize: 18, fontWeight: "700" },
  statusCardDate: { fontSize: 13, color: Colors.textSecondary, marginTop: 2 },

  sectionTitle: { fontSize: 18, fontWeight: "700", color: Colors.textPrimary, marginTop: 20, marginBottom: 10 },

  timeline: { paddingLeft: 4 },
  timelineStep: { flexDirection: "row", minHeight: 60 },
  timelineDotCol: { width: 24, alignItems: "center" },
  timelineDot: { width: 16, height: 16, borderRadius: 8, borderWidth: 2 },
  timelineLine: { width: 2, flex: 1, marginVertical: 2 },
  timelineContent: { flex: 1, paddingLeft: 12, paddingBottom: 16 },
  timelineLabel: { fontSize: 15, color: Colors.textSecondary },
  timelineDate: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  timelinePending: { fontSize: 12, color: Colors.border, fontStyle: "italic", marginTop: 2 },

  docsCard: { backgroundColor: Colors.surface, borderRadius: 12, padding: 12, elevation: 1, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 2 },
  docRow: { flexDirection: "row", alignItems: "center", paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: Colors.divider, gap: 8 },
  docCheck: { fontSize: 18 },
  docName: { fontSize: 15, color: Colors.textPrimary, flex: 1 },
  docChecked: { textDecorationLine: "line-through", color: Colors.textSecondary },
  mandatory: { fontSize: 14, color: Colors.error, fontWeight: "700" },

  notesCard: { backgroundColor: Colors.surface, borderRadius: 12, padding: 14 },
  notesText: { fontSize: 15, color: Colors.textPrimary, lineHeight: 22 },

  helplineCard: {
    backgroundColor: Colors.surface, borderRadius: 12, padding: 16, marginTop: 16,
    borderWidth: 1, borderColor: Colors.primary,
  },
  helplineText: { fontSize: 16, fontWeight: "600", color: Colors.primary },

  actions: { marginTop: 20 },
  primaryBtn: { backgroundColor: Colors.primary, borderRadius: 12, paddingVertical: 16, alignItems: "center", minHeight: 56 },
  primaryBtnText: { fontSize: 18, fontWeight: "700", color: Colors.textInverse },
  actionRow: { flexDirection: "row", gap: 10, marginTop: 10 },
  secondaryBtn: { flex: 1, paddingVertical: 12, borderRadius: 8, borderWidth: 1, borderColor: Colors.border, alignItems: "center", minHeight: 44 },
  secondaryBtnText: { fontSize: 14, fontWeight: "600", color: Colors.textPrimary },
  dangerBtn: { flex: 1, paddingVertical: 12, borderRadius: 8, borderWidth: 1, borderColor: Colors.error, alignItems: "center", minHeight: 44 },
  dangerBtnText: { fontSize: 14, fontWeight: "600", color: Colors.error },
});
