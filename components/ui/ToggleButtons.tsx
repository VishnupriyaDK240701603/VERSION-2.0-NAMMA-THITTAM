/**
 * ToggleButtons — Yes/No large toggle card buttons
 */

import { View, TouchableOpacity, Text, StyleSheet, ViewStyle } from "react-native";
import { Colors } from "../../constants/Colors";
import { useLanguage } from "../../hooks/useLanguage";
import { useVoice } from "../../hooks/useVoice";
import { Strings } from "../../constants/Strings";
import { toBool } from "../../utils/safeCast";

interface ToggleButtonsProps {
  label: { en: string; ta: string };
  value: boolean | string | null | undefined;
  onChange: (value: boolean) => void;
  yesLabel?: { en: string; ta: string };
  noLabel?: { en: string; ta: string };
  containerStyle?: ViewStyle;
}

export function ToggleButtons({
  label,
  value,
  onChange,
  yesLabel,
  noLabel,
  containerStyle,
}: ToggleButtonsProps) {
  const { t } = useLanguage();
  const { readLabel } = useVoice();
  const isSelected = toBool(value);

  const yesText = yesLabel || Strings.common.yes;
  const noText = noLabel || Strings.common.no;

  return (
    <View style={[styles.container, containerStyle]}>
      <TouchableOpacity activeOpacity={0.7} onPress={() => readLabel(label)}>
        <Text style={styles.label}>{t(label)}</Text>
      </TouchableOpacity>
      <View style={styles.row}>
        <TouchableOpacity
          style={[styles.card, isSelected && styles.cardActive]}
          onPress={() => { onChange(true); readLabel(yesText); }}
          activeOpacity={0.7}
        >
          <Text style={[styles.cardText, isSelected && styles.cardTextActive]}>
            {t(yesText)}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.card, !isSelected && styles.cardInactive]}
          onPress={() => { onChange(false); readLabel(noText); }}
          activeOpacity={0.7}
        >
          <Text style={[styles.cardText, !isSelected && styles.cardTextInactive]}>
            {t(noText)}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.textPrimary,
    marginBottom: 8,
  },
  row: {
    flexDirection: "row",
    gap: 12,
  },
  card: {
    flex: 1,
    minHeight: 52,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.surface,
    paddingVertical: 12,
  },
  cardActive: {
    borderColor: Colors.primary,
    backgroundColor: "#E8F5E9",
  },
  cardInactive: {
    borderColor: Colors.error,
    backgroundColor: "#FFEBEE",
  },
  cardText: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  cardTextActive: {
    color: Colors.primary,
  },
  cardTextInactive: {
    color: Colors.error,
  },
});

export default ToggleButtons;
