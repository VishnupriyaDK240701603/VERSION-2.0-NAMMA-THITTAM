/**
 * Step 7 — Employment
 */

import { View, Text, StyleSheet, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../../constants/Colors";
import { Strings } from "../../constants/Strings";
import { AppButton } from "../../components/ui/AppButton";
import { SelectCards } from "../../components/ui/SelectCards";
import { ToggleButtons } from "../../components/ui/ToggleButtons";
import { ProgressBar } from "../../components/ui/ProgressBar";
import { useRegistration } from "../../hooks/useRegistration";
import { useLanguage } from "../../hooks/useLanguage";
import { useVoice } from "../../hooks/useVoice";

export default function Step7Screen() {
  const router = useRouter();
  const { data, updateField, getVisibleSteps } = useRegistration();
  const { t } = useLanguage();
  useVoice({ screenTitle: Strings.register.step7.title, autoRead: true });
  const visibleSteps = getVisibleSteps();

  const employmentOptions = [
    { value: "unemployed", label: Strings.register.step7.unemployed },
    { value: "student", label: Strings.register.step7.student },
    { value: "self_employed", label: Strings.register.step7.selfEmployed },
    { value: "private", label: Strings.register.step7.privateEmployee },
    { value: "govt", label: Strings.register.step7.govtEmployee },
    { value: "daily_wage", label: Strings.register.step7.dailyWage },
  ];

  const occupationOptions = [
    { value: "farmer", label: Strings.register.step7.farmer },
    { value: "fisher_folk", label: Strings.register.step7.fisherFolk },
    { value: "weaver", label: Strings.register.step7.weaver },
    { value: "business", label: Strings.register.step7.business },
    { value: "other", label: Strings.register.step7.other },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <ProgressBar current={7} total={visibleSteps.length} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>{t(Strings.register.step7.title)}</Text>

        <SelectCards
          label={Strings.register.step7.employmentStatus}
          options={employmentOptions}
          value={data.employment_status}
          onChange={(v) => updateField("employment_status", v)}
          columns={2}
        />

        <SelectCards
          label={Strings.register.step7.occupation}
          options={occupationOptions}
          value={data.occupation}
          onChange={(v) => updateField("occupation", v)}
          columns={2}
        />

        <ToggleButtons
          label={Strings.register.step7.employmentExchange}
          value={data.employment_exchange_reg}
          onChange={(v) => updateField("employment_exchange_reg", v)}
        />
        <ToggleButtons
          label={Strings.register.step7.govtEmpFamily}
          value={data.govt_employee_in_family}
          onChange={(v) => updateField("govt_employee_in_family", v)}
        />
        <ToggleButtons
          label={Strings.register.step7.pensionerFamily}
          value={data.pensioner_in_family}
          onChange={(v) => updateField("pensioner_in_family", v)}
        />
        <ToggleButtons
          label={Strings.register.step7.taxPayerFamily}
          value={data.income_taxpayer_in_family}
          onChange={(v) => updateField("income_taxpayer_in_family", v)}
        />
        <ToggleButtons
          label={Strings.register.step7.epfoEsicNps}
          value={data.epfo_esic_nps}
          onChange={(v) => updateField("epfo_esic_nps", v)}
        />

        <View style={styles.buttonRow}>
          <AppButton style={{ flex: 1 }} label={Strings.common.back} onPress={() => router.back()} variant="secondary" />
          <View style={{ width: 12 }} />
          <AppButton style={{ flex: 1 }} label={Strings.common.next} onPress={() => router.push("/register/step8")} />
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
