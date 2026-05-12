/**
 * Applications Screen — Enhanced with stats, days since, rejection flow,
 * status update modal with icons, and timeline
 */

import { useEffect, useState, useCallback } from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal,
  RefreshControl, Linking,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Colors } from "../../constants/Colors";
import { Strings } from "../../constants/Strings";
import { useLanguage } from "../../hooks/useLanguage";
import { useVoice } from "../../hooks/useVoice";
import { useAuth } from "../../hooks/useAuth";
import { appDb } from "../../lib/supabase/appDb";
import { SchemeCardSkeleton } from "../../components/ui/Skeleton";

type AppStatus = "all" | "applied" | "pending" | "approved" | "rejected";

interface AppliedScheme {
  id: string;
  scheme_id: string;
  status: string;
  applied_at: string;
  updated_at: string;
  name_en: string;
  name_ta: string;
  department: string;
  category_en: string;
  category_ta: string;
  category_id: string;
  helpline_number: string | null;
  apply_url: string | null;
}

const STATUS_COLORS: Record<string, string> = {
  applied: Colors.statusApplied,
  pending: Colors.statusPending,
  approved: Colors.statusApproved,
  rejected: Colors.statusRejected,
};

const STATUS_ICONS: Record<string, string> = {
  applied: "📋",
  pending: "⏳",
  approved: "✅",
  rejected: "❌",
};

const FILTERS: AppStatus[] = ["all", "applied", "pending", "approved", "rejected"];

export default function ApplicationsScreen() {
  const router = useRouter();
  const { t, lang } = useLanguage();
  const { speak } = useVoice({ screenTitle: Strings.applications.title });
  const { currentUser } = useAuth();

  const [apps, setApps] = useState<AppliedScheme[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<AppStatus>("all");
  const [statusSheet, setStatusSheet] = useState<string | null>(null);
  const [rejectionSheet, setRejectionSheet] = useState<AppliedScheme | null>(null);

  const fetchApps = useCallback(async () => {
    if (!currentUser?.id) return;
    try {
      // Step 1: Get applied scheme rows
      const { data: appRows } = await appDb
        .from("applied_schemes")
        .select("id, scheme_id, status, applied_at, updated_at")
        .eq("user_id", currentUser.id)
        .order("applied_at", { ascending: false });

      if (!appRows || appRows.length === 0) {
        setApps([]);
        setLoading(false);
        setRefreshing(false);
        return;
      }

      const schemeIds = appRows.map((r: Record<string, unknown>) => r.scheme_id as string);

      // Step 2: Fetch scheme details
      const { data: schemes } = await appDb
        .from("schemes")
        .select("id, name_en, name_ta, department, category_id, helpline_number, apply_url")
        .in("id", schemeIds);

      // Step 3: Fetch category names
      const categoryIds = [...new Set((schemes ?? []).map((s: Record<string, unknown>) => s.category_id as string).filter(Boolean))];
      let catMap = new Map<string, { name_en: string; name_ta: string }>();
      if (categoryIds.length > 0) {
        const { data: cats } = await appDb
          .from("scheme_categories")
          .select("id, name_en, name_ta")
          .in("id", categoryIds);
        catMap = new Map((cats ?? []).map((c: Record<string, unknown>) => [c.id as string, { name_en: c.name_en as string, name_ta: c.name_ta as string }]));
      }

      // Step 4: Map
      const schemeMap = new Map((schemes ?? []).map((s: Record<string, unknown>) => [s.id as string, s]));

      const mapped: AppliedScheme[] = appRows
        .map((a: Record<string, unknown>) => {
          const schemeId = a.scheme_id as string;
          const s = schemeMap.get(schemeId) as Record<string, unknown> | undefined;
          if (!s) return null;

          const catId = (s.category_id as string) ?? "";
          const cat = catMap.get(catId);

          return {
            id: a.id as string,
            scheme_id: schemeId,
            status: a.status as string,
            applied_at: a.applied_at as string,
            updated_at: (a.updated_at as string) ?? (a.applied_at as string),
            name_en: (s.name_en as string) ?? "",
            name_ta: (s.name_ta as string) ?? "",
            department: (s.department as string) ?? "",
            category_en: cat?.name_en ?? "",
            category_ta: cat?.name_ta ?? "",
            category_id: catId,
            helpline_number: (s.helpline_number as string | null) ?? null,
            apply_url: (s.apply_url as string | null) ?? null,
          };
        })
        .filter((item): item is AppliedScheme => item !== null);

      setApps(mapped);
    } catch (err) {
      console.error("[applications] Error:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [currentUser?.id]);

  useEffect(() => { fetchApps(); }, [fetchApps]);

  const updateStatus = async (appId: string, newStatus: string) => {
    // Optimistic
    const oldApps = [...apps];
    setApps((prev) => prev.map((a) => a.id === appId ? { ...a, status: newStatus, updated_at: new Date().toISOString() } : a));
    setStatusSheet(null);

    const statusLabel = getStatusLabel(newStatus);
    speak(`${t(Strings.applications.statusUpdated)} ${statusLabel}`);

    const { error } = await appDb.from("applied_schemes").update({ status: newStatus, updated_at: new Date().toISOString() }).eq("id", appId);
    if (error) {
      setApps(oldApps); // Revert
    }

    // Show rejection flow
    if (newStatus === "rejected") {
      const app = apps.find((a) => a.id === appId);
      if (app) setRejectionSheet({ ...app, status: "rejected" });
    }
  };

  const removeFromTracker = async (appId: string) => {
    setApps((prev) => prev.filter((a) => a.id !== appId));
    speak(lang === "ta" ? "நீக்கப்பட்டது" : "Removed");
    await appDb.from("applied_schemes").delete().eq("id", appId);
  };

  const daysSince = (iso: string) => {
    const diff = Date.now() - new Date(iso).getTime();
    return Math.floor(diff / (1000 * 60 * 60 * 24));
  };

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
  };

  const getStatusLabel = (s: string) => {
    const map: Record<string, { en: string; ta: string }> = {
      all: Strings.applications.all,
      applied: Strings.applications.applied,
      pending: Strings.applications.pending,
      approved: Strings.applications.approved,
      rejected: Strings.applications.rejected,
    };
    return map[s] ? t(map[s]) : s;
  };

  const filtered = filter === "all" ? apps : apps.filter((a) => a.status === filter);

  // Stats
  const stats = {
    applied: apps.filter((a) => a.status === "applied").length,
    pending: apps.filter((a) => a.status === "pending").length,
    approved: apps.filter((a) => a.status === "approved").length,
    rejected: apps.filter((a) => a.status === "rejected").length,
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>{t(Strings.applications.title)}</Text>
        {!loading && <View style={styles.countBadge}><Text style={styles.countText}>{apps.length}</Text></View>}
      </View>

      {/* Stats Row */}
      {!loading && apps.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.statsBar} contentContainerStyle={styles.statsContent}>
          {(["applied", "pending", "approved", "rejected"] as const).map((s) => (
            <TouchableOpacity key={s} style={[styles.statChip, filter === s && styles.statChipActive]}
              onPress={() => setFilter(filter === s ? "all" : s)}>
              <Text style={styles.statIcon}>{STATUS_ICONS[s]}</Text>
              <Text style={[styles.statCount, { color: STATUS_COLORS[s] }]}>{stats[s]}</Text>
              <Text style={styles.statLabel}>{getStatusLabel(s)}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {/* Filter Tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterBar} contentContainerStyle={styles.filterContent}>
        {FILTERS.map((f) => (
          <TouchableOpacity key={f} style={[styles.filterTab, filter === f && styles.filterTabActive]}
            onPress={() => { setFilter(f); speak(getStatusLabel(f)); }}>
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>{getStatusLabel(f)}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchApps(); }} colors={[Colors.primary]} />}>

        {loading ? (
          Array.from({ length: 3 }).map((_, i) => <SchemeCardSkeleton key={i} />)
        ) : filtered.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📋</Text>
            <Text style={styles.emptyText}>{t(Strings.applications.empty)}</Text>
            <Text style={styles.emptyHint}>{t(Strings.applications.emptyHint)}</Text>
          </View>
        ) : (
          filtered.map((app) => {
            const name = lang === "ta" ? app.name_ta : app.name_en;
            const days = daysSince(app.applied_at);
            return (
              <View key={app.id} style={styles.appCard}>
                <TouchableOpacity onPress={() => { speak(name); router.push(`/scheme/${app.scheme_id}`); }} activeOpacity={0.7}>
                  <Text style={styles.appName} numberOfLines={2}>{name}</Text>
                  <Text style={styles.appDept}>{lang === "ta" ? app.category_ta : app.category_en} • {app.department}</Text>
                  <Text style={styles.appDate}>{t(Strings.applications.appliedDate, { date: formatDate(app.applied_at) })}</Text>
                  <Text style={styles.appDays}>{t(Strings.applications.daysSince, { days: String(days) })}</Text>
                </TouchableOpacity>

                <View style={styles.statusRow}>
                  <View style={[styles.statusBadge, { backgroundColor: STATUS_COLORS[app.status] || Colors.textSecondary }]}>
                    <Text style={styles.statusIcon}>{STATUS_ICONS[app.status] || "📌"}</Text>
                    <Text style={styles.statusText}>{getStatusLabel(app.status)}</Text>
                  </View>
                </View>

                <View style={styles.appActions}>
                  <TouchableOpacity style={styles.updateBtn} onPress={() => setStatusSheet(app.id)}>
                    <Text style={styles.updateBtnText}>{t(Strings.applications.updateStatus)}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.viewBtn} onPress={() => router.push(`/scheme/${app.scheme_id}`)}>
                    <Text style={styles.viewBtnText}>{t(Strings.applications.viewScheme)}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.deleteBtn} onPress={() => removeFromTracker(app.id)}>
                    <Text style={styles.deleteBtnText}>🗑️</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Status Update Modal */}
      <Modal visible={!!statusSheet} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{t(Strings.applications.updateStatusTitle)}</Text>
            {(["applied", "pending", "approved", "rejected"] as const).map((s) => (
              <TouchableOpacity key={s} style={[styles.statusOption, { borderLeftColor: STATUS_COLORS[s], borderLeftWidth: 4 }]}
                onPress={() => statusSheet && updateStatus(statusSheet, s)}>
                <Text style={styles.statusOptionIcon}>{STATUS_ICONS[s]}</Text>
                <Text style={styles.statusOptionText}>{getStatusLabel(s)}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.modalCancel} onPress={() => setStatusSheet(null)}>
              <Text style={styles.modalCancelText}>{t(Strings.common.cancel)}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Rejection Empathy Modal */}
      <Modal visible={!!rejectionSheet} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.rejectionIcon}>😔</Text>
            <Text style={styles.rejectionTitle}>{t(Strings.applications.dontWorry)}</Text>

            <TouchableOpacity style={styles.rejActionBtn} onPress={() => {
              if (rejectionSheet?.apply_url) Linking.openURL(rejectionSheet.apply_url);
              setRejectionSheet(null);
            }}>
              <Text style={styles.rejActionIcon}>🔄</Text>
              <Text style={styles.rejActionText}>{t(Strings.applications.applyAgain)}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.rejActionBtn} onPress={() => {
              setRejectionSheet(null);
              if (rejectionSheet?.category_id) router.push(`/category/${rejectionSheet.category_id}`);
            }}>
              <Text style={styles.rejActionIcon}>📋</Text>
              <Text style={styles.rejActionText}>{t(Strings.applications.similarSchemes)}</Text>
            </TouchableOpacity>

            {rejectionSheet?.helpline_number && (
              <TouchableOpacity style={styles.rejActionBtn} onPress={() => {
                Linking.openURL(`tel:${rejectionSheet.helpline_number}`);
              }}>
                <Text style={styles.rejActionIcon}>📞</Text>
                <Text style={styles.rejActionText}>{t(Strings.applications.callHelp)}</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity style={styles.modalCancel} onPress={() => setRejectionSheet(null)}>
              <Text style={styles.modalCancelText}>{t(Strings.common.cancel)}</Text>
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
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    paddingHorizontal: 16, paddingVertical: 14, backgroundColor: Colors.surface,
    borderBottomWidth: 1, borderBottomColor: Colors.divider,
  },
  title: { fontSize: 22, fontWeight: "700", color: Colors.textPrimary },
  countBadge: { backgroundColor: Colors.primary, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 3 },
  countText: { fontSize: 13, fontWeight: "700", color: Colors.textInverse },

  statsBar: { backgroundColor: Colors.surface, maxHeight: 90 },
  statsContent: { paddingHorizontal: 12, paddingVertical: 8, gap: 10 },
  statChip: {
    width: 80, backgroundColor: Colors.background, borderRadius: 12, padding: 10,
    alignItems: "center", borderWidth: 1, borderColor: Colors.divider,
  },
  statChipActive: { borderColor: Colors.primary, borderWidth: 2 },
  statIcon: { fontSize: 20, marginBottom: 2 },
  statCount: { fontSize: 18, fontWeight: "800" },
  statLabel: { fontSize: 10, color: Colors.textSecondary, fontWeight: "600", marginTop: 1 },

  filterBar: { backgroundColor: Colors.surface, maxHeight: 50 },
  filterContent: { paddingHorizontal: 12, paddingVertical: 6, gap: 8 },
  filterTab: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: Colors.background, minHeight: 36, justifyContent: "center" },
  filterTabActive: { backgroundColor: Colors.primary },
  filterText: { fontSize: 14, fontWeight: "600", color: Colors.textSecondary },
  filterTextActive: { color: Colors.textInverse },

  scroll: { flex: 1 },
  scrollContent: { padding: 16 },

  emptyState: { alignItems: "center", paddingVertical: 60 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 16, color: Colors.textSecondary, fontWeight: "600" },
  emptyHint: { fontSize: 14, color: Colors.textSecondary, marginTop: 4, textAlign: "center", paddingHorizontal: 40 },

  appCard: {
    backgroundColor: Colors.surface, borderRadius: 12, padding: 16, marginBottom: 12,
    elevation: 2, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 4,
  },
  appName: { fontSize: 17, fontWeight: "700", color: Colors.textPrimary, lineHeight: 24 },
  appDept: { fontSize: 13, color: Colors.textSecondary, marginTop: 2 },
  appDate: { fontSize: 13, color: Colors.textSecondary, marginTop: 4 },
  appDays: { fontSize: 12, color: Colors.accent, fontWeight: "600", marginTop: 2 },

  statusRow: { marginTop: 8 },
  statusBadge: { flexDirection: "row", borderRadius: 12, paddingHorizontal: 12, paddingVertical: 5, alignSelf: "flex-start", alignItems: "center", gap: 4 },
  statusIcon: { fontSize: 14 },
  statusText: { fontSize: 13, fontWeight: "600", color: Colors.textInverse },

  appActions: { flexDirection: "row", gap: 8, marginTop: 12 },
  updateBtn: { flex: 1, paddingVertical: 10, borderRadius: 8, borderWidth: 1, borderColor: Colors.border, alignItems: "center", minHeight: 40, justifyContent: "center" },
  updateBtnText: { fontSize: 13, fontWeight: "600", color: Colors.textPrimary },
  viewBtn: { flex: 1, paddingVertical: 10, borderRadius: 8, backgroundColor: Colors.primary, alignItems: "center", minHeight: 40, justifyContent: "center" },
  viewBtnText: { fontSize: 13, fontWeight: "600", color: Colors.textInverse },
  deleteBtn: { width: 40, height: 40, borderRadius: 8, borderWidth: 1, borderColor: Colors.divider, alignItems: "center", justifyContent: "center" },
  deleteBtnText: { fontSize: 16 },

  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  modalContent: { backgroundColor: Colors.surface, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24, paddingBottom: 40 },
  modalTitle: { fontSize: 20, fontWeight: "700", color: Colors.textPrimary, marginBottom: 16 },
  statusOption: {
    flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 14, paddingHorizontal: 16,
    borderRadius: 8, backgroundColor: Colors.background, marginBottom: 8, minHeight: 52,
  },
  statusOptionIcon: { fontSize: 20 },
  statusOptionText: { fontSize: 16, fontWeight: "600", color: Colors.textPrimary },
  modalCancel: { paddingVertical: 14, alignItems: "center", marginTop: 8, minHeight: 48, justifyContent: "center" },
  modalCancelText: { fontSize: 16, color: Colors.textSecondary },

  rejectionIcon: { fontSize: 48, textAlign: "center", marginBottom: 8 },
  rejectionTitle: { fontSize: 18, fontWeight: "700", color: Colors.textPrimary, textAlign: "center", marginBottom: 16 },
  rejActionBtn: {
    flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 14, paddingHorizontal: 16,
    borderRadius: 12, backgroundColor: Colors.background, marginBottom: 8, minHeight: 52,
  },
  rejActionIcon: { fontSize: 20 },
  rejActionText: { fontSize: 16, fontWeight: "600", color: Colors.primary },
});
