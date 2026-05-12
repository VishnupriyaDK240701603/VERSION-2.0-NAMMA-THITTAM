/**
 * Notifications barrel export
 */

export {
  registerForPushNotifications,
  setupNotificationChannel,
  setupForegroundHandler,
  isPushEnabled,
  updateBadgeCount,
} from "./pushSetup";

export {
  handleNotificationReceived,
  handleNotificationResponse,
  navigateForNotificationType,
  getUnreadCount,
  markAllAsRead,
  deleteNotification,
} from "./notificationHandler";

export type { NotificationData, NotificationNavType } from "./notificationHandler";

export {
  sendPushNotification,
  sendBatchPushNotifications,
} from "./sendPush";

export type { PushBatchItem } from "./sendPush";

export {
  notifyNewScheme,
  notifyEligibilityChange,
  notifyDeadlineAlert,
  notifyStatusReminder,
  getNotificationPreferences,
  updateNotificationPreferences,
  DEFAULT_PREFERENCES,
} from "./notificationService";

export type { NotificationPreferences } from "./notificationService";
