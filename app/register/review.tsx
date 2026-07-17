/**
 * Review & Submit — Final Registration Screen
 *
 * Shows summary of all filled details, edit buttons per section,
 * and submit button that saves to Supabase.
 */

import { useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../../constants/Colors";
import { Strings } from "../../constants/Strings";
import { AppButton } from "../../components/ui/AppButton";
import { ProgressBar } from "../../components/ui/ProgressBar";
import { useRegistration } from "../../hooks/useRegistration";
import { useAuth } from "../../hooks/useAuth";
import { useLanguage } from "../../hooks/useLanguage";
import { useVoice } from "../../hooks/useVoice";

export default function ReviewScreen() {
  const router = useRouter();
  const { data, toUserInsert, resetForm, getVisibleSteps } = useRegistration();
  const { register } = useAuth();
  const { t, lang } = useLanguage();
  useVoice({ screenTitle: Strings.register.review.title, autoRead: true });
  const visibleSteps = getVisibleSteps();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    try {
      const userInsert = toUserInsert();
      const result = await register(userInsert);
      if (result.success) {
        resetForm();
        router.replace("/(tabs)/home");
      } else {
        setError(
          result.error === "username_taken"
            ? t(Strings.register.step1.usernameTaken)
            : result.error || t(Strings.common.error)
        );
      }
    } catch {
      setError(t(Strings.common.networkError));
    } finally {
      setLoading(false);
    }
  };

  // Build review sections
  type Section = { title: { en: string; ta: string }; editRoute: string; fields: [string, string][] };

  const boolStr = (v: boolean) => (v ? t(Strings.common.yes) : t(Strings.common.no));

  const sections: Section[] = [
    {
      title: Strings.register.step1.title,
      editRoute: "/register/step1",
      fields: [
        [t(Strings.register.step1.username), data.username],
      ],
    },
    {
      title: Strings.register.step2.title,
      editRoute: "/register/step2",
      fields: [
        [t(Strings.register.step2.fullName), data.full_name],
        [t(Strings.register.step2.dateOfBirth), data.date_of_birth ? new Date(data.date_of_birth).toLocaleDateString() : ""],
        [t(Strings.register.step2.gender), data.gender],
      ],
    },
    {
      title: Strings.register.step3.title,
      editRoute: "/register/step3",
      fields: [
        [t(Strings.register.step3.maritalStatus), data.marital_status],
        [t(Strings.register.step3.householdRole), data.household_role],
        ...(data.living_status ? [[t(Strings.register.step3.livingStatus), data.living_status] as [string, string]] : []),
      ],
    },
    {
      title: Strings.register.step4.title,
      editRoute: "/register/step4",
      fields: [
        [t(Strings.register.step4.district), data.district],
        [t(Strings.register.step4.taluk), data.taluk],
        [t(Strings.register.step4.villageOrTown), data.village_or_town],
        [t(Strings.register.step4.areaType), data.area_type],
        [t(Strings.register.step4.domicileTN), boolStr(data.domicile_tn)],
      ],
    },
    {
      title: Strings.register.step5.title,
      editRoute: "/register/step5",
      fields: [
        [t(Strings.register.step5.religion), data.religion],
        [t(Strings.register.step5.casteCategory), data.caste_category],
        [t(Strings.register.step5.caste), data.caste],
        [t(Strings.register.step5.differentlyAbled), boolStr(data.differently_abled)],
      ],
    },
    {
      title: Strings.register.step6.title,
      editRoute: "/register/step6",
      fields: [
        [t(Strings.register.step6.annualIncome), data.annual_family_income ? `₹${data.annual_family_income}` : ""],
        [t(Strings.register.step6.bplCard), boolStr(data.bpl_card_holder)],
        [t(Strings.register.step6.rationCardType), data.ration_card_type],
        [t(Strings.register.step6.familySize), data.family_size],
        [t(Strings.register.step6.bankAccount), boolStr(data.bank_account)],
        [t(Strings.register.step6.aadhaar), boolStr(data.aadhaar)],
      ],
    },
    {
      title: Strings.register.step7.title,
      editRoute: "/register/step7",
      fields: [
        [t(Strings.register.step7.employmentStatus), data.employment_status],
        [t(Strings.register.step7.occupation), data.occupation],
      ],
    },
    {
      title: Strings.register.step8.title,
      editRoute: "/register/step8",
      fields: [
        [t(Strings.register.step8.educationLevel), data.education_level],
        ...(data.mark_10th ? [[t(Strings.register.step8.mark10th), `${data.mark_10th}%`] as [string, string]] : []),
        ...(data.mark_12th ? [[t(Strings.register.step8.mark12th), `${data.mark_12th}%`] as [string, string]] : []),
        ...(data.ug_cgpa ? [[t(Strings.register.step8.ugCgpa), data.ug_cgpa] as [string, string]] : []),
        [t(Strings.register.step8.vocational), boolStr(data.vocational_training)],
      ],
    },
    {
      title: Strings.register.step9.title,
      editRoute: "/register/step9",
      fields: [
        [t(Strings.register.step9.ownHouse), boolStr(data.own_house)],
        ...(data.house_type ? [[t(Strings.register.step9.houseType), data.house_type] as [string, string]] : []),
        [t(Strings.register.step9.ownLand), boolStr(data.own_land)],
        ...(data.land_size ? [[t(Strings.register.step9.landSize), `${data.land_size} acres`] as [string, string]] : []),
        ...(data.land_type ? [[t(Strings.register.step9.landType), data.land_type] as [string, string]] : []),
        [t(Strings.register.step9.electricity), boolStr(data.electricity_connection)],
        [t(Strings.register.step9.ownVehicle), boolStr(data.own_vehicle)],
        ...(data.vehicle_type ? [[t(Strings.register.step9.vehicleType), data.vehicle_type] as [string, string]] : []),
        [t(Strings.register.step9.toilet), boolStr(data.toilet_at_home)],
        ...(data.drinking_water_source ? [[t(Strings.register.step9.drinkingWater), data.drinking_water_source] as [string, string]] : []),
      ],
    },
    {
      title: Strings.register.step10.title,
      editRoute: "/register/step10",
      fields: [
        [t(Strings.register.step10.shgMember), boolStr(data.shg_member)],
        [t(Strings.register.step10.exServiceman), boolStr(data.ex_serviceman)],
        ...(data.gender === "female" ? [[t(Strings.register.step10.pregnantLactating), boolStr(data.pregnant_or_lactating)] as [string, string]] : []),
        ...(data.chronic_illness ? [[t(Strings.register.step10.chronicIllness), data.chronic_illness] as [string, string]] : []),
        [t(Strings.register.step10.healthInsurance), boolStr(data.health_insurance)],
        [t(Strings.register.step10.receivingBenefit), boolStr(data.receiving_benefit)],
        [t(Strings.register.step10.casteCertificate), boolStr(data.caste_certificate)],
      ],
    },
    {
      title: Strings.register.step11.title,
      editRoute: "/register/step11",
      fields: [
        [t(Strings.register.step11.numberOfChildren), data.number_of_children],
        ...(parseInt(data.number_of_children) > 0 ? [[t(Strings.register.step11.girlChild), boolStr(data.girl_child)] as [string, string]] : []),
      ],
    },
    ...(data.occupation === "farmer" ? [{
      title: Strings.register.step12.title,
      editRoute: "/register/step12",
      fields: [
        ...(data.farming_type ? [[t(Strings.register.step12.farmingType), data.farming_type] as [string, string]] : []),
        [t(Strings.register.step12.kisanCard), boolStr(data.kisan_credit_card)],
        [t(Strings.register.step12.irrigation), boolStr(data.irrigation_facility)],
      ],
    }] as Section[] : []),
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <ProgressBar current={visibleSteps.length} total={visibleSteps.length} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>{t(Strings.register.review.title)}</Text>

        {sections.map((section, idx) => (
          <View key={idx} style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{t(section.title)}</Text>
              <TouchableOpacity onPress={() => router.push(section.editRoute as any)}>
                <Text style={styles.editBtn}>{t(Strings.common.edit)}</Text>
              </TouchableOpacity>
            </View>
            {section.fields
              .filter(([_, val]) => val && val.trim())
              .map(([label, value], fi) => (
                <View key={fi} style={styles.fieldRow}>
                  <Text style={styles.fieldLabel}>{label}</Text>
                  <Text style={styles.fieldValue}>{value}</Text>
                </View>
              ))}
          </View>
        ))}

        {error && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <View style={styles.buttonRow}>
          <AppButton style={{ flex: 1 }} label={Strings.common.back} onPress={() => router.back()} variant="secondary" />
          <View style={{ width: 12 }} />
          <AppButton
            label={loading ? Strings.register.review.submitting : Strings.common.submit}
            onPress={handleSubmit}
            loading={loading}
            disabled={loading}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: 24, paddingBottom: 40 },
  title: { fontSize: 24, fontWeight: "700", color: Colors.textPrimary, marginBottom: 24 },
  section: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
    paddingBottom: 8,
  },
  sectionTitle: { fontSize: 16, fontWeight: "700", color: Colors.primary },
  editBtn: { fontSize: 14, fontWeight: "600", color: Colors.accent },
  fieldRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 6,
  },
  fieldLabel: { fontSize: 14, color: Colors.textSecondary, flex: 1 },
  fieldValue: { fontSize: 14, fontWeight: "600", color: Colors.textPrimary, flex: 1, textAlign: "right" },
  errorBox: {
    backgroundColor: "#FFEBEE",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: Colors.error,
  },
  errorText: { fontSize: 14, color: Colors.error, fontWeight: "500" },
  buttonRow: { flexDirection: "row", marginTop: 16 },
});
