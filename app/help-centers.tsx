/**
 * Help Centers Screen — Nearby CSC, Taluk & District offices
 *
 * Features: GPS distance sorting, filter tabs, search,
 * call/directions buttons, working hours indicator.
 * Falls back to district-based filtering when GPS unavailable.
 */

import { useEffect, useState, useCallback, useMemo } from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, RefreshControl, Linking, Alert, Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Colors } from "../constants/Colors";
import { Strings } from "../constants/Strings";
import { useLanguage } from "../hooks/useLanguage";
import { useVoice } from "../hooks/useVoice";
import { useAuth } from "../hooks/useAuth";
import { Skeleton } from "../components/ui/Skeleton";
import {
  requestLocationPermission,
  getCurrentLocation,
  getNearbyCenters,
  searchCenters,
  isCenterOpen,
  getOpenStatusText,
  CENTER_TYPE_ICONS,
  CENTER_TYPE_LABELS,
  CENTER_TYPE_COLORS,
} from "../lib/location";
import type { CenterWithDistance } from "../lib/location";
import type { CenterType } from "../types/database";

type FilterTab = "all" | "csc" | "taluk_office" | "district_office";

const FILTER_TABS: { key: FilterTab; label: { en: string; ta: string } }[] = [
  { key: "all", label: Strings.helpCenters.filterAll },
  { key: "csc", label: Strings.helpCenters.filterCSC },
  { key: "taluk_office", label: Strings.helpCenters.filterTaluk },
  { key: "district_office", label: Strings.helpCenters.filterDistrict },
];

export default function HelpCentersScreen() {
  const router = useRouter();
  const { t, lang } = useLanguage();
  const { speak } = useVoice({ screenTitle: Strings.helpCenters.title });
  const { currentUser } = useAuth();

  const [centers, setCenters] = useState<CenterWithDistance[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [hasLocation, setHasLocation] = useState(false);
  const [userLat, setUserLat] = useState<number | null>(null);
  const [userLon, setUserLon] = useState<number | null>(null);
  const [activeFilter, setActiveFilter] = useState<FilterTab>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const userDistrict = (currentUser as Record<string, unknown> | null)?.district as string | null;

  // Fetch centers
  const fetchCenters = useCallback(async (filter: FilterTab = "all") => {
    try {
      // Try GPS first
      const granted = await requestLocationPermission();
      let lat: number | null = null;
      let lon: number | null = null;

      if (granted) {
        const loc = await getCurrentLocation();
        if (loc) {
          lat = loc.latitude;
          lon = loc.longitude;
          setUserLat(lat);
          setUserLon(lon);
          setHasLocation(true);
        }
      }

      const filterType = filter === "all" ? "all" : filter as CenterType;
      const results = await getNearbyCenters(lat, lon, userDistrict, filterType, 50);
      setCenters(results);
    } catch (err) {
      console.error("[help-centers] Fetch error:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [userDistrict]);

  useEffect(() => { fetchCenters(activeFilter); }, []);

  const onFilterChange = (filter: FilterTab) => {
    setActiveFilter(filter);
    setLoading(true);
    fetchCenters(filter);
  };

  // Filtered by search
  const displayCenters = useMemo(() => {
    if (!searchQuery.trim()) return centers;
    return searchCenters(centers, searchQuery);
  }, [centers, searchQuery]);

  // Actions
  const handleCall = (phone: string | null, name: string) => {
    if (!phone) return;
    speak(lang === "ta" ? `அழைக்கிறோம்: ${phone}` : `Calling: ${phone}`);
    Linking.openURL(`tel:${phone}`);
  };

  const handleDirections = (lat: number, lon: number) => {
    speak(t(Strings.helpCenters.navigating));
    const url = Platform.select({
      ios: `maps:?daddr=${lat},${lon}`,
      default: `https://maps.google.com/?daddr=${lat},${lon}`,
    });
    Linking.openURL(url);
  };

  const handleCardPress = (center: CenterWithDistance) => {
    const name = lang === "ta" ? center.name_ta : center.name_en;
    const dist = center.distance >= 0
      ? (lang === "ta" ? center.distance_formatted_ta : center.distance_formatted_en)
      : "";
    speak(`${name}${dist ? `. ${dist}` : ""}`);
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>{t(Strings.helpCenters.title)}</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Location Status */}
      <View style={[styles.statusBar, { backgroundColor: hasLocation ? "#E8F5E9" : "#FFF3E0" }]}>
        <Text style={[styles.statusText, { color: hasLocation ? Colors.success : Colors.warning }]}>
          {hasLocation ? t(Strings.helpCenters.locationFound) : t(Strings.helpCenters.locationFallback)}
        </Text>
      </View>

      {/* Search */}
      <View style={styles.searchWrap}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder={t(Strings.helpCenters.searchPlaceholder)}
          placeholderTextColor={Colors.textSecondary}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery("")}>
            <Text style={styles.clearSearch}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Filter Tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow} contentContainerStyle={styles.filterContent}>
        {FILTER_TABS.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.filterTab, activeFilter === tab.key && styles.filterTabActive]}
            onPress={() => onFilterChange(tab.key)}
          >
            <Text style={[styles.filterTabText, activeFilter === tab.key && styles.filterTabTextActive]}>
              {t(tab.label)}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Count */}
      {!loading && (
        <Text style={styles.countText}>
          {t(Strings.helpCenters.centersNearby, { count: String(displayCenters.length) })}
        </Text>
      )}

      {/* List */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchCenters(activeFilter); }} colors={[Colors.primary]} />
        }
      >
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <View key={i} style={styles.card}>
              <Skeleton width="70%" height={18} />
              <Skeleton width="50%" height={14} style={{ marginTop: 8 }} />
              <Skeleton width="40%" height={14} style={{ marginTop: 6 }} />
            </View>
          ))
        ) : displayCenters.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🏛️</Text>
            <Text style={styles.emptyText}>{t(Strings.helpCenters.noCenters)}</Text>
          </View>
        ) : (
          displayCenters.map((center) => {
            const name = lang === "ta" ? center.name_ta : center.name_en;
            const addr = lang === "ta" ? (center.address_ta || center.address_en) : center.address_en;
            const typeIcon = CENTER_TYPE_ICONS[center.center_type] || "📍";
            const typeLabel = CENTER_TYPE_LABELS[center.center_type];
            const typeColor = CENTER_TYPE_COLORS[center.center_type] || Colors.textSecondary;
            const openStatus = isCenterOpen(center.working_hours);
            const statusInfo = getOpenStatusText(openStatus, lang);
            const distText = center.distance >= 0
              ? (lang === "ta" ? center.distance_formatted_ta : center.distance_formatted_en)
              : null;

            return (
              <TouchableOpacity key={center.id} style={styles.card} activeOpacity={0.7} onPress={() => handleCardPress(center)}>
                {/* Top row */}
                <View style={styles.cardTop}>
                  <Text style={styles.cardIcon}>{typeIcon}</Text>
                  <View style={styles.cardInfo}>
                    <Text style={styles.cardName}>{name}</Text>
                    <View style={styles.typeBadge}>
                      <View style={[styles.typeDot, { backgroundColor: typeColor }]} />
                      <Text style={[styles.typeText, { color: typeColor }]}>{t(typeLabel)}</Text>
                    </View>
                  </View>
                </View>

                {/* Distance & Status */}
                <View style={styles.cardMeta}>
                  {distText && (
                    <View style={styles.metaItem}>
                      <Text style={styles.metaIcon}>📍</Text>
                      <Text style={styles.metaText}>{distText}</Text>
                    </View>
                  )}
                  {center.working_hours && (
                    <View style={styles.metaItem}>
                      <Text style={styles.metaIcon}>⏰</Text>
                      <Text style={styles.metaText}>{center.working_hours}</Text>
                    </View>
                  )}
                  {statusInfo.text && (
                    <View style={styles.metaItem}>
                      <View style={[styles.statusDot, { backgroundColor: statusInfo.color }]} />
                      <Text style={[styles.metaText, { color: statusInfo.color, fontWeight: "600" }]}>{statusInfo.text}</Text>
                    </View>
                  )}
                  {center.phone_number && (
                    <View style={styles.metaItem}>
                      <Text style={styles.metaIcon}>📞</Text>
                      <Text style={styles.metaText}>{center.phone_number}</Text>
                    </View>
                  )}
                </View>

                {/* Address */}
                {addr && <Text style={styles.cardAddr}>{addr}</Text>}

                {/* Action buttons */}
                <View style={styles.cardActions}>
                  {center.phone_number && (
                    <TouchableOpacity
                      style={[styles.actionBtn, { backgroundColor: "#E8F5E9" }]}
                      onPress={() => handleCall(center.phone_number, name)}
                    >
                      <Text style={styles.actionIcon}>📞</Text>
                      <Text style={[styles.actionText, { color: Colors.success }]}>{t(Strings.helpCenters.call)}</Text>
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity
                    style={[styles.actionBtn, { backgroundColor: "#E3F2FD" }]}
                    onPress={() => handleDirections(center.latitude, center.longitude)}
                  >
                    <Text style={styles.actionIcon}>🗺️</Text>
                    <Text style={[styles.actionText, { color: Colors.info }]}>{t(Strings.helpCenters.directions)}</Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            );
          })
        )}
        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingHorizontal: 16, paddingVertical: 12, backgroundColor: Colors.surface,
    borderBottomWidth: 1, borderBottomColor: Colors.divider,
  },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.primaryBg, alignItems: "center", justifyContent: "center" },
  backIcon: { fontSize: 20, color: Colors.primary, fontWeight: "700" },
  title: { fontSize: 20, fontWeight: "700", color: Colors.textPrimary },
  statusBar: { paddingHorizontal: 16, paddingVertical: 8 },
  statusText: { fontSize: 13, fontWeight: "600" },
  searchWrap: {
    flexDirection: "row", alignItems: "center", margin: 12, marginBottom: 0,
    backgroundColor: Colors.surface, borderRadius: 12, paddingHorizontal: 12, height: 44,
    borderWidth: 1, borderColor: Colors.border,
  },
  searchIcon: { fontSize: 16, marginRight: 8 },
  searchInput: { flex: 1, fontSize: 15, color: Colors.textPrimary },
  clearSearch: { fontSize: 16, color: Colors.textSecondary, padding: 4 },
  filterRow: { maxHeight: 48, marginTop: 8 },
  filterContent: { paddingHorizontal: 12, gap: 8, alignItems: "center" },
  filterTab: {
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20,
    backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border,
  },
  filterTabActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  filterTabText: { fontSize: 14, fontWeight: "600", color: Colors.textSecondary },
  filterTabTextActive: { color: Colors.textInverse },
  countText: { fontSize: 13, color: Colors.textSecondary, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 4 },
  scroll: { flex: 1 },
  scrollContent: { padding: 12 },
  card: {
    backgroundColor: Colors.surface, borderRadius: 14, padding: 16, marginBottom: 12,
    elevation: 2, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 3,
  },
  cardTop: { flexDirection: "row", alignItems: "flex-start", marginBottom: 10 },
  cardIcon: { fontSize: 28, marginRight: 12, marginTop: 2 },
  cardInfo: { flex: 1 },
  cardName: { fontSize: 16, fontWeight: "700", color: Colors.textPrimary, lineHeight: 22 },
  typeBadge: { flexDirection: "row", alignItems: "center", marginTop: 4 },
  typeDot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
  typeText: { fontSize: 12, fontWeight: "600" },
  cardMeta: { marginBottom: 8 },
  metaItem: { flexDirection: "row", alignItems: "center", marginBottom: 4 },
  metaIcon: { fontSize: 14, marginRight: 6, width: 20 },
  metaText: { fontSize: 13, color: Colors.textSecondary },
  statusDot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
  cardAddr: { fontSize: 13, color: Colors.textSecondary, marginBottom: 10, lineHeight: 18 },
  cardActions: { flexDirection: "row", gap: 10 },
  actionBtn: {
    flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center",
    paddingVertical: 10, borderRadius: 10, gap: 6,
  },
  actionIcon: { fontSize: 16 },
  actionText: { fontSize: 14, fontWeight: "700" },
  emptyState: { alignItems: "center", paddingVertical: 80 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 16, color: Colors.textSecondary },
});
