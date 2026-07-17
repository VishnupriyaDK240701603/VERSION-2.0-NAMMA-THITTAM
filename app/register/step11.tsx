/**
 * Step 11 — Children Details
 * Number of children, girl child, dynamic age inputs
 */

import { View, Text, StyleSheet, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../../constants/Colors";
import { Strings } from "../../constants/Strings";
import { AppTextInput } from "../../components/ui/AppTextInput";
import { AppButton } from "../../components/ui/AppButton";
import { ToggleButtons } from "../../components/ui/ToggleButtons";
import { ProgressBar } from "../../components/ui/ProgressBar";
import { useRegistration } from "../../hooks/useRegistration";
import { useLanguage } from "../../hooks/useLanguage";
import { useVoice } from "../../hooks/useVoice";

export default function Step11Screen() {
  const router = useRouter();
  const { data, updateField, getVisibleSteps } = useRegistration();
  const { t } = useLanguage();
  useVoice({ screenTitle: Strings.register.step11.title, autoRead: true });
  const visibleSteps = getVisibleSteps();

  const childCount = parseInt(data.number_of_children) || 0;
  const isFarmer = data.occupation === "farmer";

  const handleChildCountChange = (v: string) => {
    const count = parseInt(v) || 0;
    updateField("number_of_children", v);
    // Resize children_ages array
    const newAges = [...data.children_ages];
    while (newAges.length < count) newAges.push("");
    while (newAges.length > count) newAges.pop();
    updateField("children_ages", newAges);
  };

  const handleChildAgeChange = (index: number, value: string) => {
    const newAges = [...data.children_ages];
    newAges[index] = value;
    updateField("children_ages", newAges);
  };

  // Next route: step12 if farmer, else review
  const nextRoute = isFarmer ? "/register/step12" : "/register/review";

  return (
    <SafeAreaView style={styles.safe}>
      <ProgressBar current={11} total={visibleSteps.length} />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>{t(Strings.register.step11.title)}</Text>

        <AppTextInput
          label={Strings.register.step11.numberOfChildren}
          value={data.number_of_children}
          onChangeText={handleChildCountChange}
          keyboardType="numeric"
        />

        {childCount > 0 && (
          <>
            <ToggleButtons
              label={Strings.register.step11.girlChild}
              value={data.girl_child}
              onChange={(v) => updateField("girl_child", v)}
            />

            {Array.from({ length: childCount }, (_, i) => (
              <AppTextInput
                key={`child-age-${i}`}
                label={{
                  en: `Age of Child ${i + 1}`,
                  ta: `குழந்தை ${i + 1} வயது`,
                }}
                value={data.children_ages[i] || ""}
                onChangeText={(v) => handleChildAgeChange(i, v)}
                keyboardType="numeric"
              />
            ))}
          </>
        )}

        <View style={styles.buttonRow}>
          <AppButton style={{ flex: 1 }} label={Strings.common.back} onPress={() => router.back()} variant="secondary" />
          <View style={{ width: 12 }} />
          <AppButton style={{ flex: 1 }} label={Strings.common.next} onPress={() => router.push(nextRoute)} />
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
