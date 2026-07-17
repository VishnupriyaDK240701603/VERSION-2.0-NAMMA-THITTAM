/**
 * Login Page
 *
 * Clean minimal UI with username + password login.
 * Voice readout on all labels. Error messages in Tamil + English.
 */

import { useState, useCallback } from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  KeyboardAvoidingView, Platform, Alert, ActivityIndicator, Modal,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../constants/Colors";
import { Strings } from "../constants/Strings";
import { AppTextInput } from "../components/ui/AppTextInput";
import { AppButton } from "../components/ui/AppButton";
import { useAuth } from "../hooks/useAuth";
import { useLanguage } from "../hooks/useLanguage";
import { useVoice } from "../hooks/useVoice";
import type { StoredAccount } from "../lib/auth/sessionManager";

export default function LoginScreen() {
  const router = useRouter();
  const {
    currentUser,
    login,
    removeAccount,
    storedAccounts,
    switchToAccount,
  } = useAuth();
  const { t, lang, toggleLanguage } = useLanguage();
  const { readError } = useVoice({ screenTitle: Strings.login.title, autoRead: true });

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<{ en: string; ta: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [quickLoginId, setQuickLoginId] = useState<string | null>(null);
  const [isAccountsSheetVisible, setIsAccountsSheetVisible] = useState(false);

  const handleLogin = useCallback(async () => {
    setError(null);

    if (!username.trim()) {
      const err = Strings.login.usernameRequired;
      setError(err);
      readError(err);
      return;
    }
    if (!password) {
      const err = Strings.login.passwordRequired;
      setError(err);
      readError(err);
      return;
    }

    setLoading(true);
    try {
      const result = await login(username, password);
      if (result.success) {
        router.replace("/(tabs)/home");
      } else {
        const err =
          result.error === "network_error"
            ? Strings.common.networkError
            : Strings.login.invalidCredentials;
        setError(err);
        readError(err);
      }
    } finally {
      setLoading(false);
    }
  }, [username, password, login, router, readError]);

  const getInitials = (name: string) =>
    name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

  const handleQuickLogin = useCallback(
    async (account: StoredAccount) => {
      setError(null);
      setQuickLoginId(account.userId);
      const success = await switchToAccount(account.userId);
      setQuickLoginId(null);
      setIsAccountsSheetVisible(false);

      if (success) {
        router.replace("/(tabs)/home");
      } else {
        const err = Strings.login.invalidCredentials;
        setError(err);
        readError(err);
      }
    },
    [readError, router, switchToAccount]
  );

  const handleRemoveAccount = useCallback(
    (account: StoredAccount) => {
      Alert.alert(
        lang === "ta" ? "கணக்கை அகற்று" : "Remove Account",
        lang === "ta"
          ? "இந்த சாதனத்தில் இருந்து இந்த கணக்கை அகற்ற வேண்டுமா?"
          : "Remove this account from this device?",
        [
          { text: t(Strings.common.cancel), style: "cancel" },
          {
            text: t(Strings.common.remove),
            style: "destructive",
            onPress: async () => {
              await removeAccount(account.userId);
            },
          },
        ]
      );
    },
    [lang, removeAccount, t]
  );

  const renderStoredAccount = (account: StoredAccount) => {
    const name = account.fullName || account.username;
    const isQuickLoggingIn = quickLoginId === account.userId;
    const isActive = currentUser?.id === account.userId;

    return (
      <View key={account.userId} style={styles.accountCard}>
        <TouchableOpacity
          style={styles.accountMain}
          onPress={() => handleQuickLogin(account)}
          disabled={!!quickLoginId}
          activeOpacity={0.75}
        >
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{getInitials(name)}</Text>
          </View>
          <View style={styles.accountInfo}>
            <View style={styles.accountNameRow}>
              <Text style={styles.accountName} numberOfLines={1}>
                {name}
              </Text>
              {isActive && (
                <View style={styles.activePill}>
                  <Text style={styles.activePillText}>
                    {lang === "ta" ? "செயலில்" : "Active"}
                  </Text>
                </View>
              )}
            </View>
            <Text style={styles.accountUsername} numberOfLines={1}>
              @{account.username}
            </Text>
          </View>
          {isQuickLoggingIn ? (
            <ActivityIndicator size="small" color={Colors.primary} />
          ) : (
            <Text style={styles.accountArrow}>{">"}</Text>
          )}
        </TouchableOpacity>

        <View style={styles.accountActions}>
          <TouchableOpacity
            style={styles.accountActionBtn}
            onPress={() => handleRemoveAccount(account)}
          >
            <Text style={styles.removeAccountText}>
              {lang === "ta" ? "Remove" : "Remove"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Top Header Bar */}
          <View style={styles.topBar}>
            <TouchableOpacity style={styles.langToggle} onPress={toggleLanguage}>
              <Text style={styles.langText}>
                {lang === "ta" ? "English" : "தமிழ்"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.accountsIconBtn} 
              onPress={() => setIsAccountsSheetVisible(true)}
              accessibilityLabel="Saved Accounts"
            >
              <Text style={styles.accountsIcon}>👤</Text>
            </TouchableOpacity>
          </View>

          {/* Header */}
          <View style={styles.header}>
            <View style={styles.logoCircle}>
              <Text style={styles.logoIcon}>🏛️</Text>
            </View>
            <Text style={styles.appNameTa}>{Strings.appName.ta}</Text>
            <Text style={styles.appNameEn}>{Strings.appName.en}</Text>
            <Text style={styles.title}>{t(Strings.login.title)}</Text>
            <Text style={styles.subtitle}>{t(Strings.login.subtitle)}</Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            <AppTextInput
              label={Strings.login.username}
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <AppTextInput
              label={Strings.login.password}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
            />

            {error && (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{t(error)}</Text>
              </View>
            )}

            <AppButton
              label={loading ? Strings.login.loggingIn : Strings.login.loginBtn}
              onPress={handleLogin}
              loading={loading}
              disabled={loading}
            />

            <AppButton
              label={Strings.login.createAccount}
              onPress={() => router.push("/register/step1")}
              variant="outline"
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Accounts Bottom Sheet Modal */}
      <Modal 
        visible={isAccountsSheetVisible} 
        transparent 
        animationType="slide" 
        onRequestClose={() => setIsAccountsSheetVisible(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay} 
          activeOpacity={1} 
          onPress={() => setIsAccountsSheetVisible(false)}
        >
          <View style={styles.modalContent} onStartShouldSetResponder={() => true}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {lang === "ta" ? "சேமித்த கணக்குகள்" : "Saved Accounts"}
              </Text>
              <TouchableOpacity onPress={() => setIsAccountsSheetVisible(false)} style={styles.modalCloseBtn}>
                <Text style={styles.modalCloseIcon}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
              {storedAccounts.length > 0 ? (
                storedAccounts.map(renderStoredAccount)
              ) : (
                <View style={styles.emptyAccountsState}>
                  <Text style={styles.emptyAccountsText}>
                    {lang === "ta" ? "சேமித்த கணக்குகள் இல்லை" : "No saved accounts"}
                  </Text>
                </View>
              )}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  flex: { flex: 1 },
  scroll: {
    flexGrow: 1,
    padding: 24,
    justifyContent: "center",
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: 12,
    marginBottom: 20,
  },
  langToggle: {
    backgroundColor: Colors.surface,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  accountsIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primaryBg,
    alignItems: "center",
    justifyContent: "center",
  },
  accountsIcon: {
    fontSize: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: Colors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    maxHeight: "80%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  modalCloseBtn: {
    padding: 4,
  },
  modalCloseIcon: {
    fontSize: 20,
    color: Colors.textSecondary,
    fontWeight: "700",
  },
  modalScroll: {
    flexGrow: 0,
  },
  emptyAccountsState: {
    padding: 40,
    alignItems: "center",
  },
  emptyAccountsText: {
    fontSize: 15,
    color: Colors.textSecondary,
    fontWeight: "500",
  },
  langText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.primary,
  },
  header: {
    alignItems: "center",
    marginBottom: 32,
    marginTop: 40,
  },
  logoCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#E8F5E9",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  logoIcon: {
    fontSize: 36,
  },
  appNameTa: {
    fontSize: 28,
    fontWeight: "800",
    color: Colors.primary,
  },
  appNameEn: {
    fontSize: 16,
    color: Colors.primaryLight,
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  form: {
    width: "100%",
  },
  savedAccountsSection: {
    width: "100%",
    marginBottom: 20,
  },
  savedHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  savedTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  savedHint: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  plusButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  plusText: {
    fontSize: 26,
    lineHeight: 28,
    fontWeight: "700",
    color: Colors.textInverse,
  },
  accountCard: {
    backgroundColor: Colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 10,
    overflow: "hidden",
    elevation: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
  },
  accountMain: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    minHeight: 72,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.textInverse,
  },
  accountInfo: {
    flex: 1,
    marginLeft: 12,
    minWidth: 0,
  },
  accountNameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  accountName: {
    flex: 1,
    fontSize: 15,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  accountUsername: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 3,
  },
  activePill: {
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    backgroundColor: Colors.primaryBg,
  },
  activePillText: {
    fontSize: 11,
    fontWeight: "700",
    color: Colors.primary,
  },
  accountArrow: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.textSecondary,
    marginLeft: 8,
  },
  accountActions: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
  accountActionBtn: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 10,
    minHeight: 40,
  },
  removeAccountText: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.error,
  },
  formTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginBottom: 12,
  },
  errorBox: {
    backgroundColor: "#FFEBEE",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: Colors.error,
  },
  errorText: {
    fontSize: 14,
    color: Colors.error,
    fontWeight: "500",
  },
});
