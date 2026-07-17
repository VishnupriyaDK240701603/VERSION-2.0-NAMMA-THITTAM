/**
 * Step 10 — Special Categories
 */

import { View, Text, StyleSheet, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../../constants/Colors";
import { Strings } from "../../constants/Strings";
import { AppTextInput } from "../../components/ui/AppTextInput";
import { AppButton } from "../../components/ui/AppButton";
import { SelectCards } from "../../components/ui/SelectCards";
import { ToggleButtons } from "../../components/ui/ToggleButtons";
import { ProgressBar } from "../../components/ui/ProgressBar";
import { useRegistration } from "../../hooks/useRegistration";
import { useLanguage } from "../../hooks/useLanguage";
import { useVoice } from "../../hooks/useVoice";

export default function Step10Screen() {
  const router = useRouter();
  const { data, updateField, getVisibleSteps } = useRegistration();
  const { t } = useLanguage();
  useVoice({ screenTitle: Strings.register.step10.title, autoRead: true });
  const visibleSteps = getVisibleSteps();

  const isFemale = data.gender === "female";
  const isFarmer = data.occupation === "farmer";
  const isSelfEmployed = data.employment_status === "self_employed";

  const illnessOptions = [
    { value: "diabetes", label: Strings.register.step10.diabetes },
    { value: "tb", label: Strings.register.step10.tb },
    { value: "cancer", label: Strings.register.step10.cancer },
    { value: "none", label: Strings.register.step10.none },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <ProgressBar current={10} total={visibleSteps.length} />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>{t(Strings.register.step10.title)}</Text>

        <ToggleButtons label={Strings.register.step10.shgMember} value={data.shg_member} onChange={(v) => updateField("shg_member", v)} />
        <ToggleButtons label={Strings.register.step10.exServiceman} value={data.ex_serviceman} onChange={(v) => updateField("ex_serviceman", v)} />

        {isFemale && (
          <>
            <ToggleButtons label={Strings.register.step10.pregnantLactating} value={data.pregnant_or_lactating} onChange={(v) => updateField("pregnant_or_lactating", v)} />
            {data.pregnant_or_lactating && (
              <AppTextInput label={Strings.register.step10.monthsPregnant} value={data.months_pregnant} onChangeText={(v) => updateField("months_pregnant", v)} keyboardType="numeric" />
            )}
          </>
        )}

        <SelectCards label={Strings.register.step10.chronicIllness} options={illnessOptions} value={data.chronic_illness} onChange={(v) => updateField("chronic_illness", v)} columns={2} />
        <ToggleButtons label={Strings.register.step10.healthInsurance} value={data.health_insurance} onChange={(v) => updateField("health_insurance", v)} />
        <ToggleButtons label={Strings.register.step10.bondedLabour} value={data.bonded_labour} onChange={(v) => updateField("bonded_labour", v)} />
        <ToggleButtons label={Strings.register.step10.receivingBenefit} value={data.receiving_benefit} onChange={(v) => updateField("receiving_benefit", v)} />
        <ToggleButtons label={Strings.register.step10.casteCertificate} value={data.caste_certificate} onChange={(v) => updateField("caste_certificate", v)} />

        {isFarmer && (
          <ToggleButtons label={Strings.register.step10.farmerRegistry} value={data.farmer_registry} onChange={(v) => updateField("farmer_registry", v)} />
        )}
        {isSelfEmployed && (
          <ToggleButtons label={Strings.register.step10.businessReg} value={data.business_registration} onChange={(v) => updateField("business_registration", v)} />
        )}

        <View style={styles.buttonRow}>
          <AppButton style={{ flex: 1 }} label={Strings.common.back} onPress={() => router.back()} variant="secondary" />
          <View style={{ width: 12 }} />
          <AppButton style={{ flex: 1 }} label={Strings.common.next} onPress={() => router.push("/register/step11")} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: 24, paddingBottom: 40 },
  title: { fontSize: 24, fontWeight: "700", color: Colors.textPrimary, marginBottom: 24 },
  buttonRow: { flexDirection: "row", marginTop: 16 },
});
