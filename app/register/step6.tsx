/**
 * Step 6 — Economic Details
 * Income, BPL, Ration card, Family size, Bank account, Aadhaar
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

export default function Step6Screen() {
  const router = useRouter();
  const { data, updateField, getVisibleSteps } = useRegistration();
  const { t } = useLanguage();
  useVoice({ screenTitle: Strings.register.step6.title, autoRead: true });
  const visibleSteps = getVisibleSteps();

  const rationOptions = [
    { value: "none", label: Strings.register.step6.rationNone },
    { value: "white", label: Strings.register.step6.rationWhite },
    { value: "green", label: Strings.register.step6.rationGreen },
    { value: "blue", label: Strings.register.step6.rationBlue },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <ProgressBar current={6} total={visibleSteps.length} />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>{t(Strings.register.step6.title)}</Text>

        <AppTextInput
          label={Strings.register.step6.annualIncome}
          value={data.annual_family_income}
          onChangeText={(v) => updateField("annual_family_income", v)}
          keyboardType="numeric"
        />

        <ToggleButtons
          label={Strings.register.step6.bplCard}
          value={data.bpl_card_holder}
          onChange={(v) => updateField("bpl_card_holder", v)}
        />

        <SelectCards
          label={Strings.register.step6.rationCardType}
          options={rationOptions}
          value={data.ration_card_type}
          onChange={(v) => updateField("ration_card_type", v)}
          columns={2}
        />

        <AppTextInput
          label={Strings.register.step6.familyInRation}
          value={data.family_members_in_ration}
          onChangeText={(v) => updateField("family_members_in_ration", v)}
          keyboardType="numeric"
        />

        <AppTextInput
          label={Strings.register.step6.familySize}
          value={data.family_size}
          onChangeText={(v) => updateField("family_size", v)}
          keyboardType="numeric"
        />

        <AppTextInput
          label={Strings.register.step6.dependents}
          value={data.number_of_dependents}
          onChangeText={(v) => updateField("number_of_dependents", v)}
          keyboardType="numeric"
        />

        <AppTextInput
          label={Strings.register.step6.earningMembers}
          value={data.number_of_earning_members}
          onChangeText={(v) => updateField("number_of_earning_members", v)}
          keyboardType="numeric"
        />

        <ToggleButtons
          label={Strings.register.step6.bankAccount}
          value={data.bank_account}
          onChange={(v) => updateField("bank_account", v)}
        />

        <ToggleButtons
          label={Strings.register.step6.aadhaar}
          value={data.aadhaar}
          onChange={(v) => updateField("aadhaar", v)}
        />

        <View style={styles.buttonRow}>
          <AppButton style={{ flex: 1 }} label={Strings.common.back} onPress={() => router.back()} variant="secondary" />
          <View style={{ width: 12 }} />
          <AppButton style={{ flex: 1 }} label={Strings.common.next} onPress={() => router.push("/register/step7")} />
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
