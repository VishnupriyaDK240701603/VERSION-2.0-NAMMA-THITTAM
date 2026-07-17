/**
 * Step 8 — Education
 * Conditional fields based on student status and education level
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
import { EDUCATION_LEVELS, STUDENT_CLASSES, QUALIFICATION_MAP } from "../../constants/RegistrationOptions";

export default function Step8Screen() {
  const router = useRouter();
  const { data, updateField, getVisibleSteps } = useRegistration();
  const { t } = useLanguage();
  useVoice({ screenTitle: Strings.register.step8.title, autoRead: true });
  const visibleSteps = getVisibleSteps();

  const isStudent = data.employment_status === "student";
  const level = data.education_level;
  const isHigherSec = QUALIFICATION_MAP.isHigherSecondaryOrAbove(level);
  const isCollege = QUALIFICATION_MAP.isCollegeLevel(level);
  const did10th = QUALIFICATION_MAP.completed10th(level);
  const did12th = QUALIFICATION_MAP.completed12th(level);
  const didUG = QUALIFICATION_MAP.completedUG(level);

  const educationOptions = EDUCATION_LEVELS.map((e) => ({ value: e.en, label: e }));
  const classOptions = STUDENT_CLASSES.map((c) => ({ value: c.en, label: c }));

  const institutionOptions = [
    { value: "govt", label: Strings.register.step8.govt },
    { value: "govt_aided", label: Strings.register.step8.govtAided },
    { value: "private", label: Strings.register.step8.private },
  ];
  const streamOptions = [
    { value: "science", label: Strings.register.step8.science },
    { value: "arts", label: Strings.register.step8.arts },
    { value: "commerce", label: Strings.register.step8.commerce },
  ];

  // Determine next step — skip step 12 if not farmer
  const nextRoute = data.occupation === "farmer"
    ? "/register/step9"
    : "/register/step9";

  return (
    <SafeAreaView style={styles.safe}>
      <ProgressBar current={8} total={visibleSteps.length} />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>{t(Strings.register.step8.title)}</Text>

        <DropdownSelect
          label={Strings.register.step8.educationLevel}
          options={educationOptions}
          value={data.education_level}
          onChange={(v) => updateField("education_level", v)}
        />

        {isStudent && (
          <DropdownSelect
            label={Strings.register.step8.currentClass}
            options={classOptions}
            value={data.current_class_or_year}
            onChange={(v) => updateField("current_class_or_year", v)}
          />
        )}

        {isStudent && (
          <SelectCards
            label={Strings.register.step8.institutionType}
            options={institutionOptions}
            value={data.institution_type}
            onChange={(v) => updateField("institution_type", v)}
            columns={3}
          />
        )}

        {isHigherSec && (
          <SelectCards
            label={Strings.register.step8.stream}
            options={streamOptions}
            value={data.stream}
            onChange={(v) => updateField("stream", v)}
            columns={3}
          />
        )}

        {isCollege && (
          <AppTextInput
            label={Strings.register.step8.courseName}
            value={data.course_name}
            onChangeText={(v) => updateField("course_name", v)}
          />
        )}

        {did10th && (
          <AppTextInput
            label={Strings.register.step8.mark10th}
            value={data.mark_10th}
            onChangeText={(v) => updateField("mark_10th", v)}
            keyboardType="numeric"
          />
        )}

        {did12th && (
          <AppTextInput
            label={Strings.register.step8.mark12th}
            value={data.mark_12th}
            onChangeText={(v) => updateField("mark_12th", v)}
            keyboardType="numeric"
          />
        )}

        {didUG && (
          <AppTextInput
            label={Strings.register.step8.ugCgpa}
            value={data.ug_cgpa}
            onChangeText={(v) => updateField("ug_cgpa", v)}
            keyboardType="numeric"
          />
        )}

        <ToggleButtons
          label={Strings.register.step8.vocational}
          value={data.vocational_training}
          onChange={(v) => updateField("vocational_training", v)}
        />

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
