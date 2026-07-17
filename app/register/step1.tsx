/**
 * Step 1 — Account Setup
 *
 * Username (real-time availability check), Password, Confirm Password,
 * Password strength indicator.
 */

import { useState, useCallback, useRef, useEffect } from "react";
import {
  View, Text, StyleSheet, ScrollView, ActivityIndicator,
  KeyboardAvoidingView, Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../../constants/Colors";
import { Strings } from "../../constants/Strings";
import { AppTextInput } from "../../components/ui/AppTextInput";
import { AppButton } from "../../components/ui/AppButton";
import { ProgressBar } from "../../components/ui/ProgressBar";
import { useRegistration } from "../../hooks/useRegistration";
import { useAuth } from "../../hooks/useAuth";
import { useLanguage } from "../../hooks/useLanguage";
import { useVoice } from "../../hooks/useVoice";
import { getPasswordStrength } from "../../lib/auth/passwordUtils";

export default function Step1Screen() {
  const router = useRouter();
  const { data, updateField, getVisibleSteps } = useRegistration();
  const { checkUsernameAvailable } = useAuth();
  const { t } = useLanguage();
  const { readError } = useVoice({ screenTitle: Strings.register.step1.title, autoRead: true });

  const visibleSteps = getVisibleSteps();
  const [usernameStatus, setUsernameStatus] = useState<"idle" | "checking" | "available" | "taken">("idle");
  const [errors, setErrors] = useState<Record<string, { en: string; ta: string }>>({});
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Password strength
  const strength = data.password ? getPasswordStrength(data.password) : null;
  const strengthColors = { weak: Colors.error, medium: Colors.warning, strong: Colors.success };
  const strengthLabels = {
    weak: Strings.register.step1.strengthWeak,
    medium: Strings.register.step1.strengthMedium,
    strong: Strings.register.step1.strengthStrong,
  };

  // Debounced username check
  const handleUsernameChange = useCallback(
    (text: string) => {
      updateField("username", text);
      setUsernameStatus("idle");
      if (debounceRef.current) clearTimeout(debounceRef.current);
      if (text.trim().length < 3) {
        setUsernameStatus("idle");
        return;
      }
      setUsernameStatus("checking");
      debounceRef.current = setTimeout(async () => {
        const available = await checkUsernameAvailable(text);
        setUsernameStatus(available ? "available" : "taken");
      }, 500);
    },
    [updateField, checkUsernameAvailable]
  );

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const validate = (): boolean => {
    const errs: Record<string, { en: string; ta: string }> = {};
    if (data.username.trim().length < 3) {
      errs.username = Strings.register.step1.usernameMinLength;
    } else if (usernameStatus === "taken") {
      errs.username = Strings.register.step1.usernameTaken;
    }
    if (data.password.length < 6) {
      errs.password = Strings.register.step1.passwordMinLength;
    }
    if (data.password !== data.confirmPassword) {
      errs.confirmPassword = Strings.register.step1.passwordMismatch;
    }
    setErrors(errs);
    const firstErr = Object.values(errs)[0];
    if (firstErr) readError(firstErr);
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => {
    if (validate() && usernameStatus !== "checking") {
      router.push("/register/step2");
    }
  };

  // Username status icon
  const usernameRight = (() => {
    if (usernameStatus === "checking")
      return <ActivityIndicator size="small" color={Colors.primary} />;
    if (usernameStatus === "available")
      return <Text style={{ fontSize: 20, color: Colors.success }}>✓</Text>;
    if (usernameStatus === "taken")
      return <Text style={{ fontSize: 20, color: Colors.error }}>✗</Text>;
    return undefined;
  })();

  return (
    <SafeAreaView style={styles.safe}>
      <ProgressBar current={1} total={visibleSteps.length} />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>{t(Strings.register.step1.title)}</Text>

          <AppTextInput
            label={Strings.register.step1.username}
            value={data.username}
            onChangeText={handleUsernameChange}
            autoCapitalize="none"
            autoCorrect={false}
            error={errors.username}
            rightIcon={usernameRight}
          />
          {usernameStatus === "available" && (
            <Text style={styles.availableText}>{t(Strings.register.step1.usernameAvailable)}</Text>
          )}
          {usernameStatus === "taken" && !errors.username && (
            <Text style={styles.takenText}>{t(Strings.register.step1.usernameTaken)}</Text>
          )}

          <AppTextInput
            label={Strings.register.step1.password}
            value={data.password}
            onChangeText={(v) => updateField("password", v)}
            secureTextEntry
            autoCapitalize="none"
            error={errors.password}
          />
          {/* Password strength indicator */}
          {strength && (
            <View style={styles.strengthRow}>
              <View style={styles.strengthTrack}>
                <View
                  style={[
                    styles.strengthFill,
                    {
                      width: strength === "weak" ? "33%" : strength === "medium" ? "66%" : "100%",
                      backgroundColor: strengthColors[strength],
                    },
                  ]}
                />
              </View>
              <Text style={[styles.strengthText, { color: strengthColors[strength] }]}>
                {t(strengthLabels[strength])}
              </Text>
            </View>
          )}

          <AppTextInput
            label={Strings.register.step1.confirmPassword}
            value={data.confirmPassword}
            onChangeText={(v) => updateField("confirmPassword", v)}
            secureTextEntry
            autoCapitalize="none"
            error={errors.confirmPassword}
          />

          <View style={styles.buttonRow}>
            <AppButton style={{ flex: 1 }} label={Strings.common.next} onPress={handleNext} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  flex: { flex: 1 },
  scroll: { padding: 24, paddingBottom: 40 },
  title: { fontSize: 24, fontWeight: "700", color: Colors.textPrimary, marginBottom: 24 },
  availableText: { fontSize: 13, color: Colors.success, marginTop: -12, marginBottom: 8, marginLeft: 4 },
  takenText: { fontSize: 13, color: Colors.error, marginTop: -12, marginBottom: 8, marginLeft: 4 },
  strengthRow: { flexDirection: "row", alignItems: "center", marginTop: -8, marginBottom: 12, gap: 10 },
  strengthTrack: { flex: 1, height: 4, backgroundColor: Colors.border, borderRadius: 2, overflow: "hidden" },
  strengthFill: { height: "100%", borderRadius: 2 },
  strengthText: { fontSize: 12, fontWeight: "600" },
  buttonRow: { marginTop: 16 },
});
