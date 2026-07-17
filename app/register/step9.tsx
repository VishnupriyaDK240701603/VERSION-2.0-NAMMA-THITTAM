/**
 * Step 9 — Assets
 * House, Land, Electricity, Vehicle, Toilet, Drinking water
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

export default function Step9Screen() {
  const router = useRouter();
  const { data, updateField, getVisibleSteps } = useRegistration();
  const { t } = useLanguage();
  useVoice({ screenTitle: Strings.register.step9.title, autoRead: true });
  const visibleSteps = getVisibleSteps();

  const houseTypeOptions = [
    { value: "pucca", label: Strings.register.step9.pucca },
    { value: "semi_pucca", label: Strings.register.step9.semiPucca },
    { value: "kutcha", label: Strings.register.step9.kutcha },
  ];
  const landTypeOptions = [
    { value: "wetland", label: Strings.register.step9.wetland },
    { value: "dryland", label: Strings.register.step9.dryland },
  ];
  const waterOptions = [
    { value: "tap", label: Strings.register.step9.tap },
    { value: "well", label: Strings.register.step9.well },
    { value: "other", label: Strings.register.step7.other },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <ProgressBar current={9} total={visibleSteps.length} />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>{t(Strings.register.step9.title)}</Text>

        <ToggleButtons label={Strings.register.step9.ownHouse} value={data.own_house} onChange={(v) => updateField("own_house", v)} />
        {data.own_house && (
          <SelectCards label={Strings.register.step9.houseType} options={houseTypeOptions} value={data.house_type} onChange={(v) => updateField("house_type", v)} columns={3} />
        )}

        <ToggleButtons label={Strings.register.step9.ownLand} value={data.own_land} onChange={(v) => updateField("own_land", v)} />
        {data.own_land && (
          <>
            <AppTextInput label={Strings.register.step9.landSize} value={data.land_size} onChangeText={(v) => updateField("land_size", v)} keyboardType="numeric" />
            <SelectCards label={Strings.register.step9.landType} options={landTypeOptions} value={data.land_type} onChange={(v) => updateField("land_type", v)} columns={2} />
          </>
        )}

        <ToggleButtons label={Strings.register.step9.electricity} value={data.electricity_connection} onChange={(v) => updateField("electricity_connection", v)} />
        {data.electricity_connection && (
          <AppTextInput label={Strings.register.step9.electricityUnits} value={data.electricity_consumption} onChangeText={(v) => updateField("electricity_consumption", v)} keyboardType="numeric" />
        )}

        <ToggleButtons label={Strings.register.step9.ownVehicle} value={data.own_vehicle} onChange={(v) => updateField("own_vehicle", v)} />
        {data.own_vehicle && (
          <>
            <AppTextInput label={Strings.register.step9.vehicleType} value={data.vehicle_type} onChangeText={(v) => updateField("vehicle_type", v)} />
            <ToggleButtons label={Strings.register.step9.fourWheeler} value={data.four_wheeler} onChange={(v) => updateField("four_wheeler", v)} />
            <ToggleButtons label={Strings.register.step9.commercialVehicle} value={data.commercial_vehicle} onChange={(v) => updateField("commercial_vehicle", v)} />
          </>
        )}

        <ToggleButtons label={Strings.register.step9.toilet} value={data.toilet_at_home} onChange={(v) => updateField("toilet_at_home", v)} />

        <SelectCards label={Strings.register.step9.drinkingWater} options={waterOptions} value={data.drinking_water_source} onChange={(v) => updateField("drinking_water_source", v)} columns={3} />

        <View style={styles.buttonRow}>
          <AppButton style={{ flex: 1 }} label={Strings.common.back} onPress={() => router.back()} variant="secondary" />
          <View style={{ width: 12 }} />
          <AppButton style={{ flex: 1 }} label={Strings.common.next} onPress={() => router.push("/register/step10")} />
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
