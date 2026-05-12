/**
 * Notification Handler
 *
 * Handles incoming push notifications:
 *   - Foreground: shows in-app banner + voice readout
 *   - Background/Closed: navigates to relevant screen on tap
 *   - Marks notifications as read on interaction
 *
 * NOTE: Push notifications only work on physical devices.
 */

import * as Notifications from "expo-notifications";
import { router } from "expo-router";
import { appDb } from "../supabase/appDb";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type NotificationNavType =
  | "new_scheme"
  | "eligibility_change"
  | "deadline_alert"
  | "status_update";

export interface NotificationData {
  type: NotificationNavType;
  scheme_id?: string;
  notification_id?: string;
}

// ---------------------------------------------------------------------------
// Notification received while app is in foreground
// ---------------------------------------------------------------------------

/**
 * Called when a notification arrives while the app is open.
 * Returns the notification data for the in-app banner to consume.
 */
export function handleNotificationReceived(
  notification: Notifications.Notification
): NotificationData | null {
  const data = notification.request.content.data as unknown as NotificationData | undefined;

  if (!data || !data.type) {
    console.log("[notif] Received notification without valid data");
    return null;
  }

  console.log(`[notif] Foreground notification: ${data.type}`);
  return data;
}

// ---------------------------------------------------------------------------
// Notification tapped (app in background or closed)
// ---------------------------------------------------------------------------

/**
 * Called when the user taps a notification (from background/closed state).
 * Navigates to the appropriate screen and marks as read.
 */
export async function handleNotificationResponse(
  response: Notifications.NotificationResponse
): Promise<void> {
  const data = response.notification.request.content.data as unknown as
    | NotificationData
    | undefined;

  if (!data || !data.type) {
    console.log("[notif] Tapped notification without valid data");
    return;
  }

  console.log(`[notif] Notification tapped: ${data.type}`);

  // Mark as read in DB if we have a notification_id
  if (data.notification_id) {
    try {
      await appDb
        .from("notifications")
        .update({ is_read: true })
        .eq("id", data.notification_id);
    } catch (err) {
      console.error("[notif] Failed to mark as read:", err);
    }
  }

  // Navigate to the correct screen
  navigateForNotificationType(data);
}

// ---------------------------------------------------------------------------
// Navigation helper
// ---------------------------------------------------------------------------

/**
 * Navigate to the appropriate screen based on notification type.
 */
export function navigateForNotificationType(data: NotificationData): void {
  switch (data.type) {
    case "new_scheme":
    case "eligibility_change":
    case "deadline_alert":
      if (data.scheme_id) {
        router.push(`/scheme/${data.scheme_id}`);
      } else {
        router.push("/(tabs)/notifications");
      }
      break;

    case "status_update":
      router.push("/(tabs)/applications");
      break;

    default:
      router.push("/(tabs)/notifications");
      break;
  }
}

// ---------------------------------------------------------------------------
// Unread count helpers
// ---------------------------------------------------------------------------

/**
 * Fetch unread notification count for a user.
 */
export async function getUnreadCount(userId: string): Promise<number> {
  try {
    const { count } = await appDb
      .from("notifications")
      .select("*", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("is_read", false);
    return count ?? 0;
  } catch {
    return 0;
  }
}

/**
 * Mark all notifications as read for a user.
 */
export async function markAllAsRead(userId: string): Promise<void> {
  await appDb
    .from("notifications")
    .update({ is_read: true })
    .eq("user_id", userId)
    .eq("is_read", false);
}

/**
 * Delete a single notification.
 */
export async function deleteNotification(notificationId: string): Promise<void> {
  await appDb.from("notifications").delete().eq("id", notificationId);
}
