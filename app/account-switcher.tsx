/**
 * Account Switcher
 *
 * Shows all stored accounts with profile photo/initials, username, full name.
 * Tap to switch. Long press to remove. Add another account button.
 */

import { useState } from "react";
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../constants/Colors";
import { Strings } from "../constants/Strings";
import { useAuth } from "../hooks/useAuth";
import { useLanguage } from "../hooks/useLanguage";
import { useVoice } from "../hooks/useVoice";
import type { StoredAccount } from "../lib/auth/sessionManager";

export default function AccountSwitcherScreen() {
  const router = useRouter();
  const { storedAccounts, switchToAccount, removeAccount } = useAuth();
  const { t, lang, toggleLanguage } = useLanguage();
  useVoice({ screenTitle: Strings.accountSwitcher.title, autoRead: true });
  const [switching, setSwitching] = useState<string | null>(null);

  const handleSwitch = async (account: StoredAccount) => {
    setSwitching(account.userId);
    const success = await switchToAccount(account.userId);
    setSwitching(null);
    if (success) {
      router.replace("/(tabs)/home");
    }
  };

  const handleLongPress = (account: StoredAccount) => {
    const msg = t(Strings.accountSwitcher.removeConfirm, {
      name: account.fullName,
    });
    Alert.alert(t(Strings.accountSwitcher.removeAccount), msg, [
      { text: t(Strings.common.cancel), style: "cancel" },
      {
        text: t(Strings.common.remove),
        style: "destructive",
        onPress: async () => {
          await removeAccount(account.userId);
          if (storedAccounts.length <= 1) {
            router.replace("/login");
          }
        },
      },
    ]);
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((w) => w[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const renderAccount = ({ item }: { item: StoredAccount }) => {
    const isLoading = switching === item.userId;
    return (
      <TouchableOpacity
        style={[styles.accountCard, isLoading && styles.accountLoading]}
        onPress={() => handleSwitch(item)}
        onLongPress={() => handleLongPress(item)}
        activeOpacity={0.7}
        delayLongPress={500}
      >
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {getInitials(item.fullName || item.username)}
          </Text>
        </View>
        <View style={styles.accountInfo}>
          <Text style={styles.fullName}>{item.fullName}</Text>
          <Text style={styles.username}>@{item.username}</Text>
        </View>
        <Text style={styles.arrow}>›</Text>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Language Toggle */}
      <TouchableOpacity style={styles.langToggle} onPress={toggleLanguage}>
        <Text style={styles.langText}>
          {lang === "ta" ? "English" : "தமிழ்"}
        </Text>
      </TouchableOpacity>

      <View style={styles.header}>
        <Text style={styles.appName}>{Strings.appName.ta}</Text>
        <Text style={styles.title}>{t(Strings.accountSwitcher.title)}</Text>
        <Text style={styles.hint}>{t(Strings.accountSwitcher.longPressHint)}</Text>
      </View>

      <FlatList
        data={storedAccounts}
        keyExtractor={(item) => item.userId}
        renderItem={renderAccount}
        contentContainerStyle={styles.list}
      />

      {/* Add new member button */}
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => router.push("/register/step1")}
        activeOpacity={0.7}
      >
        <View style={styles.addIcon}>
          <Text style={styles.addIconText}>+</Text>
        </View>
        <View>
          <Text style={styles.addText}>
            {lang === "ta" ? "புதிய உறுப்பினர் சேர்" : "Add New Member"}
          </Text>
          <Text style={styles.addHint}>
            {lang === "ta" ? "புதிய பதிவு உருவாக்கம்" : "Create a fresh account"}
          </Text>
        </View>
      </TouchableOpacity>

      {/* Login to existing account */}
      <TouchableOpacity
        style={styles.loginLink}
        onPress={() => router.push("/login")}
        activeOpacity={0.7}
      >
        <Text style={styles.loginLinkText}>
          {lang === "ta" ? "ஏற்கனவே கணக்கு உள்ளதா? உள்நுழை" : "Already have an account? Login"}
        </Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  langToggle: {
    position: "absolute",
    top: 12,
    right: 20,
    zIndex: 10,
    backgroundColor: Colors.surface,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  langText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.primary,
  },
  header: {
    alignItems: "center",
    paddingTop: 24,
    paddingBottom: 16,
    paddingHorizontal: 24,
  },
  appName: {
    fontSize: 24,
    fontWeight: "800",
    color: Colors.primary,
    marginBottom: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  hint: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  list: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  accountCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  accountLoading: {
    opacity: 0.6,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.textInverse,
  },
  accountInfo: {
    flex: 1,
    marginLeft: 14,
  },
  fullName: {
    fontSize: 17,
    fontWeight: "600",
    color: Colors.textPrimary,
  },
  username: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  arrow: {
    fontSize: 24,
    color: Colors.textSecondary,
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    margin: 20,
    borderWidth: 2,
    borderColor: Colors.primary,
    borderStyle: "dashed",
  },
  addIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#E8F5E9",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  addIconText: {
    fontSize: 22,
    fontWeight: "700",
    color: Colors.primary,
  },
  addText: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.primary,
  },
  addHint: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  loginLink: {
    alignItems: "center",
    paddingVertical: 14,
    marginHorizontal: 20,
    marginBottom: 20,
  },
  loginLinkText: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: "600",
    textDecorationLine: "underline",
  },
});
