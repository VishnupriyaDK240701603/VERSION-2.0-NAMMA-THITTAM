/**
 * Step 5 — Community
 * Religion, Caste category, Specific caste, Minority, Differently abled, Disability fields
 */

import { View, Text, StyleSheet, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../../constants/Colors";
import { Strings } from "../../constants/Strings";
import { AppTextInput } from "../../components/ui/AppTextInput";
import { AppButton } from "../../components/ui/AppButton";
import { SelectCards } from "../../components/ui/SelectCards";
import { DropdownSelect } from "../../components/ui/DropdownSelect";
import { ToggleButtons } from "../../components/ui/ToggleButtons";
import { ProgressBar } from "../../components/ui/ProgressBar";
import { useRegistration } from "../../hooks/useRegistration";
import { useLanguage } from "../../hooks/useLanguage";
import { useVoice } from "../../hooks/useVoice";
import { RELIGIONS } from "../../constants/RegistrationOptions";
import Slider from "@react-native-community/slider";

export default function Step5Screen() {
  const router = useRouter();
  const { data, updateField, getVisibleSteps } = useRegistration();
  const { t } = useLanguage();
  useVoice({ screenTitle: Strings.register.step5.title, autoRead: true });
  const visibleSteps = getVisibleSteps();

  const religionOptions = RELIGIONS.map((r) => ({ value: r.en, label: r }));

  const casteOptions = [
    { value: "general", label: Strings.register.step5.general },
    { value: "obc", label: Strings.register.step5.obc },
    { value: "bc", label: Strings.register.step5.bc },
    { value: "mbc", label: Strings.register.step5.mbc },
    { value: "sc", label: Strings.register.step5.sc },
    { value: "st", label: Strings.register.step5.st },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <ProgressBar current={5} total={visibleSteps.length} />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>{t(Strings.register.step5.title)}</Text>

        <DropdownSelect
          label={Strings.register.step5.religion}
          options={religionOptions}
          value={data.religion}
          onChange={(v) => updateField("religion", v)}
        />

        <SelectCards
          label={Strings.register.step5.casteCategory}
          options={casteOptions}
          value={data.caste_category}
          onChange={(v) => updateField("caste_category", v)}
          columns={3}
        />

        <AppTextInput
          label={Strings.register.step5.caste}
          value={data.caste}
          onChangeText={(v) => updateField("caste", v)}
        />

        <ToggleButtons
          label={Strings.register.step5.minority}
          value={data.minority_community}
          onChange={(v) => updateField("minority_community", v)}
        />

        <ToggleButtons
          label={Strings.register.step5.differentlyAbled}
          value={data.differently_abled}
          onChange={(v) => updateField("differently_abled", v)}
        />

        {data.differently_abled && (
          <>
            <AppTextInput
              label={Strings.register.step5.disabilityType}
              value={data.disability_type}
              onChangeText={(v) => updateField("disability_type", v)}
            />
            <View style={styles.sliderContainer}>
              <Text style={styles.label}>
                {t(Strings.register.step5.disabilityPercent)}: {data.disability_percentage}%
              </Text>
              <Slider
                style={styles.slider}
                minimumValue={0}
                maximumValue={100}
                step={1}
                value={data.disability_percentage}
                onValueChange={(v) => updateField("disability_percentage", v)}
                minimumTrackTintColor={Colors.primary}
                maximumTrackTintColor={Colors.border}
                thumbTintColor={Colors.primary}
              />
            </View>
          </>
        )}

        <View style={styles.buttonRow}>
          <AppButton style={{ flex: 1 }} label={Strings.common.back} onPress={() => router.back()} variant="secondary" />
          <View style={{ width: 12 }} />
          <AppButton style={{ flex: 1 }} label={Strings.common.next} onPress={() => router.push("/register/step6")} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: 24, paddingBottom: 40 },
  title: { fontSize: 24, fontWeight: "700", color: Colors.textPrimary, marginBottom: 24 },
  label: { fontSize: 16, fontWeight: "600", color: Colors.textPrimary, marginBottom: 8 },
  sliderContainer: { marginBottom: 16 },
  slider: { width: "100%", height: 40 },
  buttonRow: { flexDirection: "row", marginTop: 16 },
});
