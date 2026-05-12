/**
 * Push Notification Setup
 *
 * Registers device for Expo push notifications.
 * Stores push token in users table.
 * Physical devices only — simulators not supported.
 */

import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import { Platform } from "react-native";
import { appDb } from "../supabase/appDb";

/** Configure notification channel (Android) */
export async function setupNotificationChannel(): Promise<void> {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("namma-thittam", {
      name: "Namma Thittam",
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#1B5E20",
      sound: "default",
    });
  }
}

/** Configure how notifications are shown when app is in foreground */
export function setupForegroundHandler(): void {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

/**
 * Register for push notifications and store token.
 * Returns the Expo push token or null if not available.
 */
export async function registerForPushNotifications(
  userId: string
): Promise<string | null> {
  // Must be physical device
  if (!Device.isDevice) {
    console.log("[push] Not a physical device — skipping registration");
    return null;
  }

  // Check existing permissions
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  // Request if not granted
  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    console.log("[push] Permission not granted");
    return null;
  }

  // Get token
  try {
    const tokenData = await Notifications.getExpoPushTokenAsync({
      projectId: undefined, // Uses app.json expo.extra.eas.projectId
    });
    const token = tokenData.data;

    // Store in DB
    const { error } = await appDb
      .from("users")
      .update({ expo_push_token: token })
      .eq("id", userId);

    if (error) {
      console.error("[push] Failed to store token:", error.message);
    } else {
      console.log("[push] Token registered:", token.substring(0, 20) + "...");
    }

    // Setup Android channel
    await setupNotificationChannel();

    return token;
  } catch (err) {
    console.error("[push] Token registration failed:", err);
    return null;
  }
}

/** Check if push notifications are enabled */
export async function isPushEnabled(): Promise<boolean> {
  if (!Device.isDevice) return false;
  const { status } = await Notifications.getPermissionsAsync();
  return status === "granted";
}

/** Update badge count on app icon */
export async function updateBadgeCount(count: number): Promise<void> {
  try {
    await Notifications.setBadgeCountAsync(count);
  } catch {
    // Badge not supported on all devices
  }
}
