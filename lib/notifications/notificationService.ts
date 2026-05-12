/**
 * Notification Service
 *
 * Higher-level service that creates in-app notifications and sends
 * push notifications for all four notification types:
 *   1. NEW SCHEME — new eligible scheme after sync
 *   2. ELIGIBILITY CHANGE — profile update unlocks new schemes
 *   3. DEADLINE ALERT — scheme deadline approaching
 *   4. STATUS UPDATE — reminder to update application status
 *
 * Checks user notification preferences before sending.
 * Prevents duplicate notifications via unique constraint checks.
 */

import { appDb } from "../supabase/appDb";
import { sendPushNotification } from "./sendPush";
import type { NotificationType } from "../../types/database";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface NotificationPreferences {
  new_scheme: boolean;
  eligibility_change: boolean;
  deadline_alert: boolean;
  status_update: boolean;
}

export const DEFAULT_PREFERENCES: NotificationPreferences = {
  new_scheme: true,
  eligibility_change: true,
  deadline_alert: true,
  status_update: true,
};

interface UserForNotification {
  id: string;
  expo_push_token: string | null;
  notification_preferences: NotificationPreferences | null;
}

// ---------------------------------------------------------------------------
// Preference check
// ---------------------------------------------------------------------------

/**
 * Check if a user has a specific notification type enabled.
 */
function isNotificationEnabled(
  prefs: NotificationPreferences | null,
  type: NotificationType
): boolean {
  if (!prefs) return true; // Default: all enabled
  return prefs[type] ?? true;
}

/**
 * Get notification preferences for the current user.
 */
export async function getNotificationPreferences(
  userId: string
): Promise<NotificationPreferences> {
  try {
    const { data } = await appDb
      .from("users")
      .select("notification_preferences")
      .eq("id", userId)
      .single();

    return (data?.notification_preferences as NotificationPreferences) ?? DEFAULT_PREFERENCES;
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

/**
 * Update notification preferences for the current user.
 */
export async function updateNotificationPreferences(
  userId: string,
  prefs: NotificationPreferences
): Promise<boolean> {
  const { error } = await appDb
    .from("users")
    .update({ notification_preferences: prefs })
    .eq("id", userId);

  if (error) {
    console.error("[notif-service] Failed to update preferences:", error.message);
    return false;
  }
  return true;
}

// ---------------------------------------------------------------------------
// Duplicate check
// ---------------------------------------------------------------------------

/**
 * Check if a notification already exists for this user + scheme + type
 * within the last 24 hours (prevents duplicates).
 */
async function isDuplicate(
  userId: string,
  schemeId: string,
  type: NotificationType
): Promise<boolean> {
  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { count } = await appDb
    .from("notifications")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("scheme_id", schemeId)
    .eq("type", type)
    .gte("created_at", oneDayAgo);

  return (count ?? 0) > 0;
}

// ---------------------------------------------------------------------------
// 4A — New Scheme Notification
// ---------------------------------------------------------------------------

/**
 * Create notification and send push for a newly available scheme.
 * Called from the eligibility service or nightly sync.
 */
export async function notifyNewScheme(
  userId: string,
  schemeId: string,
  schemeNameEn: string,
  schemeNameTa: string
): Promise<boolean> {
  // Check duplicates
  if (await isDuplicate(userId, schemeId, "new_scheme")) {
    return false;
  }

  // Get user token + preferences
  const user = await getUserForNotification(userId);
  if (!user || !isNotificationEnabled(user.notification_preferences, "new_scheme")) {
    return false;
  }

  // Insert notification
  const { error } = await appDb.from("notifications").insert({
    user_id: userId,
    scheme_id: schemeId,
    type: "new_scheme" as NotificationType,
    title_en: "New Scheme Available! 🎉",
    title_ta: "புதிய திட்டம் வந்தது! 🎉",
    message_en: `${schemeNameEn} is now available. Check if you qualify.`,
    message_ta: `${schemeNameTa} இப்போது கிடைக்கிறது. தகுதி சரிபாருங்கள்.`,
    is_read: false,
  });

  if (error) {
    console.error("[notif-service] New scheme insert failed:", error.message);
    return false;
  }

  // Send push notification
  if (user.expo_push_token) {
    await sendPushNotification(
      user.expo_push_token,
      "புதிய திட்டம்! 🎉",
      `${schemeNameTa} திட்டம் வந்தது`,
      { type: "new_scheme", scheme_id: schemeId }
    );
  }

  return true;
}

// ---------------------------------------------------------------------------
// 4B — Eligibility Change Notification
// ---------------------------------------------------------------------------

/**
 * Create notification and send push when user becomes eligible
 * for a scheme after profile update.
 */
export async function notifyEligibilityChange(
  userId: string,
  schemeId: string,
  schemeNameEn: string,
  schemeNameTa: string
): Promise<boolean> {
  // Check duplicates
  if (await isDuplicate(userId, schemeId, "eligibility_change")) {
    return false;
  }

  // Get user token + preferences
  const user = await getUserForNotification(userId);
  if (!user || !isNotificationEnabled(user.notification_preferences, "eligibility_change")) {
    return false;
  }

  // Insert notification
  const { error } = await appDb.from("notifications").insert({
    user_id: userId,
    scheme_id: schemeId,
    type: "eligibility_change" as NotificationType,
    title_en: "You Are Now Eligible! ✅",
    title_ta: "நீங்கள் தகுதியானவர்! ✅",
    message_en: `You are now eligible for ${schemeNameEn}`,
    message_ta: `${schemeNameTa} திட்டத்திற்கு நீங்கள் தகுதியானவர்`,
    is_read: false,
  });

  if (error) {
    console.error("[notif-service] Eligibility change insert failed:", error.message);
    return false;
  }

  // Send push notification
  if (user.expo_push_token) {
    await sendPushNotification(
      user.expo_push_token,
      "நீங்கள் தகுதியானவர்! ✅",
      `${schemeNameTa} திட்டத்திற்கு தகுதி பெற்றீர்கள்`,
      { type: "eligibility_change", scheme_id: schemeId }
    );
  }

  return true;
}

// ---------------------------------------------------------------------------
// 4C — Deadline Alert Notification
// ---------------------------------------------------------------------------

/**
 * Create notification and send push for approaching scheme deadline.
 * @param daysLeft - 7, 3, or 1 days until deadline
 */
export async function notifyDeadlineAlert(
  userId: string,
  schemeId: string,
  schemeNameEn: string,
  schemeNameTa: string,
  deadline: string,
  daysLeft: 7 | 3 | 1
): Promise<boolean> {
  const dedupType = `deadline_alert_${daysLeft}d`;

  // Check for duplicate with same days-left bucket
  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { count } = await appDb
    .from("notifications")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("scheme_id", schemeId)
    .eq("type", "deadline_alert")
    .gte("created_at", oneDayAgo);

  if ((count ?? 0) > 0) return false;

  // Get user token + preferences
  const user = await getUserForNotification(userId);
  if (!user || !isNotificationEnabled(user.notification_preferences, "deadline_alert")) {
    return false;
  }

  // Build title/message based on urgency
  const titles = {
    7: {
      title_en: "Scheme Deadline in 7 Days",
      title_ta: "7 நாட்களில் கடைசி தேதி",
    },
    3: {
      title_en: "Scheme Deadline in 3 Days ⚠️",
      title_ta: "3 நாட்களில் கடைசி தேதி ⚠️",
    },
    1: {
      title_en: "Tomorrow is the Last Date! 🚨",
      title_ta: "நாளே கடைசி தேதி! 🚨",
    },
  };

  const { title_en, title_ta } = titles[daysLeft];

  // Insert notification
  const { error } = await appDb.from("notifications").insert({
    user_id: userId,
    scheme_id: schemeId,
    type: "deadline_alert" as NotificationType,
    title_en,
    title_ta,
    message_en: `${schemeNameEn} — last date to apply is ${deadline}`,
    message_ta: `${schemeNameTa} — விண்ணப்பிக்க கடைசி தேதி ${deadline}`,
    is_read: false,
  });

  if (error) {
    console.error("[notif-service] Deadline alert insert failed:", error.message);
    return false;
  }

  // Send push notification with increasing urgency
  if (user.expo_push_token) {
    await sendPushNotification(
      user.expo_push_token,
      title_ta,
      `${schemeNameTa} — கடைசி தேதி ${deadline}`,
      { type: "deadline_alert", scheme_id: schemeId }
    );
  }

  return true;
}

// ---------------------------------------------------------------------------
// 4D — Status Update Reminder
// ---------------------------------------------------------------------------

/**
 * Create notification and send push to remind user to update
 * their application status.
 */
export async function notifyStatusReminder(
  userId: string,
  schemeId: string,
  schemeNameEn: string,
  schemeNameTa: string
): Promise<boolean> {
  // Check duplicates (within 7 days for status reminders)
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const { count } = await appDb
    .from("notifications")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("scheme_id", schemeId)
    .eq("type", "status_update")
    .gte("created_at", sevenDaysAgo);

  if ((count ?? 0) > 0) return false;

  // Get user token + preferences
  const user = await getUserForNotification(userId);
  if (!user || !isNotificationEnabled(user.notification_preferences, "status_update")) {
    return false;
  }

  // Insert notification
  const { error } = await appDb.from("notifications").insert({
    user_id: userId,
    scheme_id: schemeId,
    type: "status_update" as NotificationType,
    title_en: "Application Status Update 📋",
    title_ta: "விண்ணப்ப நிலை புதுப்பிப்பு 📋",
    message_en: `Have you heard back about ${schemeNameEn}? Update your status.`,
    message_ta: `${schemeNameTa} விண்ணப்பத்தின் நிலை என்ன? புதுப்பிக்கவும்.`,
    is_read: false,
  });

  if (error) {
    console.error("[notif-service] Status reminder insert failed:", error.message);
    return false;
  }

  // Send push notification
  if (user.expo_push_token) {
    await sendPushNotification(
      user.expo_push_token,
      "விண்ணப்ப நிலை? 📋",
      `${schemeNameTa} நிலையை புதுப்பிக்கவும்`,
      { type: "status_update", scheme_id: schemeId }
    );
  }

  return true;
}

// ---------------------------------------------------------------------------
// Helper: Get user token + preferences
// ---------------------------------------------------------------------------

async function getUserForNotification(
  userId: string
): Promise<UserForNotification | null> {
  try {
    const { data, error } = await appDb
      .from("users")
      .select("id, expo_push_token, notification_preferences")
      .eq("id", userId)
      .single();

    if (error || !data) return null;
    return data as UserForNotification;
  } catch {
    return null;
  }
}
