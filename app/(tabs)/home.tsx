/**
 * Home Screen — Main dashboard
 *
 * Shows greeting, 8 category cards with eligible counts,
 * quick actions, and floating chatbot button.
 */

import { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../../constants/Colors";
import { Strings } from "../../constants/Strings";
import { useAuth } from "../../hooks/useAuth";
import { useLanguage } from "../../hooks/useLanguage";
import { useVoice } from "../../hooks/useVoice";
import { CategoryCardSkeleton } from "../../components/ui/Skeleton";
import {
  getEligibleCountPerCategory,
  type CategoryCount,
  type UserProfile,
} from "../../lib/eligibility";
import { toBool, toNum } from "../../utils/safeCast";

const CATEGORY_ICONS: Record<string, string> = {
  agriculture: "🌾",
  health: "🏥",
  education: "📚",
  women: "👩",
  social: "🤝",
  housing: "🏠",
  employment: "💼",
  differently_abled: "♿",
};

/** Build a UserProfile from the DB user record */
function buildProfile(user: Record<string, unknown>): UserProfile {
  return {
    gender: (user.gender as UserProfile["gender"]) ?? "male",
    date_of_birth: (user.date_of_birth as string) ?? "2000-01-01",
    marital_status: (user.marital_status as UserProfile["marital_status"]) ?? "single",
    household_role: (user.household_role as UserProfile["household_role"]) ?? "member",
    living_status: (user.living_status as UserProfile["living_status"]) ?? null,
    area_type: (user.area_type as UserProfile["area_type"]) ?? "rural",
    domicile_tn: toBool(user.domicile_tn, true),
    years_in_tn: toNum(user.years_in_tn),
    caste_category: (user.caste_category as UserProfile["caste_category"]) ?? "general",
    minority_community: toBool(user.minority_community),
    differently_abled: toBool(user.differently_abled),
    disability_percentage: toNum(user.disability_percentage),
    annual_family_income: toNum(user.annual_family_income, 0) ?? 0,
    bpl_card_holder: toBool(user.bpl_card_holder),
    ration_card_type: (user.ration_card_type as UserProfile["ration_card_type"]) ?? "none",
    bank_account: toBool(user.bank_account),
    aadhaar: toBool(user.aadhaar),
    family_size: toNum(user.family_size),
    number_of_dependents: toNum(user.number_of_dependents),
    number_of_earning_members: toNum(user.number_of_earning_members),
    govt_employee_in_family: toBool(user.govt_employee_in_family),
    pensioner_in_family: toBool(user.pensioner_in_family),
    income_taxpayer_in_family: toBool(user.income_taxpayer_in_family),
    receiving_benefit: toBool(user.receiving_benefit),
    epfo_esic_nps: toBool(user.epfo_esic_nps),
    employment_status: (user.employment_status as UserProfile["employment_status"]) ?? "unemployed",
    occupation: (user.occupation as UserProfile["occupation"]) ?? "other",
    employment_exchange_reg: toBool(user.employment_exchange_reg),
    education_level: (user.education_level as UserProfile["education_level"]) ?? "no_education",
    current_class_or_year: (user.current_class_or_year as string) ?? null,
    institution_type: (user.institution_type as UserProfile["institution_type"]) ?? null,
    mark_10th: toNum(user.mark_10th),
    mark_12th: toNum(user.mark_12th),
    vocational_training: toBool(user.vocational_training),
    own_house: toBool(user.own_house),
    own_land: toBool(user.own_land),
    land_size: toNum(user.land_size),
    electricity_connection: toBool(user.electricity_connection),
    electricity_consumption: toNum(user.electricity_consumption),
    own_vehicle: toBool(user.own_vehicle),
    four_wheeler: toBool(user.four_wheeler),
    commercial_vehicle: toBool(user.commercial_vehicle),
    toilet_at_home: toBool(user.toilet_at_home),
    shg_member: toBool(user.shg_member),
    ex_serviceman: toBool(user.ex_serviceman),
    pregnant_or_lactating: toBool(user.pregnant_or_lactating),
    chronic_illness: (user.chronic_illness as UserProfile["chronic_illness"]) ?? "none",
    health_insurance: toBool(user.health_insurance),
    bonded_labour: toBool(user.bonded_labour),
    caste_certificate: toBool(user.caste_certificate),
    farmer_registry: toBool(user.farmer_registry),
    business_registration: toBool(user.business_registration),
    number_of_children: toNum(user.number_of_children, 0) ?? 0,
    girl_child: toBool(user.girl_child),
    farming_type: (user.farming_type as UserProfile["farming_type"]) ?? null,
    kisan_credit_card: toBool(user.kisan_credit_card),
    irrigation_facility: toBool(user.irrigation_facility),
  };
}

export { buildProfile };

export default function HomeScreen() {
  const router = useRouter();
  const { currentUser } = useAuth();
  const { t, lang, toggleLanguage } = useLanguage();
  const { speak } = useVoice({ screenTitle: Strings.home.title });

  const [categoryCounts, setCategoryCounts] = useState<CategoryCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const displayName = currentUser?.full_name || currentUser?.username || "";
  const initials = displayName
    .split(" ")
    .map((w: string) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const fetchCounts = useCallback(async () => {
    if (!currentUser) return;
    try {
      const profile = buildProfile(currentUser as unknown as Record<string, unknown>);
      const counts = await getEligibleCountPerCategory(profile);
      setCategoryCounts(counts);
    } catch (err) {
      console.error("[home] Failed to fetch counts:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [currentUser]);

  useEffect(() => {
    fetchCounts();
  }, [fetchCounts]);

  // Speak greeting on load
  useEffect(() => {
    if (displayName) {
      const greeting = lang === "ta"
        ? `வணக்கம், ${displayName}!`
        : `Welcome, ${displayName}!`;
      setTimeout(() => speak(greeting), 600);
    }
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchCounts();
  };

  const totalEligible = categoryCounts.reduce((sum, c) => sum + c.count, 0);

  return (
    <SafeAreaView style={styles.safe}>
      {/* ── Header ── */}
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.langBtn}
          onPress={() => {
            toggleLanguage();
            speak(lang === "ta" ? "English" : "தமிழ்");
          }}
          accessibilityLabel="Language toggle"
        >
          <Text style={styles.langText}>{lang === "ta" ? "EN" : "தமிழ்"}</Text>
        </TouchableOpacity>

        <View style={styles.appNameWrap}>
          <Text style={styles.appName}>{Strings.appName.ta}</Text>
          <Text style={styles.appNameEn}>{Strings.appName.en}</Text>
        </View>

        <View style={styles.topRight}>
          <TouchableOpacity
            style={styles.bellBtn}
            onPress={() => router.push("/(tabs)/notifications")}
            accessibilityLabel="Notifications"
          >
            <Text style={styles.bellIcon}>🔔</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.profileCircle}
            onPress={() => {
              speak(lang === "ta" ? "சுயவிவர பக்கம்" : "Profile page");
              router.push("/(tabs)/profile");
            }}
            accessibilityLabel="Profile"
          >
            <Text style={styles.profileInitials}>{initials || "?"}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ── Content ── */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.primary]} />
        }
      >
        {/* Greeting */}
        <Text style={styles.greeting}>
          {t(Strings.home.welcome, { name: displayName })}
        </Text>
        <Text style={styles.subtitle}>{t(Strings.home.schemesForYou)}</Text>

        {/* Categories */}
        <Text style={styles.sectionTitle}>{t(Strings.home.categoriesTitle)}</Text>

        <View style={styles.categoryGrid}>
          {loading
            ? Array.from({ length: 8 }).map((_, i) => <CategoryCardSkeleton key={i} />)
            : categoryCounts.map((cat) => (
                <TouchableOpacity
                  key={cat.categoryId}
                  style={styles.categoryCard}
                  activeOpacity={0.7}
                  onPress={() => {
                    const catName = lang === "ta" ? cat.categoryNameTa : cat.categoryNameEn;
                    speak(`${catName}. ${cat.count} ${lang === "ta" ? "திட்டங்கள்" : "schemes"}`);
                    router.push(`/category/${cat.categoryId}`);
                  }}
                  accessibilityLabel={cat.categoryNameEn}
                >
                  <Text style={styles.catIcon}>
                    {CATEGORY_ICONS[cat.icon] || "📋"}
                  </Text>
                  <Text style={styles.catName} numberOfLines={2}>
                    {lang === "ta" ? cat.categoryNameTa : cat.categoryNameEn}
                  </Text>
                  <Text style={styles.catCount}>
                    {t(Strings.home.schemesCount, { count: String(cat.count) })}
                  </Text>
                  <Text style={styles.catArrow}>›</Text>
                </TouchableOpacity>
              ))}
        </View>

        {/* Total eligible */}
        {!loading && (
          <View style={styles.totalCard}>
            <Text style={styles.totalNumber}>{totalEligible}</Text>
            <Text style={styles.totalLabel}>{t(Strings.home.schemesForYou)}</Text>
          </View>
        )}

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>{t(Strings.home.quickActions)}</Text>
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.quickBtn}
            onPress={() => {
              speak(t(Strings.home.savedSchemes));
              router.push("/saved");
            }}
          >
            <Text style={styles.quickIcon}>🔖</Text>
            <Text style={styles.quickLabel}>{t(Strings.home.savedSchemes)}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickBtn}
            onPress={() => {
              speak(t(Strings.home.myApplications));
              router.push("/(tabs)/applications");
            }}
          >
            <Text style={styles.quickIcon}>📋</Text>
            <Text style={styles.quickLabel}>{t(Strings.home.myApplications)}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickBtn}
            onPress={() => {
              speak(t(Strings.home.nearbyHelp));
              router.push("/help-centers");
            }}
          >
            <Text style={styles.quickIcon}>📍</Text>
            <Text style={styles.quickLabel}>{t(Strings.home.nearbyHelp)}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickBtn}
            onPress={() => {
              speak(lang === "ta" ? "கணக்கு மாற்று" : "Switch Account");
              router.push("/login");
            }}
          >
            <Text style={styles.quickIcon}>🔄</Text>
            <Text style={styles.quickLabel}>
              {lang === "ta" ? "கணக்கு மாற்று" : "Switch Account"}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* ── Chatbot FAB ── */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push("/chatbot")}
        activeOpacity={0.8}
        accessibilityLabel="Chatbot"
      >
        <Text style={styles.fabIcon}>💬</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },

  // Top bar
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  langBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: Colors.primaryBg,
    minHeight: 36,
    justifyContent: "center",
  },
  langText: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.primary,
  },
  appNameWrap: { alignItems: "center" },
  appName: {
    fontSize: 20,
    fontWeight: "800",
    color: Colors.primary,
  },
  appNameEn: {
    fontSize: 11,
    color: Colors.primaryLight,
    fontWeight: "500",
  },
  topRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  bellBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primaryBg,
    alignItems: "center",
    justifyContent: "center",
  },
  bellIcon: { fontSize: 20 },
  profileCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  profileInitials: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.textInverse,
  },

  // Scroll
  scroll: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 80 },

  // Greeting
  greeting: {
    fontSize: 24,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginBottom: 20,
  },

  // Section
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginBottom: 12,
    marginTop: 8,
  },

  // Category grid
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  categoryCard: {
    width: "48%",
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    marginBottom: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    position: "relative",
    minHeight: 110,
  },
  catIcon: { fontSize: 32, marginBottom: 6 },
  catName: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.textPrimary,
    textAlign: "center",
    lineHeight: 20,
  },
  catCount: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: "600",
    marginTop: 4,
  },
  catArrow: {
    position: "absolute",
    right: 8,
    top: 8,
    fontSize: 18,
    color: Colors.border,
  },

  // Total card
  totalCard: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
    marginBottom: 16,
  },
  totalNumber: {
    fontSize: 36,
    fontWeight: "800",
    color: Colors.textInverse,
  },
  totalLabel: {
    fontSize: 14,
    color: Colors.textInverse,
    opacity: 0.9,
    marginTop: 4,
  },

  // Quick actions
  quickActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 10,
  },
  quickBtn: {
    width: "48%",
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
    elevation: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    minHeight: 80,
    justifyContent: "center",
  },
  quickIcon: { fontSize: 24, marginBottom: 6 },
  quickLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.textPrimary,
    textAlign: "center",
  },

  // FAB
  fab: {
    position: "absolute",
    bottom: 20,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.accent,
    alignItems: "center",
    justifyContent: "center",
    elevation: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
  fabIcon: { fontSize: 26 },
});
