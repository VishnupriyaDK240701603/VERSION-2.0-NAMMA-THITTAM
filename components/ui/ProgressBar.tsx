/**
 * ProgressBar — Registration progress indicator
 *
 * Shows visual progress bar + "Screen X of Y" text
 */

import { View, Text, StyleSheet } from "react-native";
import { Colors } from "../../constants/Colors";
import { useLanguage } from "../../hooks/useLanguage";
import { Strings } from "../../constants/Strings";

interface ProgressBarProps {
  current: number;
  total: number;
}

export function ProgressBar({ current, total }: ProgressBarProps) {
  const { t } = useLanguage();
  const progress = Math.min(current / total, 1);

  const screenText = t(Strings.common.screenOf, {
    current: String(current),
    total: String(total),
  });

  return (
    <View style={styles.container}>
      <View style={styles.barTrack}>
        <View style={[styles.barFill, { width: `${progress * 100}%` }]} />
      </View>
      <Text style={styles.text}>{screenText}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
  },
  barTrack: {
    height: 6,
    backgroundColor: Colors.border,
    borderRadius: 3,
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    backgroundColor: Colors.primary,
    borderRadius: 3,
  },
  text: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: "center",
    marginTop: 6,
  },
});

export default ProgressBar;
