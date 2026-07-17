/**
 * Step 4 — Location
 * District, Taluk, Village/Town, Area type, Domicile, Years in TN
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
import { TN_DISTRICTS } from "../../constants/Districts";

export default function Step4Screen() {
  const router = useRouter();
  const { data, updateField, getVisibleSteps } = useRegistration();
  const { t, lang } = useLanguage();
  useVoice({ screenTitle: Strings.register.step4.title, autoRead: true });
  const visibleSteps = getVisibleSteps();

  const districtOptions = TN_DISTRICTS.map((d) => ({
    value: d.name_en,
    label: { en: d.name_en, ta: d.name_ta },
  }));

  const selectedDistrict = TN_DISTRICTS.find((d) => d.name_en === data.district);
  const talukOptions = (selectedDistrict?.taluks || []).map((t) => ({
    value: t.name_en,
    label: { en: t.name_en, ta: t.name_ta },
  }));

  const areaOptions = [
    { value: "rural", label: Strings.register.step4.rural },
    { value: "urban", label: Strings.register.step4.urban },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <ProgressBar current={4} total={visibleSteps.length} />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>{t(Strings.register.step4.title)}</Text>

        <DropdownSelect
          label={Strings.register.step4.district}
          options={districtOptions}
          value={data.district}
          onChange={(v) => {
            updateField("district", v);
            updateField("taluk", ""); // reset taluk when district changes
          }}
        />

        {data.district && (
          <DropdownSelect
            label={Strings.register.step4.taluk}
            options={talukOptions}
            value={data.taluk}
            onChange={(v) => updateField("taluk", v)}
          />
        )}

        <AppTextInput
          label={Strings.register.step4.villageOrTown}
          value={data.village_or_town}
          onChangeText={(v) => updateField("village_or_town", v)}
        />

        <SelectCards
          label={Strings.register.step4.areaType}
          options={areaOptions}
          value={data.area_type}
          onChange={(v) => updateField("area_type", v)}
          columns={2}
        />

        <ToggleButtons
          label={Strings.register.step4.domicileTN}
          value={data.domicile_tn}
          onChange={(v) => updateField("domicile_tn", v)}
        />

        {data.domicile_tn && (
          <AppTextInput
            label={Strings.register.step4.yearsInTN}
            value={data.years_in_tn}
            onChangeText={(v) => updateField("years_in_tn", v)}
            keyboardType="numeric"
          />
        )}

        <View style={styles.buttonRow}>
          <AppButton style={{ flex: 1 }} label={Strings.common.back} onPress={() => router.back()} variant="secondary" />
          <View style={{ width: 12 }} />
          <AppButton style={{ flex: 1 }} label={Strings.common.next} onPress={() => router.push("/register/step5")} />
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
