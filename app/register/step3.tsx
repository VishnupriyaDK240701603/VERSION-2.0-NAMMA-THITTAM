/**
 * Step 3 — Marital & Household
 * Marital status, Household role, Living status (conditional)
 */

import { View, Text, StyleSheet, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../../constants/Colors";
import { Strings } from "../../constants/Strings";
import { AppButton } from "../../components/ui/AppButton";
import { SelectCards } from "../../components/ui/SelectCards";
import { ProgressBar } from "../../components/ui/ProgressBar";
import { useRegistration } from "../../hooks/useRegistration";
import { useLanguage } from "../../hooks/useLanguage";
import { useVoice } from "../../hooks/useVoice";

export default function Step3Screen() {
  const router = useRouter();
  const { data, updateField, getVisibleSteps } = useRegistration();
  const { t } = useLanguage();
  useVoice({ screenTitle: Strings.register.step3.title, autoRead: true });
  const visibleSteps = getVisibleSteps();

  const showLivingStatus = data.gender === "female" || data.gender === "transgender";

  const maritalOptions = [
    { value: "single", label: Strings.register.step3.single },
    { value: "married", label: Strings.register.step3.married },
    { value: "widow", label: Strings.register.step3.widow },
    { value: "widower", label: Strings.register.step3.widower },
    { value: "divorced", label: Strings.register.step3.divorced },
  ];

  const householdOptions = [
    { value: "head", label: Strings.register.step3.head },
    { value: "member", label: Strings.register.step3.member },
  ];

  const livingOptions = [
    { value: "single_woman", label: Strings.register.step3.singleWoman },
    { value: "widow", label: Strings.register.step3.widow },
    { value: "divorced", label: Strings.register.step3.divorced },
    { value: "deserted", label: Strings.register.step3.deserted },
    { value: "trans_woman", label: Strings.register.step3.transWoman },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <ProgressBar current={3} total={visibleSteps.length} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>{t(Strings.register.step3.title)}</Text>

        <SelectCards
          label={Strings.register.step3.maritalStatus}
          options={maritalOptions}
          value={data.marital_status}
          onChange={(v) => updateField("marital_status", v)}
          columns={2}
        />

        <SelectCards
          label={Strings.register.step3.householdRole}
          options={householdOptions}
          value={data.household_role}
          onChange={(v) => updateField("household_role", v)}
          columns={2}
        />

        {showLivingStatus && (
          <SelectCards
            label={Strings.register.step3.livingStatus}
            options={livingOptions}
            value={data.living_status}
            onChange={(v) => updateField("living_status", v)}
            columns={2}
          />
        )}

        <View style={styles.buttonRow}>
          <AppButton style={{ flex: 1 }} label={Strings.common.back} onPress={() => router.back()} variant="secondary" />
          <View style={{ width: 12 }} />
          <AppButton style={{ flex: 1 }} label={Strings.common.next} onPress={() => router.push("/register/step4")} />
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
