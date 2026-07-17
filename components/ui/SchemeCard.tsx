/**
 * SchemeCard — Reusable scheme list item
 *
 * Shows scheme name, benefit summary, department, and state/central badge.
 * Used in category screen, saved schemes, and search results.
 */

import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { Colors } from "../../constants/Colors";
import { Strings } from "../../constants/Strings";
import { useLanguage } from "../../hooks/useLanguage";
import { useVoice } from "../../hooks/useVoice";

interface SchemeCardProps {
  id: string;
  nameEn: string;
  nameTa: string;
  benefitsEn: string;
  benefitsTa: string;
  department: string;
  launchedBy: "state" | "central";
  percentage?: number;
}

export function SchemeCard({
  id,
  nameEn,
  nameTa,
  benefitsEn,
  benefitsTa,
  department,
  launchedBy,
  percentage,
}: SchemeCardProps) {
  const router = useRouter();
  const { lang, t } = useLanguage();
  const { speak } = useVoice();

  const name = lang === "ta" ? nameTa : nameEn;
  const benefits = lang === "ta" ? benefitsTa : benefitsEn;
  const badgeLabel = launchedBy === "state"
    ? t(Strings.category.stateScheme)
    : t(Strings.category.centralScheme);
  const badgeColor = launchedBy === "state" ? Colors.stateBadge : Colors.centralBadge;

  const handlePress = () => {
    speak(`${name}. ${benefits}`);
    router.push(`/scheme/${id}`);
  };

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={handlePress}
      activeOpacity={0.7}
      accessibilityLabel={name}
      accessibilityHint={benefits}
    >
      <View style={styles.header}>
        <Text style={styles.name} numberOfLines={2}>{name}</Text>
        {percentage !== undefined && (
          <View style={[styles.pctBadge, percentage === 100 && styles.pctFull]}>
            <Text style={styles.pctText}>{percentage}%</Text>
          </View>
        )}
      </View>

      <Text style={styles.benefits} numberOfLines={2}>{benefits}</Text>

      <View style={styles.footer}>
        <Text style={styles.department} numberOfLines={1}>{department}</Text>
        <View style={[styles.badge, { backgroundColor: badgeColor }]}>
          <Text style={styles.badgeText}>{badgeLabel}</Text>
        </View>
      </View>

      <View style={styles.arrow}>
        <Text style={styles.arrowText}>›</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    position: "relative",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 8,
  },
  name: {
    fontSize: 17,
    fontWeight: "700",
    color: Colors.textPrimary,
    flex: 1,
    lineHeight: 24,
  },
  pctBadge: {
    backgroundColor: Colors.accent,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
    minWidth: 44,
    alignItems: "center",
  },
  pctFull: {
    backgroundColor: Colors.success,
  },
  pctText: {
    fontSize: 12,
    fontWeight: "700",
    color: Colors.textInverse,
  },
  benefits: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 6,
    lineHeight: 20,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
    paddingRight: 20,
  },
  department: {
    fontSize: 12,
    color: Colors.textSecondary,
    flex: 1,
  },
  badge: {
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "600",
    color: Colors.textInverse,
  },
  arrow: {
    position: "absolute",
    right: 12,
    top: "50%",
    marginTop: -10,
  },
  arrowText: {
    fontSize: 24,
    color: Colors.border,
    fontWeight: "300",
  },
});
