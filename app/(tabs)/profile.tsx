/**
 * Profile Screen — View profile details with expandable sections
 */

import { useState, useMemo } from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Colors } from "../../constants/Colors";
import { Strings } from "../../constants/Strings";
import { useLanguage } from "../../hooks/useLanguage";
import { useVoice } from "../../hooks/useVoice";
import { useAuth } from "../../hooks/useAuth";

interface ProfileSection {
  key: string;
  title: { en: string; ta: string };
  fields: { label: { en: string; ta: string }; value: string }[];
}

function getProfileSections(user: Record<string, unknown>, t: (s: { en: string; ta: string }) => string): ProfileSection[] {
  const bool = (v: unknown) => (v === true || v === "true") ? t({ en: "Yes", ta: "ஆம்" }) : t({ en: "No", ta: "இல்லை" });
  const str = (v: unknown) => (v != null && v !== "") ? String(v) : "—";

  return [
    {
      key: "personal", title: Strings.profile.personalDetails,
      fields: [
        { label: Strings.register.step2.fullName, value: str(user.full_name) },
        { label: Strings.register.step2.dateOfBirth, value: str(user.date_of_birth) },
        { label: Strings.register.step2.gender, value: str(user.gender) },
        { label: Strings.register.step3.maritalStatus, value: str(user.marital_status) },
        { label: Strings.register.step3.householdRole, value: str(user.household_role) },
      ],
    },
    {
      key: "location", title: Strings.profile.locationDetails,
      fields: [
        { label: Strings.register.step4.district, value: str(user.district) },
        { label: Strings.register.step4.areaType, value: str(user.area_type) },
        { label: Strings.register.step4.domicileTN, value: bool(user.domicile_tn) },
        { label: Strings.register.step4.yearsInTN, value: str(user.years_in_tn) },
      ],
    },
    {
      key: "community", title: Strings.profile.communityDetails,
      fields: [
        { label: Strings.register.step5.casteCategory, value: str(user.caste_category) },
        { label: Strings.register.step5.minority, value: bool(user.minority_community) },
        { label: Strings.register.step5.differentlyAbled, value: bool(user.differently_abled) },
        { label: Strings.register.step5.disabilityPercent, value: str(user.disability_percentage) },
      ],
    },
    {
      key: "economic", title: Strings.profile.economicDetails,
      fields: [
        { label: Strings.register.step6.annualIncome, value: str(user.annual_family_income) },
        { label: Strings.register.step6.bplCard, value: bool(user.bpl_card_holder) },
        { label: Strings.register.step6.rationCardType, value: str(user.ration_card_type) },
        { label: Strings.register.step6.bankAccount, value: bool(user.bank_account) },
        { label: Strings.register.step6.aadhaar, value: bool(user.aadhaar) },
        { label: Strings.register.step6.familySize, value: str(user.family_size) },
      ],
    },
    {
      key: "employment", title: Strings.profile.employmentDetails,
      fields: [
        { label: Strings.register.step7.employmentStatus, value: str(user.employment_status) },
        { label: Strings.register.step7.occupation, value: str(user.occupation) },
        { label: Strings.register.step7.employmentExchange, value: bool(user.employment_exchange_reg) },
        { label: Strings.register.step7.govtEmpFamily, value: bool(user.govt_employee_in_family) },
      ],
    },
    {
      key: "education", title: Strings.profile.educationDetails,
      fields: [
        { label: Strings.register.step8.educationLevel, value: str(user.education_level) },
        { label: Strings.register.step8.institutionType, value: str(user.institution_type) },
        { label: Strings.register.step8.mark10th, value: str(user.mark_10th) },
        { label: Strings.register.step8.mark12th, value: str(user.mark_12th) },
      ],
    },
    {
      key: "assets", title: Strings.profile.assetDetails,
      fields: [
        { label: Strings.register.step9.ownHouse, value: bool(user.own_house) },
        { label: Strings.register.step9.ownLand, value: bool(user.own_land) },
        { label: Strings.register.step9.landSize, value: str(user.land_size) },
        { label: Strings.register.step9.electricity, value: bool(user.electricity_connection) },
        { label: Strings.register.step9.fourWheeler, value: bool(user.four_wheeler) },
        { label: Strings.register.step9.toilet, value: bool(user.toilet_at_home) },
      ],
    },
    {
      key: "special", title: Strings.profile.specialCategories,
      fields: [
        { label: Strings.register.step10.shgMember, value: bool(user.shg_member) },
        { label: Strings.register.step10.exServiceman, value: bool(user.ex_serviceman) },
        { label: Strings.register.step10.pregnantLactating, value: bool(user.pregnant_or_lactating) },
        { label: Strings.register.step10.chronicIllness, value: str(user.chronic_illness) },
        { label: Strings.register.step10.healthInsurance, value: bool(user.health_insurance) },
      ],
    },
    {
      key: "children", title: Strings.profile.childrenDetails,
      fields: [
        { label: Strings.register.step11.numberOfChildren, value: str(user.number_of_children) },
        { label: Strings.register.step11.girlChild, value: bool(user.girl_child) },
      ],
    },
    {
      key: "agriculture", title: Strings.profile.agricultureDetails,
      fields: [
        { label: Strings.register.step12.farmingType, value: str(user.farming_type) },
        { label: Strings.register.step12.kisanCard, value: bool(user.kisan_credit_card) },
        { label: Strings.register.step12.irrigation, value: bool(user.irrigation_facility) },
      ],
    },
  ];
}

export default function ProfileScreen() {
  const router = useRouter();
  const { t, lang, toggleLanguage } = useLanguage();
  const { speak } = useVoice({ screenTitle: Strings.profile.title });
  const { currentUser, storedAccounts } = useAuth();

  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const user = currentUser as unknown as Record<string, unknown> | null;
  const displayName = String(user?.full_name || user?.username || "");
  const initials = displayName.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);

  const sections = useMemo(
    () => user ? getProfileSections(user, t) : [],
    [user, lang]
  );

  // Profile completeness
  const totalFields = sections.reduce((s, sec) => s + sec.fields.length, 0);
  const filledFields = sections.reduce((s, sec) => s + sec.fields.filter((f) => f.value !== "—" && f.value !== "").length, 0);
  const completeness = totalFields > 0 ? Math.round((filledFields / totalFields) * 100) : 0;

  const toggleSection = (key: string) => {
    setExpanded((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  if (!user) return null;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>{t(Strings.profile.title)}</Text>
        <TouchableOpacity onPress={toggleLanguage} style={styles.langBtn}>
          <Text style={styles.langText}>{lang === "ta" ? "EN" : "தமிழ்"}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Avatar */}
        <View style={styles.avatarSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <Text style={styles.displayName}>{displayName}</Text>
          <Text style={styles.username}>@{String(user.username || "")}</Text>
        </View>

        {/* Completeness */}
        <View style={styles.completenessCard}>
          <Text style={styles.completenessText}>
            {t(Strings.profile.completeness, { pct: String(completeness) })}
          </Text>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${completeness}%` }]} />
          </View>
        </View>

        {/* Edit Profile Button */}
        <TouchableOpacity
          style={styles.editProfileBtn}
          onPress={() => router.push("/edit-profile")}
          activeOpacity={0.7}
        >
          <Text style={styles.editProfileIcon}>✏️</Text>
          <Text style={styles.editProfileText}>
            {lang === "ta" ? "சுயவிவரத்தை திருத்து" : "Edit Profile"}
          </Text>
          <Text style={styles.editProfileArrow}>→</Text>
        </TouchableOpacity>

        {/* Sections */}
        {sections.map((sec) => (
          <View key={sec.key} style={styles.sectionCard}>
            <TouchableOpacity
              style={styles.sectionHeader}
              onPress={() => {
                toggleSection(sec.key);
                speak(t(sec.title));
              }}
              activeOpacity={0.7}
            >
              <Text style={styles.sectionTitle}>{t(sec.title)}</Text>
              <Text style={styles.chevron}>{expanded[sec.key] ? "▲" : "▼"}</Text>
            </TouchableOpacity>

            {expanded[sec.key] && (
              <View style={styles.sectionBody}>
                {sec.fields.map((f, i) => (
                  <View key={i} style={styles.fieldRow}>
                    <Text style={styles.fieldLabel}>{t(f.label)}</Text>
                    <Text style={styles.fieldValue}>{f.value}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        ))}


        {/* Switch Account */}
        <TouchableOpacity
          style={styles.switchBtn}
          onPress={() => router.push("/login")}
          activeOpacity={0.7}
        >
          <Text style={styles.switchIcon}>🔄</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.switchText}>
              {lang === "ta"
                ? "கணக்கு மாற்று"
                : "Switch Account"}
            </Text>
            <Text style={styles.switchHint}>
              {lang === "ta"
                ? `${storedAccounts.length} கணக்குகள் இந்தக் கருவியில்`
                : `${storedAccounts.length} account${storedAccounts.length !== 1 ? "s" : ""} on this device`}
            </Text>
          </View>
          <Text style={styles.switchArrow}>→</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.deleteBtn}
          onPress={() => Alert.alert(
            t(Strings.profile.deleteAccount),
            t(Strings.profile.deleteConfirm)
          )}
        >
          <Text style={styles.deleteText}>{t(Strings.profile.deleteAccount)}</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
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
  langBtn: {
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, backgroundColor: Colors.primaryBg,
  },
  langText: { fontSize: 14, fontWeight: "700", color: Colors.primary },
  scroll: { flex: 1 },
  scrollContent: { padding: 16 },

  avatarSection: { alignItems: "center", marginBottom: 16 },
  avatar: {
    width: 72, height: 72, borderRadius: 36, backgroundColor: Colors.primary,
    alignItems: "center", justifyContent: "center", marginBottom: 8,
  },
  avatarText: { fontSize: 28, fontWeight: "700", color: Colors.textInverse },
  displayName: { fontSize: 20, fontWeight: "700", color: Colors.textPrimary },
  username: { fontSize: 14, color: Colors.textSecondary },

  completenessCard: {
    backgroundColor: Colors.surface, borderRadius: 12, padding: 16, marginBottom: 16,
    elevation: 1, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 2,
  },
  completenessText: { fontSize: 15, fontWeight: "600", color: Colors.textPrimary, marginBottom: 8 },
  progressBar: {
    height: 8, backgroundColor: Colors.skeletonBase, borderRadius: 4, overflow: "hidden",
  },
  progressFill: { height: 8, backgroundColor: Colors.primary, borderRadius: 4 },

  editProfileBtn: {
    flexDirection: "row", alignItems: "center", backgroundColor: Colors.primary,
    borderRadius: 12, padding: 16, marginBottom: 16, minHeight: 56, gap: 10,
  },
  editProfileIcon: { fontSize: 20 },
  editProfileText: { flex: 1, fontSize: 16, fontWeight: "700", color: Colors.textInverse },
  editProfileArrow: { fontSize: 18, color: Colors.textInverse, fontWeight: "700" },

  sectionCard: {
    backgroundColor: Colors.surface, borderRadius: 12, marginBottom: 10,
    elevation: 1, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 2,
    overflow: "hidden",
  },
  sectionHeader: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    padding: 16, minHeight: 52,
  },
  sectionTitle: { fontSize: 16, fontWeight: "600", color: Colors.textPrimary },
  chevron: { fontSize: 12, color: Colors.textSecondary },
  sectionBody: { paddingHorizontal: 16, paddingBottom: 14 },
  fieldRow: {
    flexDirection: "row", justifyContent: "space-between", paddingVertical: 8,
    borderBottomWidth: 1, borderBottomColor: Colors.divider,
  },
  fieldLabel: { fontSize: 14, color: Colors.textSecondary, flex: 1 },
  fieldValue: { fontSize: 14, fontWeight: "600", color: Colors.textPrimary, flex: 1, textAlign: "right" },

  switchBtn: {
    flexDirection: "row", alignItems: "center", backgroundColor: Colors.surface,
    borderRadius: 12, padding: 16, marginTop: 16, marginBottom: 10, minHeight: 56,
    borderWidth: 2, borderColor: Colors.primary, gap: 12,
  },
  switchIcon: { fontSize: 20 },
  switchText: { fontSize: 15, fontWeight: "700", color: Colors.primary },
  switchHint: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  switchArrow: { fontSize: 18, color: Colors.primary, fontWeight: "700" },

  deleteBtn: {
    paddingVertical: 16, alignItems: "center", marginTop: 8,
  },
  deleteText: { fontSize: 14, color: Colors.error, fontWeight: "600" },
});
