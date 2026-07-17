/**
 * Step 12 — Agriculture Details
 * Only shown if occupation = farmer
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

export default function Step12Screen() {
  const router = useRouter();
  const { data, updateField, getVisibleSteps } = useRegistration();
  const { t } = useLanguage();
  useVoice({ screenTitle: Strings.register.step12.title, autoRead: true });
  const visibleSteps = getVisibleSteps();

  const farmingOptions = [
    { value: "crop", label: Strings.register.step12.crop },
    { value: "horticulture", label: Strings.register.step12.horticulture },
    { value: "animal_husbandry", label: Strings.register.step12.animalHusbandry },
    { value: "fishery", label: Strings.register.step12.fishery },
    { value: "mixed", label: Strings.register.step12.mixed },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <ProgressBar current={12} total={visibleSteps.length} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>{t(Strings.register.step12.title)}</Text>

        <SelectCards
          label={Strings.register.step12.farmingType}
          options={farmingOptions}
          value={data.farming_type}
          onChange={(v) => updateField("farming_type", v)}
          columns={2}
        />

        <ToggleButtons
          label={Strings.register.step12.kisanCard}
          value={data.kisan_credit_card}
          onChange={(v) => updateField("kisan_credit_card", v)}
        />

        <ToggleButtons
          label={Strings.register.step12.irrigation}
          value={data.irrigation_facility}
          onChange={(v) => updateField("irrigation_facility", v)}
        />

        <View style={styles.buttonRow}>
          <AppButton style={{ flex: 1 }} label={Strings.common.back} onPress={() => router.back()} variant="secondary" />
          <View style={{ width: 12 }} />
          <AppButton style={{ flex: 1 }} label={Strings.common.next} onPress={() => router.push("/register/review")} />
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
