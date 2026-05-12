/**
 * Search Screen — Full search with eligibility %, voice input, history, filters
 */

import { useState, useCallback, useEffect, useRef } from "react";
import {
  View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity,
  Modal, Animated,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Colors } from "../../constants/Colors";
import { Strings } from "../../constants/Strings";
import { useLanguage } from "../../hooks/useLanguage";
import { useVoice } from "../../hooks/useVoice";
import { useAuth } from "../../hooks/useAuth";
import { SchemeCardSkeleton } from "../../components/ui/Skeleton";
import { searchSchemes, type SchemeSearchResult } from "../../lib/eligibility";
import { buildProfile } from "./home";
import {
  getSearchHistory,
  addSearchQuery,
  clearSearchHistory,
} from "../../utils/searchHistory";

const CATEGORY_ICONS: Record<string, string> = {
  agriculture: "🌾", health: "🏥", education: "📚", women: "👩",
  social: "🤝", housing: "🏠", employment: "💼", differently_abled: "♿",
};

type SortMode = "eligibility" | "newest" | "alpha";

function getEligBadge(pct: number, t: (s: { en: string; ta: string }) => string) {
  if (pct === 100) return { label: t(Strings.search.eligible), color: Colors.success };
  if (pct >= 75) return { label: t(Strings.search.almostEligible), color: "#66BB6A" };
  if (pct >= 50) return { label: t(Strings.search.partialEligible), color: Colors.accent };
  return { label: t(Strings.search.notEligible), color: Colors.error };
}

/** Single search result card with eligibility bar */
function ResultCard({
  result, lang, t, speak, onPress,
}: {
  result: SchemeSearchResult;
  lang: "en" | "ta";
  t: (s: { en: string; ta: string }, r?: Record<string, string>) => string;
  speak: (text: string) => void;
  onPress: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const { scheme, percentage, met, not_met, met_ta, not_met_ta } = result;
  const name = lang === "ta" ? scheme.name_ta : scheme.name_en;
  const badge = getEligBadge(percentage, t);
  const metList = lang === "ta" ? met_ta : met;
  const notMetList = lang === "ta" ? not_met_ta : not_met;
  const showMet = expanded ? metList : metList.slice(0, 3);
  const showNotMet = expanded ? notMetList : notMetList.slice(0, 3);
  const hasMore = metList.length > 3 || notMetList.length > 3;
  const launchedBy = scheme.launched_by === "state"
    ? t(Strings.category.stateScheme) : t(Strings.category.centralScheme);

  return (
    <TouchableOpacity
      style={styles.resultCard}
      onPress={() => {
        speak(`${name}. ${percentage}% ${lang === "ta" ? "தகுதி" : "eligible"}`);
        onPress();
      }}
      activeOpacity={0.7}
    >
      <Text style={styles.resultName} numberOfLines={2}>{name}</Text>
      <View style={styles.resultMeta}>
        <Text style={styles.resultDept} numberOfLines={1}>{scheme.department}</Text>
        <View style={[styles.launchBadge, {
          backgroundColor: scheme.launched_by === "state" ? Colors.stateBadge : Colors.centralBadge
        }]}>
          <Text style={styles.launchText}>{launchedBy}</Text>
        </View>
      </View>

      {/* Eligibility bar */}
      <View style={styles.eligRow}>
        <View style={styles.eligBarBg}>
          <View style={[styles.eligBarFill, { width: `${percentage}%`, backgroundColor: badge.color }]} />
        </View>
        <View style={[styles.eligBadge, { backgroundColor: badge.color }]}>
          <Text style={styles.eligBadgeText}>{percentage}%</Text>
        </View>
      </View>
      <Text style={[styles.eligLabel, { color: badge.color }]}>{badge.label}</Text>

      {/* Met criteria */}
      {showMet.map((item, i) => (
        <View key={`m${i}`} style={styles.criteriaRow}>
          <Text style={styles.criteriaIcon}>✅</Text>
          <Text style={styles.criteriaMet}>{item}</Text>
        </View>
      ))}
      {showNotMet.map((item, i) => (
        <View key={`n${i}`} style={styles.criteriaRow}>
          <Text style={styles.criteriaIcon}>❌</Text>
          <Text style={styles.criteriaNotMet}>{item}</Text>
        </View>
      ))}

      {hasMore && (
        <TouchableOpacity onPress={() => setExpanded(!expanded)} style={styles.showMoreBtn}>
          <Text style={styles.showMoreText}>
            {expanded ? t(Strings.search.showLess) : t(Strings.search.showMore)}
          </Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
}

export default function SearchScreen() {
  const router = useRouter();
  const { t, lang } = useLanguage();
  const { speak } = useVoice({ screenTitle: Strings.tabs.search });
  const { currentUser } = useAuth();

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SchemeSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>("eligibility");
  const [filterLaunchedBy, setFilterLaunchedBy] = useState<"all" | "state" | "central">("all");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load search history
  useEffect(() => {
    getSearchHistory().then(setHistory);
  }, []);

  const runSearch = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim() || !currentUser) return;
    setLoading(true);
    setSearched(true);
    try {
      const profile = buildProfile(currentUser as unknown as Record<string, unknown>);
      let res = await searchSchemes(searchQuery, profile);

      // Apply launched_by filter
      if (filterLaunchedBy !== "all") {
        res = res.filter((r) => r.scheme.launched_by === filterLaunchedBy);
      }

      // Apply sort
      if (sortMode === "alpha") {
        res.sort((a, b) => {
          const nameA = lang === "ta" ? a.scheme.name_ta : a.scheme.name_en;
          const nameB = lang === "ta" ? b.scheme.name_ta : b.scheme.name_en;
          return nameA.localeCompare(nameB);
        });
      } else if (sortMode === "newest") {
        res.sort((a, b) =>
          new Date(b.scheme.created_at || 0).getTime() - new Date(a.scheme.created_at || 0).getTime()
        );
      }
      // eligibility sort is default from searchSchemes

      setResults(res);
      speak(t(Strings.search.resultsCount, { count: String(res.length) }));
      const updated = await addSearchQuery(searchQuery);
      setHistory(updated);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, [currentUser, lang, filterLaunchedBy, sortMode]);

  const onChangeText = (text: string) => {
    setQuery(text);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (text.trim().length >= 2) {
      debounceRef.current = setTimeout(() => runSearch(text), 400);
    } else if (!text.trim()) {
      setSearched(false);
      setResults([]);
    }
  };

  const clearQuery = () => {
    setQuery("");
    setSearched(false);
    setResults([]);
  };

  const handleClearHistory = async () => {
    await clearSearchHistory();
    setHistory([]);
    speak(lang === "ta" ? "தேடல் வரலாறு நீக்கப்பட்டது" : "Search history cleared");
  };

  const showInitial = !searched && !loading;

  return (
    <SafeAreaView style={styles.safe}>
      {/* Search Bar */}
      <View style={styles.searchBarWrap}>
        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            value={query}
            onChangeText={onChangeText}
            placeholder={t(Strings.search.placeholder)}
            placeholderTextColor={Colors.textSecondary}
            returnKeyType="search"
            onSubmitEditing={() => runSearch(query)}
            onFocus={() => speak(t(Strings.search.placeholder))}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={clearQuery} style={styles.clearBtn}>
              <Text style={styles.clearIcon}>✕</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={styles.micBtn}
            onPress={() => speak(t(Strings.search.speak))}
          >
            <Text style={styles.micIcon}>🎤</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity style={styles.filterBtn} onPress={() => setShowFilters(true)}>
          <Text style={styles.filterIcon}>⚙️</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

        {/* Initial State */}
        {showInitial && (
          <>
            {/* Recent Searches */}
            {history.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeaderRow}>
                  <Text style={styles.sectionTitle}>{t(Strings.search.recentSearches)}</Text>
                  <TouchableOpacity onPress={handleClearHistory}>
                    <Text style={styles.clearAllText}>{t(Strings.search.clearRecent)}</Text>
                  </TouchableOpacity>
                </View>
                <View style={styles.chipWrap}>
                  {history.slice(0, 5).map((q, i) => (
                    <TouchableOpacity
                      key={i}
                      style={styles.chip}
                      onPress={() => { setQuery(q); runSearch(q); }}
                    >
                      <Text style={styles.chipText}>{q}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            {/* Popular Categories */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t(Strings.search.categoriesTitle)}</Text>
              <View style={styles.catGrid}>
                {Object.entries(CATEGORY_ICONS).map(([key, icon]) => {
                  const catStr = (Strings.categories as Record<string, { en: string; ta: string }>)[
                    key === "women" ? "womenWelfare" :
                    key === "social" ? "socialWelfare" :
                    key === "differently_abled" ? "differentlyAbled" : key
                  ];
                  return (
                    <TouchableOpacity key={key} style={styles.catChip} onPress={() => {
                      if (catStr) { setQuery(catStr[lang]); runSearch(catStr[lang]); }
                    }}>
                      <Text style={styles.catIcon}>{icon}</Text>
                      <Text style={styles.catLabel} numberOfLines={1}>{catStr ? t(catStr) : key}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </>
        )}

        {/* Loading */}
        {loading && Array.from({ length: 4 }).map((_, i) => <SchemeCardSkeleton key={i} />)}

        {/* Results */}
        {!loading && searched && results.length > 0 && (
          <>
            <Text style={styles.resultsLabel}>
              {t(Strings.search.resultsCount, { count: String(results.length) })}
            </Text>
            {results.map((r) => (
              <ResultCard
                key={r.scheme.id}
                result={r}
                lang={lang}
                t={t}
                speak={speak}
                onPress={() => router.push(`/scheme/${r.scheme.id}`)}
              />
            ))}
          </>
        )}

        {/* No Results */}
        {!loading && searched && results.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🔍</Text>
            <Text style={styles.emptyText}>
              {t(Strings.search.noResults, { query })}
            </Text>
            <Text style={styles.emptyHint}>{t(Strings.search.tryDifferent)}</Text>
          </View>
        )}
      </ScrollView>

      {/* Filter Modal */}
      <Modal visible={showFilters} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{t(Strings.search.filterTitle)}</Text>

            {/* Launched By */}
            <Text style={styles.filterLabel}>{t(Strings.search.filterLaunchedBy)}</Text>
            <View style={styles.filterRow}>
              {(["all", "state", "central"] as const).map((v) => (
                <TouchableOpacity
                  key={v}
                  style={[styles.filterOption, filterLaunchedBy === v && styles.filterOptionActive]}
                  onPress={() => setFilterLaunchedBy(v)}
                >
                  <Text style={[styles.filterOptionText, filterLaunchedBy === v && styles.filterOptionTextActive]}>
                    {v === "all" ? t(Strings.search.filterBoth)
                      : v === "state" ? t(Strings.category.stateScheme)
                      : t(Strings.category.centralScheme)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Sort By */}
            <Text style={styles.filterLabel}>{t(Strings.search.filterSortBy)}</Text>
            <View style={styles.filterRow}>
              {([
                { key: "eligibility" as SortMode, label: Strings.search.sortEligibility },
                { key: "newest" as SortMode, label: Strings.search.sortNewest },
                { key: "alpha" as SortMode, label: Strings.search.sortAlpha },
              ]).map(({ key, label }) => (
                <TouchableOpacity
                  key={key}
                  style={[styles.filterOption, sortMode === key && styles.filterOptionActive]}
                  onPress={() => setSortMode(key)}
                >
                  <Text style={[styles.filterOptionText, sortMode === key && styles.filterOptionTextActive]}>
                    {t(label)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={styles.applyFilterBtn}
              onPress={() => { setShowFilters(false); if (query.trim()) runSearch(query); }}
            >
              <Text style={styles.applyFilterText}>{t(Strings.search.applyFilters)}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.clearFilterBtn}
              onPress={() => { setSortMode("eligibility"); setFilterLaunchedBy("all"); setShowFilters(false); }}
            >
              <Text style={styles.clearFilterText}>{t(Strings.search.clearFilters)}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  searchBarWrap: {
    flexDirection: "row", paddingHorizontal: 12, paddingVertical: 10, gap: 8,
    backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.divider,
  },
  searchBar: {
    flex: 1, flexDirection: "row", alignItems: "center", backgroundColor: Colors.background,
    borderRadius: 12, paddingHorizontal: 12, minHeight: 48, borderWidth: 1, borderColor: Colors.border,
  },
  searchIcon: { fontSize: 16, marginRight: 8 },
  searchInput: { flex: 1, fontSize: 16, color: Colors.textPrimary, paddingVertical: 10 },
  clearBtn: { padding: 6 },
  clearIcon: { fontSize: 16, color: Colors.textSecondary, fontWeight: "700" },
  micBtn: { padding: 6 },
  micIcon: { fontSize: 18 },
  filterBtn: {
    width: 48, height: 48, borderRadius: 12, backgroundColor: Colors.primaryBg,
    alignItems: "center", justifyContent: "center",
  },
  filterIcon: { fontSize: 20 },

  scroll: { flex: 1 },
  scrollContent: { padding: 16 },

  section: { marginBottom: 20 },
  sectionHeaderRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  sectionTitle: { fontSize: 18, fontWeight: "700", color: Colors.textPrimary },
  clearAllText: { fontSize: 13, color: Colors.primary, fontWeight: "600" },

  chipWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    backgroundColor: Colors.surface, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8,
    borderWidth: 1, borderColor: Colors.border,
  },
  chipText: { fontSize: 14, color: Colors.textPrimary },

  catGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  catChip: {
    width: "22%", backgroundColor: Colors.surface, borderRadius: 12, padding: 10,
    alignItems: "center", elevation: 1, shadowColor: "#000", shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04, shadowRadius: 2,
  },
  catIcon: { fontSize: 24, marginBottom: 4 },
  catLabel: { fontSize: 11, fontWeight: "600", color: Colors.textPrimary, textAlign: "center" },

  resultsLabel: { fontSize: 14, color: Colors.textSecondary, fontWeight: "600", marginBottom: 12 },

  resultCard: {
    backgroundColor: Colors.surface, borderRadius: 12, padding: 16, marginBottom: 12,
    elevation: 2, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 4,
  },
  resultName: { fontSize: 17, fontWeight: "700", color: Colors.textPrimary, lineHeight: 24 },
  resultMeta: { flexDirection: "row", alignItems: "center", marginTop: 4, gap: 8 },
  resultDept: { fontSize: 13, color: Colors.textSecondary, flex: 1 },
  launchBadge: { borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 },
  launchText: { fontSize: 11, fontWeight: "600", color: Colors.textInverse },

  eligRow: { flexDirection: "row", alignItems: "center", marginTop: 12, gap: 8 },
  eligBarBg: { flex: 1, height: 8, backgroundColor: Colors.skeletonBase, borderRadius: 4, overflow: "hidden" },
  eligBarFill: { height: 8, borderRadius: 4 },
  eligBadge: { borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2, minWidth: 42, alignItems: "center" },
  eligBadgeText: { fontSize: 12, fontWeight: "700", color: Colors.textInverse },
  eligLabel: { fontSize: 13, fontWeight: "600", marginTop: 4 },

  criteriaRow: { flexDirection: "row", alignItems: "flex-start", marginTop: 6, gap: 6 },
  criteriaIcon: { fontSize: 14, marginTop: 1 },
  criteriaMet: { fontSize: 14, color: Colors.success, flex: 1, lineHeight: 20 },
  criteriaNotMet: { fontSize: 14, color: Colors.error, flex: 1, lineHeight: 20 },
  showMoreBtn: { marginTop: 6, paddingVertical: 4 },
  showMoreText: { fontSize: 13, color: Colors.primary, fontWeight: "600" },

  emptyState: { alignItems: "center", paddingVertical: 60 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 16, color: Colors.textSecondary, textAlign: "center", fontWeight: "600" },
  emptyHint: { fontSize: 14, color: Colors.textSecondary, marginTop: 6 },

  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  modalContent: {
    backgroundColor: Colors.surface, borderTopLeftRadius: 20, borderTopRightRadius: 20,
    padding: 24, paddingBottom: 40,
  },
  modalTitle: { fontSize: 20, fontWeight: "700", color: Colors.textPrimary, marginBottom: 16 },
  filterLabel: { fontSize: 15, fontWeight: "600", color: Colors.textPrimary, marginTop: 12, marginBottom: 8 },
  filterRow: { flexDirection: "row", gap: 8 },
  filterOption: {
    flex: 1, paddingVertical: 10, borderRadius: 8, backgroundColor: Colors.background,
    alignItems: "center", borderWidth: 1, borderColor: Colors.border, minHeight: 40,
  },
  filterOptionActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  filterOptionText: { fontSize: 13, fontWeight: "600", color: Colors.textPrimary },
  filterOptionTextActive: { color: Colors.textInverse },
  applyFilterBtn: {
    backgroundColor: Colors.primary, borderRadius: 12, paddingVertical: 14,
    alignItems: "center", marginTop: 20, minHeight: 48,
  },
  applyFilterText: { fontSize: 16, fontWeight: "700", color: Colors.textInverse },
  clearFilterBtn: { paddingVertical: 12, alignItems: "center", marginTop: 4 },
  clearFilterText: { fontSize: 14, color: Colors.textSecondary },
});
