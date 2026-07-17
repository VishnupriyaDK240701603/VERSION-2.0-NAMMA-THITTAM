/**
 * Notifications Screen — List all user notifications
 */

import { useEffect, useState, useCallback } from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Colors } from "../../constants/Colors";
import { Strings } from "../../constants/Strings";
import { useLanguage } from "../../hooks/useLanguage";
import { useVoice } from "../../hooks/useVoice";
import { useAuth } from "../../hooks/useAuth";
import { appDb } from "../../lib/supabase/appDb";
import { Skeleton } from "../../components/ui/Skeleton";

interface Notification {
  id: string;
  type: string;
  title_en: string;
  title_ta: string;
  message_en: string;
  message_ta: string;
  is_read: boolean;
  created_at: string;
  scheme_id: string | null;
}

const TYPE_ICONS: Record<string, string> = {
  new_scheme: "🆕",
  eligibility_change: "✅",
  deadline_alert: "⏰",
  status_update: "📋",
};

export default function NotificationsScreen() {
  const router = useRouter();
  const { t, lang } = useLanguage();
  const { speak } = useVoice({ screenTitle: Strings.notifications.title });
  const { currentUser } = useAuth();

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchNotifs = useCallback(async () => {
    if (!currentUser?.id) return;
    try {
      const { data } = await appDb
        .from("notifications")
        .select("*")
        .eq("user_id", currentUser.id)
        .order("created_at", { ascending: false })
        .limit(50);
      setNotifications((data ?? []) as Notification[]);
    } catch (err) {
      console.error("[notifications] Error:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [currentUser?.id]);

  useEffect(() => { fetchNotifs(); }, [fetchNotifs]);

  const markAsRead = async (id: string) => {
    await appDb.from("notifications").update({ is_read: true }).eq("id", id);
    setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, is_read: true } : n));
  };

  const clearAll = async () => {
    if (!currentUser?.id) return;
    await appDb.from("notifications").update({ is_read: true }).eq("user_id", currentUser.id);
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    speak(lang === "ta" ? "அனைத்தும் படிக்கப்பட்டது" : "All marked as read");
  };

  const formatTime = (iso: string) => {
    const d = new Date(iso);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 60) return `${diffMins}m`;
    const diffHrs = Math.floor(diffMins / 60);
    if (diffHrs < 24) return `${diffHrs}h`;
    const diffDays = Math.floor(diffHrs / 24);
    return `${diffDays}d`;
  };

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>{t(Strings.notifications.title)}</Text>
        {unreadCount > 0 && (
          <TouchableOpacity onPress={clearAll}>
            <Text style={styles.clearAll}>{t(Strings.notifications.clearAll)}</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchNotifs(); }} colors={[Colors.primary]} />}
      >
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <View key={i} style={styles.notifCard}>
              <Skeleton width={32} height={32} borderRadius={16} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Skeleton width="80%" height={16} />
                <Skeleton width="100%" height={14} style={{ marginTop: 6 }} />
              </View>
            </View>
          ))
        ) : notifications.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🔔</Text>
            <Text style={styles.emptyText}>{t(Strings.notifications.empty)}</Text>
          </View>
        ) : (
          notifications.map((notif) => {
            const title = lang === "ta" ? notif.title_ta : notif.title_en;
            const message = lang === "ta" ? notif.message_ta : notif.message_en;
            const icon = TYPE_ICONS[notif.type] || "📌";

            return (
              <TouchableOpacity
                key={notif.id}
                style={[styles.notifCard, !notif.is_read && styles.notifUnread]}
                onPress={() => {
                  markAsRead(notif.id);
                  speak(title);
                  if (notif.scheme_id) router.push(`/scheme/${notif.scheme_id}`);
                }}
                activeOpacity={0.7}
              >
                <Text style={styles.notifIcon}>{icon}</Text>
                <View style={styles.notifBody}>
                  <Text style={[styles.notifTitle, !notif.is_read && styles.notifTitleBold]}>
                    {title}
                  </Text>
                  <Text style={styles.notifMessage} numberOfLines={2}>{message}</Text>
                  <Text style={styles.notifTime}>{formatTime(notif.created_at)}</Text>
                </View>
                {!notif.is_read && <View style={styles.unreadDot} />}
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    paddingHorizontal: 16, paddingVertical: 14, backgroundColor: Colors.surface,
    borderBottomWidth: 1, borderBottomColor: Colors.divider,
  },
  title: { fontSize: 22, fontWeight: "700", color: Colors.textPrimary },
  clearAll: { fontSize: 14, fontWeight: "600", color: Colors.primary },
  scroll: { flex: 1 },
  scrollContent: { padding: 16 },
  notifCard: {
    flexDirection: "row", alignItems: "flex-start", backgroundColor: Colors.surface,
    borderRadius: 12, padding: 14, marginBottom: 10, position: "relative",
    elevation: 1, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 2,
  },
  notifUnread: { backgroundColor: "#F0FFF0", borderLeftWidth: 3, borderLeftColor: Colors.primary },
  notifIcon: { fontSize: 24, marginRight: 12, marginTop: 2 },
  notifBody: { flex: 1 },
  notifTitle: { fontSize: 15, color: Colors.textPrimary, lineHeight: 20 },
  notifTitleBold: { fontWeight: "700" },
  notifMessage: { fontSize: 13, color: Colors.textSecondary, marginTop: 2, lineHeight: 18 },
  notifTime: { fontSize: 11, color: Colors.textSecondary, marginTop: 4 },
  unreadDot: {
    position: "absolute", top: 14, right: 14, width: 8, height: 8,
    borderRadius: 4, backgroundColor: Colors.primary,
  },
  emptyState: { alignItems: "center", paddingVertical: 80 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 16, color: Colors.textSecondary },
});
