/**
 * Saved Schemes Screen — Enhanced with sort, category grouping, swipe-to-remove,
 * applied status sync, and share
 */

import { useEffect, useState, useCallback } from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl,
  Share, Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Colors } from "../constants/Colors";
import { Strings } from "../constants/Strings";
import { useLanguage } from "../hooks/useLanguage";
import { useVoice } from "../hooks/useVoice";
import { useAuth } from "../hooks/useAuth";
import { appDb } from "../lib/supabase/appDb";
import { SchemeCardSkeleton } from "../components/ui/Skeleton";

type SortMode = "recent" | "category" | "alpha";

interface SavedItem {
  id: string;
  scheme_id: string;
  saved_at: string;
  name_en: string;
  name_ta: string;
  benefits_en: string;
  benefits_ta: string;
  department: string;
  launched_by: string;
  category_id: string;
  category_en: string;
  category_ta: string;
  apply_url: string | null;
  // Applied status (synced)
  app_status: string | null;
}

type SavedRow = {
  id: string;
  scheme_id: string;
  saved_at: string;
};

export default function SavedScreen() {
  const router = useRouter();
  const { t, lang } = useLanguage();
  const { speak } = useVoice({ screenTitle: Strings.saved.title });
  const { currentUser } = useAuth();

  const [items, setItems] = useState<SavedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [sort, setSort] = useState<SortMode>("recent");

  const fetchSaved = useCallback(async () => {
    if (!currentUser?.id) {
      setItems([]);
      setLoading(false);
      setRefreshing(false);
      return;
    }
    try {
      // Step 1: Get saved scheme IDs. Older local DBs may have created_at
      // from the Phase 5 migration, while the primary schema uses saved_at.
      let savedRows: SavedRow[] | null = null;
      const savedBySavedAt = await appDb
        .from("saved_schemes")
        .select("id, scheme_id, saved_at")
        .eq("user_id", currentUser.id)
        .order("saved_at", { ascending: false });

      if (savedBySavedAt.error) {
        const savedByCreatedAt = await appDb
          .from("saved_schemes")
          .select("id, scheme_id, created_at")
          .eq("user_id", currentUser.id)
          .order("created_at", { ascending: false });

        if (savedByCreatedAt.error) throw savedBySavedAt.error;

        savedRows = (savedByCreatedAt.data ?? []).map((row: Record<string, unknown>) => ({
          id: row.id as string,
          scheme_id: row.scheme_id as string,
          saved_at: row.created_at as string,
        }));
      } else {
        savedRows = (savedBySavedAt.data ?? []) as SavedRow[];
      }

      if (!savedRows || savedRows.length === 0) {
        setItems([]);
        setLoading(false);
        setRefreshing(false);
        return;
      }

      const schemeIds = savedRows.map((r: Record<string, unknown>) => r.scheme_id as string);

      // Step 2: Fetch scheme details separately
      const { data: schemes } = await appDb
        .from("schemes")
        .select("id, name_en, name_ta, benefits_en, benefits_ta, department, launched_by, category_id, apply_url")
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

      // Step 4: Fetch applied statuses
      const { data: applied } = await appDb
        .from("applied_schemes")
        .select("scheme_id, status")
        .eq("user_id", currentUser.id);
      const statusMap = new Map((applied ?? []).map((a: { scheme_id: string; status: string }) => [a.scheme_id, a.status]));

      // Step 5: Map to SavedItem
      const schemeMap = new Map((schemes ?? []).map((s: Record<string, unknown>) => [s.id as string, s]));

      const mapped = savedRows
        .map((row: Record<string, unknown>) => {
          const schemeId = row.scheme_id as string;
          const s = schemeMap.get(schemeId) as Record<string, unknown> | undefined;
          if (!s) return null; // scheme deleted

          const catId = (s.category_id as string) ?? "";
          const cat = catMap.get(catId);

          const item: SavedItem = {
            id: row.id as string,
            scheme_id: schemeId,
            saved_at: row.saved_at as string,
            name_en: (s.name_en as string) ?? "",
            name_ta: (s.name_ta as string) ?? "",
            benefits_en: (s.benefits_en as string) ?? "",
            benefits_ta: (s.benefits_ta as string) ?? "",
            department: (s.department as string) ?? "",
            launched_by: (s.launched_by as string) ?? "state",
            category_id: catId,
            category_en: cat?.name_en ?? "",
            category_ta: cat?.name_ta ?? "",
            apply_url: (s.apply_url as string | null) ?? null,
            app_status: statusMap.get(schemeId) ?? null,
          };
          return item;
        })
        .filter((item): item is SavedItem => item !== null);

      setItems(mapped);
      speak(t(Strings.saved.count, { count: String(mapped.length) }));
    } catch (err) {
      console.error("[saved] Error:", err);
      Alert.alert(
        lang === "ta" ? "பிழை" : "Error",
        lang === "ta" ? "சேமித்த திட்டங்களை ஏற்ற முடியவில்லை." : "Could not load saved schemes."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [currentUser?.id]);

  useEffect(() => { fetchSaved(); }, [fetchSaved]);

  const removeSaved = async (id: string, schemeId: string) => {
    // Optimistic
    setItems((prev) => prev.filter((i) => i.id !== id));
    speak(lang === "ta" ? "திட்டம் நீக்கப்பட்டது" : "Scheme removed");
    const { error } = await appDb
      .from("saved_schemes")
      .delete()
      .eq("id", id)
      .eq("scheme_id", schemeId)
      .eq("user_id", currentUser?.id);
    if (error) {
      fetchSaved(); // Revert
      Alert.alert(
        lang === "ta" ? "பிழை" : "Error",
        lang === "ta" ? "சேமித்த பட்டியலிலிருந்து நீக்க முடியவில்லை." : "Could not remove from saved."
      );
    }
  };

  const handleShare = async (item: SavedItem) => {
    const name = lang === "ta" ? item.name_ta : item.name_en;
    const benefits = lang === "ta" ? item.benefits_ta : item.benefits_en;
    await Share.share({
      message: `நம்ம திட்டம் - ${name}\nபயன்கள்: ${benefits}\n${item.apply_url ? `விண்ணப்பிக்க: ${item.apply_url}\n` : ""}நம்ம திட்டம் செயலியை பதிவிறக்கம் செய்யுங்கள்!`,
    });
  };

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
  };

  const getStatusLabel = (status: string) => {
    const map: Record<string, { en: string; ta: string }> = {
      applied: Strings.applications.applied,
      pending: Strings.applications.pending,
      approved: Strings.applications.approved,
      rejected: Strings.applications.rejected,
    };
    return map[status] ? t(map[status]) : status;
  };

  // Sort items
  const sorted = [...items].sort((a, b) => {
    if (sort === "alpha") {
      const na = lang === "ta" ? a.name_ta : a.name_en;
      const nb = lang === "ta" ? b.name_ta : b.name_en;
      return na.localeCompare(nb);
    }
    if (sort === "category") {
      const ca = lang === "ta" ? a.category_ta : a.category_en;
      const cb = lang === "ta" ? b.category_ta : b.category_en;
      return ca.localeCompare(cb) || a.name_en.localeCompare(b.name_en);
    }
    return new Date(b.saved_at).getTime() - new Date(a.saved_at).getTime();
  });

  // Group by category when sort=category
  const grouped = sort === "category"
    ? sorted.reduce<Record<string, SavedItem[]>>((acc, item) => {
        const key = lang === "ta" ? item.category_ta : item.category_en;
        (acc[key] = acc[key] || []).push(item);
        return acc;
      }, {})
    : null;

  const renderCard = (item: SavedItem) => {
    const name = lang === "ta" ? item.name_ta : item.name_en;
    const benefits = lang === "ta" ? item.benefits_ta : item.benefits_en;
    const badgeLabel = item.launched_by === "state" ? t(Strings.category.stateScheme) : t(Strings.category.centralScheme);
    const badgeColor = item.launched_by === "state" ? Colors.stateBadge : Colors.centralBadge;

    return (
      <View key={item.id} style={styles.card}>
        <TouchableOpacity onPress={() => { speak(name); router.push(`/scheme/${item.scheme_id}`); }} activeOpacity={0.7}>
          <Text style={styles.cardName} numberOfLines={2}>{name}</Text>
          <View style={styles.cardMeta}>
            <Text style={styles.cardCategory}>{lang === "ta" ? item.category_ta : item.category_en}</Text>
            <View style={[styles.badge, { backgroundColor: badgeColor }]}>
              <Text style={styles.badgeText}>{badgeLabel}</Text>
            </View>
          </View>
          <Text style={styles.cardBenefits} numberOfLines={1}>{benefits}</Text>
          <Text style={styles.cardDate}>{t(Strings.saved.savedDate, { date: formatDate(item.saved_at) })}</Text>

          {/* Applied status sync */}
          {item.app_status && (
            <View style={[styles.appStatusBadge, { backgroundColor: STATUS_COLORS[item.app_status] || Colors.textSecondary }]}>
              <Text style={styles.appStatusText}>{t(Strings.saved.appliedStatus, { status: getStatusLabel(item.app_status) })}</Text>
            </View>
          )}
        </TouchableOpacity>

        <View style={styles.cardActions}>
          <TouchableOpacity style={styles.actionBtn} onPress={() => { speak(t(Strings.saved.applyNow)); router.push(`/scheme/${item.scheme_id}`); }}>
            <Text style={styles.actionBtnText}>{t(Strings.saved.applyNow)}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.shareBtn} onPress={() => handleShare(item)}>
            <Text style={styles.shareBtnText}>📤</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.removeBtn} onPress={() => {
            if (item.app_status === "approved") {
              Alert.alert("", t(Strings.saved.approvedRemove), [
                { text: t(Strings.common.cancel), style: "cancel" },
                { text: t(Strings.saved.removeSaved), onPress: () => removeSaved(item.id, item.scheme_id), style: "destructive" },
              ]);
            } else {
              removeSaved(item.id, item.scheme_id);
            }
          }}>
            <Text style={styles.removeBtnText}>{t(Strings.saved.removeSaved)}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.title}>{t(Strings.saved.title)}</Text>
          {!loading && <Text style={styles.subtitle}>{t(Strings.saved.count, { count: String(items.length) })}</Text>}
        </View>
      </View>

      {/* Sort tabs */}
      {!loading && items.length > 0 && (
        <View style={styles.sortBar}>
          {([
            { key: "recent" as SortMode, label: Strings.saved.sortRecent },
            { key: "category" as SortMode, label: Strings.saved.sortCategory },
            { key: "alpha" as SortMode, label: Strings.saved.sortAlpha },
          ]).map(({ key, label }) => (
            <TouchableOpacity key={key} style={[styles.sortTab, sort === key && styles.sortTabActive]} onPress={() => setSort(key)}>
              <Text style={[styles.sortText, sort === key && styles.sortTextActive]}>{t(label)}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchSaved(); }} colors={[Colors.primary]} />}>

        {loading ? (
          Array.from({ length: 3 }).map((_, i) => <SchemeCardSkeleton key={i} />)
        ) : items.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🔖</Text>
            <Text style={styles.emptyText}>{t(Strings.saved.empty)}</Text>
            <Text style={styles.emptyHint}>{t(Strings.saved.emptyHint)}</Text>
            <TouchableOpacity style={styles.goHomeBtn} onPress={() => router.push("/(tabs)/home")}>
              <Text style={styles.goHomeText}>{t(Strings.saved.goHome)}</Text>
            </TouchableOpacity>
          </View>
        ) : grouped ? (
          Object.entries(grouped).map(([catName, catItems]) => (
            <View key={catName}>
              <Text style={styles.groupHeader}>{catName} ({catItems.length})</Text>
              {catItems.map(renderCard)}
            </View>
          ))
        ) : (
          sorted.map(renderCard)
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const STATUS_COLORS: Record<string, string> = {
  applied: Colors.statusApplied,
  pending: Colors.statusPending,
  approved: Colors.statusApproved,
  rejected: Colors.statusRejected,
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 14,
    backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.divider,
  },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.primaryBg, alignItems: "center", justifyContent: "center", marginRight: 12 },
  backIcon: { fontSize: 20, color: Colors.primary, fontWeight: "700" },
  headerCenter: { flex: 1 },
  title: { fontSize: 22, fontWeight: "700", color: Colors.textPrimary },
  subtitle: { fontSize: 13, color: Colors.primary, fontWeight: "600", marginTop: 2 },

  sortBar: { flexDirection: "row", paddingHorizontal: 16, paddingVertical: 8, backgroundColor: Colors.surface, gap: 8 },
  sortTab: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 16, backgroundColor: Colors.background },
  sortTabActive: { backgroundColor: Colors.primary },
  sortText: { fontSize: 13, fontWeight: "600", color: Colors.textSecondary },
  sortTextActive: { color: Colors.textInverse },

  scroll: { flex: 1 },
  scrollContent: { padding: 16 },

  groupHeader: { fontSize: 16, fontWeight: "700", color: Colors.primary, marginBottom: 8, marginTop: 12 },

  card: {
    backgroundColor: Colors.surface, borderRadius: 12, padding: 16, marginBottom: 12,
    elevation: 2, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 4,
  },
  cardName: { fontSize: 17, fontWeight: "700", color: Colors.textPrimary, lineHeight: 24 },
  cardMeta: { flexDirection: "row", alignItems: "center", marginTop: 4, gap: 8 },
  cardCategory: { fontSize: 13, color: Colors.textSecondary },
  badge: { borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 },
  badgeText: { fontSize: 11, fontWeight: "600", color: Colors.textInverse },
  cardBenefits: { fontSize: 14, color: Colors.textSecondary, marginTop: 6, lineHeight: 20 },
  cardDate: { fontSize: 12, color: Colors.textSecondary, marginTop: 4 },

  appStatusBadge: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4, alignSelf: "flex-start", marginTop: 6 },
  appStatusText: { fontSize: 12, fontWeight: "600", color: Colors.textInverse },

  cardActions: { flexDirection: "row", marginTop: 12, gap: 8 },
  actionBtn: { flex: 1, paddingVertical: 10, borderRadius: 8, backgroundColor: Colors.primary, alignItems: "center", minHeight: 40 },
  actionBtnText: { fontSize: 14, fontWeight: "600", color: Colors.textInverse },
  shareBtn: { width: 40, height: 40, borderRadius: 8, backgroundColor: Colors.primaryBg, alignItems: "center", justifyContent: "center" },
  shareBtnText: { fontSize: 16 },
  removeBtn: { paddingVertical: 10, paddingHorizontal: 12, borderRadius: 8, borderWidth: 1, borderColor: Colors.error, alignItems: "center", minHeight: 40 },
  removeBtnText: { fontSize: 13, fontWeight: "600", color: Colors.error },

  emptyState: { alignItems: "center", paddingVertical: 80 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 16, fontWeight: "600", color: Colors.textSecondary },
  emptyHint: { fontSize: 14, color: Colors.textSecondary, marginTop: 4, textAlign: "center", paddingHorizontal: 40 },
  goHomeBtn: { backgroundColor: Colors.primary, borderRadius: 8, paddingHorizontal: 20, paddingVertical: 12, marginTop: 16, minHeight: 48 },
  goHomeText: { fontSize: 16, fontWeight: "600", color: Colors.textInverse },
});
