/**
 * Edit Profile Screen — Edit all profile fields grouped by section
 * After saving, refreshes eligible schemes on the home screen.
 */

import { useState, useEffect } from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput,
  Alert, ActivityIndicator, Switch, KeyboardAvoidingView, Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Colors } from "../constants/Colors";
import { Strings } from "../constants/Strings";
import { useLanguage } from "../hooks/useLanguage";
import { useAuth } from "../hooks/useAuth";
import { clearSchemeCache } from "../lib/chatbot/retrieval";
import type { UserUpdate } from "../types/database";

type FieldType = "text" | "number" | "boolean" | "select";

interface EditField {
  key: string;
  label: { en: string; ta: string };
  type: FieldType;
  options?: string[];
}

interface EditSection {
  title: { en: string; ta: string };
  fields: EditField[];
}

const EDIT_SECTIONS: EditSection[] = [
  {
    title: Strings.profile.personalDetails,
    fields: [
      { key: "full_name", label: Strings.register.step2.fullName, type: "text" },
      { key: "date_of_birth", label: Strings.register.step2.dateOfBirth, type: "text" },
      { key: "gender", label: Strings.register.step2.gender, type: "select", options: ["male", "female", "transgender"] },
      { key: "marital_status", label: Strings.register.step3.maritalStatus, type: "select", options: ["single", "married", "widowed", "divorced", "separated"] },
    ],
  },
  {
    title: Strings.profile.locationDetails,
    fields: [
      { key: "district", label: Strings.register.step4.district, type: "text" },
      { key: "area_type", label: Strings.register.step4.areaType, type: "select", options: ["rural", "urban", "semi-urban"] },
      { key: "domicile_tn", label: Strings.register.step4.domicileTN, type: "boolean" },
      { key: "years_in_tn", label: Strings.register.step4.yearsInTN, type: "number" },
    ],
  },
  {
    title: Strings.profile.communityDetails,
    fields: [
      { key: "caste_category", label: Strings.register.step5.casteCategory, type: "select", options: ["SC", "ST", "BC", "MBC", "OC", "DNC"] },
      { key: "religion", label: { en: "Religion", ta: "மதம்" }, type: "text" },
      { key: "minority_community", label: Strings.register.step5.minority, type: "boolean" },
      { key: "differently_abled", label: Strings.register.step5.differentlyAbled, type: "boolean" },
      { key: "disability_percentage", label: Strings.register.step5.disabilityPercent, type: "number" },
    ],
  },
  {
    title: Strings.profile.economicDetails,
    fields: [
      { key: "annual_family_income", label: Strings.register.step6.annualIncome, type: "number" },
      { key: "bpl_card_holder", label: Strings.register.step6.bplCard, type: "boolean" },
      { key: "ration_card_type", label: Strings.register.step6.rationCardType, type: "select", options: ["none", "white", "green", "saffron"] },
      { key: "bank_account", label: Strings.register.step6.bankAccount, type: "boolean" },
      { key: "aadhaar", label: Strings.register.step6.aadhaar, type: "boolean" },
      { key: "family_size", label: Strings.register.step6.familySize, type: "number" },
    ],
  },
  {
    title: Strings.profile.employmentDetails,
    fields: [
      { key: "employment_status", label: Strings.register.step7.employmentStatus, type: "select", options: ["employed", "unemployed", "self-employed", "student", "retired", "homemaker"] },
      { key: "occupation", label: Strings.register.step7.occupation, type: "text" },
      { key: "employment_exchange_reg", label: Strings.register.step7.employmentExchange, type: "boolean" },
      { key: "govt_employee_in_family", label: Strings.register.step7.govtEmpFamily, type: "boolean" },
    ],
  },
  {
    title: Strings.profile.educationDetails,
    fields: [
      { key: "education_level", label: Strings.register.step8.educationLevel, type: "select", options: ["illiterate", "primary", "middle", "secondary", "higher_secondary", "diploma", "graduate", "post_graduate", "professional"] },
      { key: "institution_type", label: Strings.register.step8.institutionType, type: "select", options: ["government", "aided", "private", "not_applicable"] },
      { key: "mark_10th", label: Strings.register.step8.mark10th, type: "number" },
      { key: "mark_12th", label: Strings.register.step8.mark12th, type: "number" },
    ],
  },
  {
    title: Strings.profile.assetDetails,
    fields: [
      { key: "own_house", label: Strings.register.step9.ownHouse, type: "boolean" },
      { key: "own_land", label: Strings.register.step9.ownLand, type: "boolean" },
      { key: "land_size", label: Strings.register.step9.landSize, type: "number" },
      { key: "electricity_connection", label: Strings.register.step9.electricity, type: "boolean" },
      { key: "four_wheeler", label: Strings.register.step9.fourWheeler, type: "boolean" },
      { key: "toilet_at_home", label: Strings.register.step9.toilet, type: "boolean" },
    ],
  },
  {
    title: Strings.profile.specialCategories,
    fields: [
      { key: "shg_member", label: Strings.register.step10.shgMember, type: "boolean" },
      { key: "ex_serviceman", label: Strings.register.step10.exServiceman, type: "boolean" },
      { key: "pregnant_or_lactating", label: Strings.register.step10.pregnantLactating, type: "boolean" },
      { key: "health_insurance", label: Strings.register.step10.healthInsurance, type: "boolean" },
    ],
  },
  {
    title: Strings.profile.childrenDetails,
    fields: [
      { key: "number_of_children", label: Strings.register.step11.numberOfChildren, type: "number" },
      { key: "girl_child", label: Strings.register.step11.girlChild, type: "boolean" },
    ],
  },
  {
    title: Strings.profile.agricultureDetails,
    fields: [
      { key: "farming_type", label: Strings.register.step12.farmingType, type: "select", options: ["none", "marginal", "small", "medium", "large"] },
      { key: "kisan_credit_card", label: Strings.register.step12.kisanCard, type: "boolean" },
      { key: "irrigation_facility", label: Strings.register.step12.irrigation, type: "boolean" },
    ],
  },
];

export default function EditProfileScreen() {
  const router = useRouter();
  const { t, lang } = useLanguage();
  const { currentUser, updateProfile } = useAuth();
  const [formData, setFormData] = useState<Record<string, unknown>>({});
  const [saving, setSaving] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({ "0": true });

  // Initialize form data from current user
  useEffect(() => {
    if (currentUser) {
      setFormData(currentUser as unknown as Record<string, unknown>);
    }
  }, [currentUser]);

  const updateField = (key: string, value: unknown) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const toggleSection = (index: string) => {
    setExpandedSections((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const handleSave = async () => {
    if (!currentUser?.id) return;
    setSaving(true);

    // Build update payload (exclude readonly fields)
    const readonlyKeys = ["id", "username", "password", "created_at", "updated_at", "last_active_at", "profile_photo"];
    const updateData: UserUpdate = {};
    for (const [key, value] of Object.entries(formData)) {
      if (!readonlyKeys.includes(key)) {
        (updateData as Record<string, unknown>)[key] = value;
      }
    }

    const result = await updateProfile(currentUser.id, updateData);
    setSaving(false);

    if (result.success) {
      // Clear cached schemes so home screen recalculates eligibility
      clearSchemeCache();

      Alert.alert(
        "✅",
        lang === "ta"
          ? "சுயவிவரம் புதுப்பிக்கப்பட்டது! திட்டங்கள் புதுப்பிக்கப்படும்."
          : "Profile updated! Schemes will be refreshed.",
        [{ text: "OK", onPress: () => router.back() }]
      );
    } else {
      Alert.alert(
        lang === "ta" ? "பிழை" : "Error",
        result.error || (lang === "ta" ? "புதுப்பிக்க முடியவில்லை" : "Could not update profile")
      );
    }
  };

  const renderField = (field: EditField) => {
    const value = formData[field.key];

    if (field.type === "boolean") {
      return (
        <View key={field.key} style={styles.fieldRow}>
          <Text style={styles.fieldLabel}>{t(field.label)}</Text>
          <Switch
            value={value === true || value === "true"}
            onValueChange={(v) => updateField(field.key, v)}
            trackColor={{ false: Colors.divider, true: Colors.primaryLight }}
            thumbColor={value === true || value === "true" ? Colors.primary : "#ccc"}
          />
        </View>
      );
    }

    if (field.type === "select" && field.options) {
      return (
        <View key={field.key} style={styles.fieldBlock}>
          <Text style={styles.fieldLabel}>{t(field.label)}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.optionScroll}>
            <View style={styles.optionRow}>
              {field.options.map((opt) => (
                <TouchableOpacity
                  key={opt}
                  style={[styles.optionChip, value === opt && styles.optionChipActive]}
                  onPress={() => updateField(field.key, opt)}
                >
                  <Text style={[styles.optionText, value === opt && styles.optionTextActive]}>
                    {opt.replace(/_/g, " ")}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>
      );
    }

    return (
      <View key={field.key} style={styles.fieldBlock}>
        <Text style={styles.fieldLabel}>{t(field.label)}</Text>
        <TextInput
          style={styles.textInput}
          value={value != null ? String(value) : ""}
          onChangeText={(text) => {
            if (field.type === "number") {
              const num = parseFloat(text);
              updateField(field.key, isNaN(num) ? text : num);
            } else {
              updateField(field.key, text);
            }
          }}
          keyboardType={field.type === "number" ? "numeric" : "default"}
          placeholder={t(field.label)}
          placeholderTextColor={Colors.textSecondary}
        />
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
        <Text style={styles.title}>
          {lang === "ta" ? "சுயவிவரத்தை திருத்து" : "Edit Profile"}
        </Text>
        <TouchableOpacity
          style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator size="small" color={Colors.textInverse} />
          ) : (
            <Text style={styles.saveBtnText}>
              {lang === "ta" ? "சேமி" : "Save"}
            </Text>
          )}
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Info banner */}
          <View style={styles.infoBanner}>
            <Text style={styles.infoIcon}>💡</Text>
            <Text style={styles.infoText}>
              {lang === "ta"
                ? "சுயவிவரத்தை புதுப்பிப்பது தகுதியான திட்டங்களை மாற்றும்"
                : "Updating your profile will refresh eligible schemes"}
            </Text>
          </View>

          {/* Sections */}
          {EDIT_SECTIONS.map((section, sIndex) => (
            <View key={sIndex} style={styles.sectionCard}>
              <TouchableOpacity
                style={styles.sectionHeader}
                onPress={() => toggleSection(String(sIndex))}
                activeOpacity={0.7}
              >
                <Text style={styles.sectionTitle}>{t(section.title)}</Text>
                <Text style={styles.chevron}>
                  {expandedSections[String(sIndex)] ? "▲" : "▼"}
                </Text>
              </TouchableOpacity>

              {expandedSections[String(sIndex)] && (
                <View style={styles.sectionBody}>
                  {section.fields.map(renderField)}
                </View>
              )}
            </View>
          ))}

          {/* Save button at bottom */}
          <TouchableOpacity
            style={[styles.saveBottomBtn, saving && styles.saveBtnDisabled]}
            onPress={handleSave}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator size="small" color={Colors.textInverse} />
            ) : (
              <Text style={styles.saveBottomText}>
                {lang === "ta" ? "💾 சுயவிவரத்தை சேமி" : "💾 Save Profile"}
              </Text>
            )}
          </TouchableOpacity>

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingVertical: 10,
    backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.divider,
    gap: 10,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.primaryBg,
    alignItems: "center", justifyContent: "center",
  },
  backIcon: { fontSize: 20, color: Colors.primary, fontWeight: "700" },
  title: { flex: 1, fontSize: 20, fontWeight: "700", color: Colors.textPrimary },
  saveBtn: {
    paddingHorizontal: 18, paddingVertical: 10, borderRadius: 20,
    backgroundColor: Colors.primary, minHeight: 40, justifyContent: "center",
  },
  saveBtnDisabled: { opacity: 0.5 },
  saveBtnText: { fontSize: 14, fontWeight: "700", color: Colors.textInverse },
  scroll: { flex: 1 },
  scrollContent: { padding: 16 },

  infoBanner: {
    flexDirection: "row", alignItems: "center", backgroundColor: Colors.primaryBg,
    borderRadius: 12, padding: 14, marginBottom: 16, gap: 10,
  },
  infoIcon: { fontSize: 20 },
  infoText: { flex: 1, fontSize: 13, color: Colors.primary, fontWeight: "500", lineHeight: 18 },

  sectionCard: {
    backgroundColor: Colors.surface, borderRadius: 12, marginBottom: 10,
    elevation: 1, shadowColor: "#000", shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04, shadowRadius: 2, overflow: "hidden",
  },
  sectionHeader: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    padding: 16, minHeight: 52,
  },
  sectionTitle: { fontSize: 16, fontWeight: "600", color: Colors.textPrimary },
  chevron: { fontSize: 12, color: Colors.textSecondary },
  sectionBody: { paddingHorizontal: 16, paddingBottom: 16 },

  fieldRow: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: Colors.divider,
  },
  fieldBlock: { marginBottom: 14 },
  fieldLabel: { fontSize: 14, color: Colors.textSecondary, marginBottom: 6, fontWeight: "500" },
  textInput: {
    backgroundColor: Colors.background, borderRadius: 10, paddingHorizontal: 14,
    paddingVertical: 12, fontSize: 15, color: Colors.textPrimary, borderWidth: 1,
    borderColor: Colors.divider, minHeight: 46,
  },

  optionScroll: { maxHeight: 44 },
  optionRow: { flexDirection: "row", gap: 8 },
  optionChip: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
    backgroundColor: Colors.background, borderWidth: 1, borderColor: Colors.divider,
  },
  optionChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  optionText: { fontSize: 13, color: Colors.textSecondary, fontWeight: "500", textTransform: "capitalize" },
  optionTextActive: { color: Colors.textInverse },

  saveBottomBtn: {
    backgroundColor: Colors.primary, borderRadius: 12, paddingVertical: 16,
    alignItems: "center", marginTop: 8, minHeight: 54,
  },
  saveBottomText: { fontSize: 17, fontWeight: "700", color: Colors.textInverse },
});
