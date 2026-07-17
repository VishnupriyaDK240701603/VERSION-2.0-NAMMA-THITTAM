/**
 * Root Layout — Expo Router
 *
 * Wraps all screens with AuthProvider and LanguageProvider.
 * Defines the navigation stack with tabs and modal screens.
 */

import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { LanguageProvider } from "../hooks/useLanguage";
import { AuthProvider } from "../hooks/useAuth";

export default function RootLayout() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerShown: false,
            animation: "slide_from_right",
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen name="login" />
          <Stack.Screen name="account-switcher" />
          <Stack.Screen name="register" />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="category/[id]" />
          <Stack.Screen name="scheme/[id]" />
          <Stack.Screen name="saved" />
          <Stack.Screen name="application/[id]" />
          <Stack.Screen name="help-centers" />
          <Stack.Screen name="chatbot" />
          <Stack.Screen name="apply/[schemeId]" />
          <Stack.Screen name="edit-profile" />
        </Stack>
      </AuthProvider>
    </LanguageProvider>
  );
}
