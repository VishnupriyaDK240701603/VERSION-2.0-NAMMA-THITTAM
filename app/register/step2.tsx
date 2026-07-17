/**
 * Step 2 — Personal Details
 * Full name, Date of birth, Gender
 */

import { useState } from "react";
import { View, Text, StyleSheet, ScrollView, Platform } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Colors } from "../../constants/Colors";
import { Strings } from "../../constants/Strings";
import { AppTextInput } from "../../components/ui/AppTextInput";
import { AppButton } from "../../components/ui/AppButton";
import { SelectCards } from "../../components/ui/SelectCards";
import { ProgressBar } from "../../components/ui/ProgressBar";
import { useRegistration } from "../../hooks/useRegistration";
import { useLanguage } from "../../hooks/useLanguage";
import { useVoice } from "../../hooks/useVoice";

export default function Step2Screen() {
  const router = useRouter();
  const { data, updateField, getVisibleSteps } = useRegistration();
  const { t } = useLanguage();
  const { readError } = useVoice({ screenTitle: Strings.register.step2.title, autoRead: true });
  const visibleSteps = getVisibleSteps();

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [errors, setErrors] = useState<Record<string, { en: string; ta: string }>>({});

  const dateValue = data.date_of_birth ? new Date(data.date_of_birth) : new Date(2000, 0, 1);

  const genderOptions = [
    { value: "male", label: Strings.register.step2.male },
    { value: "female", label: Strings.register.step2.female },
    { value: "transgender", label: Strings.register.step2.transgender },
  ];

  const validate = () => {
    const errs: Record<string, { en: string; ta: string }> = {};
    if (!data.full_name.trim()) errs.full_name = { en: "Full name is required", ta: "முழுப்பெயர் தேவை" };
    if (!data.date_of_birth) errs.dob = { en: "Date of birth is required", ta: "பிறந்த தேதி தேவை" };
    if (!data.gender) errs.gender = { en: "Please select gender", ta: "பாலினத்தைத் தேர்வு செய்யவும்" };
    setErrors(errs);
    const firstErr = Object.values(errs)[0];
    if (firstErr) readError(firstErr);
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => {
    if (validate()) router.push("/register/step3");
  };

  const formatDate = (d: Date) => `${d.getDate().toString().padStart(2, "0")}/${(d.getMonth() + 1).toString().padStart(2, "0")}/${d.getFullYear()}`;

  return (
    <SafeAreaView style={styles.safe}>
      <ProgressBar current={2} total={visibleSteps.length} />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>{t(Strings.register.step2.title)}</Text>

        <AppTextInput
          label={Strings.register.step2.fullName}
          value={data.full_name}
          onChangeText={(v) => updateField("full_name", v)}
          error={errors.full_name}
        />

        {/* Date of Birth */}
        <View style={styles.field}>
          <Text style={styles.label}>{t(Strings.register.step2.dateOfBirth)}</Text>
          <AppButton
            label={{
              en: data.date_of_birth ? formatDate(new Date(data.date_of_birth)) : "Select date",
              ta: data.date_of_birth ? formatDate(new Date(data.date_of_birth)) : "தேதியைத் தேர்வு செய்யவும்",
            }}
            variant="outline"
            onPress={() => setShowDatePicker(true)}
          />
          {errors.dob && <Text style={styles.errorText}>{t(errors.dob)}</Text>}
        </View>

        {showDatePicker && (
          <DateTimePicker
            value={dateValue}
            mode="date"
            display={Platform.OS === "ios" ? "spinner" : "default"}
            maximumDate={new Date()}
            minimumDate={new Date(1940, 0, 1)}
            onChange={(_, selectedDate) => {
              setShowDatePicker(Platform.OS === "ios");
              if (selectedDate) updateField("date_of_birth", selectedDate.toISOString());
            }}
          />
        )}

        <SelectCards
          label={Strings.register.step2.gender}
          options={genderOptions}
          value={data.gender}
          onChange={(v) => updateField("gender", v)}
          columns={3}
        />
        {errors.gender && <Text style={styles.errorText}>{t(errors.gender)}</Text>}

        <View style={styles.buttonRow}>
          <AppButton style={{ flex: 1 }} label={Strings.common.back} onPress={() => router.back()} variant="secondary" />
          <View style={{ width: 12 }} />
          <AppButton style={{ flex: 1 }} label={Strings.common.next} onPress={handleNext} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: 24, paddingBottom: 40 },
  title: { fontSize: 24, fontWeight: "700", color: Colors.textPrimary, marginBottom: 24 },
  field: { marginBottom: 16 },
  label: { fontSize: 16, fontWeight: "600", color: Colors.textPrimary, marginBottom: 8 },
  errorText: { fontSize: 13, color: Colors.error, marginTop: 4, marginLeft: 4 },
  buttonRow: { flexDirection: "row", marginTop: 16 },
});
