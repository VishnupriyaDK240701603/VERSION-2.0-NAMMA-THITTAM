/**
 * Send Push Notifications via Expo Push API
 *
 * Expo Push API is free and unlimited.
 * Supports batch sending up to 100 notifications per request.
 *
 * NOTE: Push notifications only work on physical devices.
 */

const EXPO_PUSH_URL = "https://exp.host/--/api/v2/push/send";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface PushNotificationPayload {
  to: string;
  title: string;
  body: string;
  data: Record<string, unknown>;
  sound?: "default" | null;
  priority?: "default" | "normal" | "high";
  channelId?: string;
}

export interface PushBatchItem {
  token: string;
  title: string;
  body: string;
  data: Record<string, unknown>;
}

interface ExpoPushTicket {
  status: "ok" | "error";
  id?: string;
  message?: string;
  details?: { error?: string };
}

// ---------------------------------------------------------------------------
// Single push notification
// ---------------------------------------------------------------------------

/**
 * Send a single push notification via Expo Push API.
 */
export async function sendPushNotification(
  expoPushToken: string,
  title: string,
  body: string,
  data: Record<string, unknown>
): Promise<boolean> {
  if (!expoPushToken || !expoPushToken.startsWith("ExponentPushToken[")) {
    console.log("[push] Invalid token, skipping:", expoPushToken?.substring(0, 20));
    return false;
  }

  try {
    const payload: PushNotificationPayload = {
      to: expoPushToken,
      title,
      body,
      data,
      sound: "default",
      priority: "high",
      channelId: "namma-thittam",
    };

    const response = await fetch(EXPO_PUSH_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      console.error(`[push] HTTP error: ${response.status}`);
      return false;
    }

    const result = await response.json();
    const ticket = result?.data as ExpoPushTicket | undefined;

    if (ticket?.status === "error") {
      console.error(`[push] Error: ${ticket.message}`);
      return false;
    }

    return true;
  } catch (err) {
    console.error("[push] Send failed:", err);
    return false;
  }
}

// ---------------------------------------------------------------------------
// Batch push notifications (up to 100 per request)
// ---------------------------------------------------------------------------

/**
 * Send push notifications in batches of 100 (Expo API limit).
 * Returns count of successfully queued notifications.
 */
export async function sendBatchPushNotifications(
  notifications: PushBatchItem[]
): Promise<{ sent: number; failed: number; failedTokens: string[] }> {
  const CHUNK_SIZE = 100;
  let sent = 0;
  let failed = 0;
  const failedTokens: string[] = [];

  // Filter out invalid tokens
  const valid = notifications.filter(
    (n) => n.token && n.token.startsWith("ExponentPushToken[")
  );

  if (valid.length === 0) {
    return { sent: 0, failed: notifications.length, failedTokens: [] };
  }

  // Process in chunks of 100
  for (let i = 0; i < valid.length; i += CHUNK_SIZE) {
    const chunk = valid.slice(i, i + CHUNK_SIZE);

    const payloads: PushNotificationPayload[] = chunk.map((n) => ({
      to: n.token,
      title: n.title,
      body: n.body,
      data: n.data,
      sound: "default",
      priority: "high",
      channelId: "namma-thittam",
    }));

    try {
      const response = await fetch(EXPO_PUSH_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payloads),
      });

      if (!response.ok) {
        console.error(`[push-batch] HTTP error: ${response.status}`);
        failed += chunk.length;
        continue;
      }

      const result = await response.json();
      const tickets = (result?.data as ExpoPushTicket[]) ?? [];

      for (let j = 0; j < tickets.length; j++) {
        if (tickets[j].status === "ok") {
          sent++;
        } else {
          failed++;
          failedTokens.push(chunk[j].token);
          console.error(
            `[push-batch] Failed token ${chunk[j].token.substring(0, 20)}...: ${tickets[j].message}`
          );
        }
      }
    } catch (err) {
      console.error("[push-batch] Chunk send failed:", err);
      failed += chunk.length;
    }
  }

  console.log(`[push-batch] Results: ${sent} sent, ${failed} failed`);
  return { sent, failed, failedTokens };
}
