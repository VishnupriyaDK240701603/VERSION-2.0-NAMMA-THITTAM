/**
 * SelectCards — Tap-to-select card group for single/multi select
 */

import { View, TouchableOpacity, Text, StyleSheet, ViewStyle } from "react-native";
import { Colors } from "../../constants/Colors";
import { useLanguage } from "../../hooks/useLanguage";
import { useVoice } from "../../hooks/useVoice";

interface SelectOption {
  value: string;
  label: { en: string; ta: string };
}

interface SelectCardsProps {
  label: { en: string; ta: string };
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  columns?: 2 | 3;
  containerStyle?: ViewStyle;
}

export function SelectCards({
  label,
  options,
  value,
  onChange,
  columns = 2,
  containerStyle,
}: SelectCardsProps) {
  const { t } = useLanguage();
  const { readLabel } = useVoice();

  return (
    <View style={[styles.container, containerStyle]}>
      <TouchableOpacity activeOpacity={0.7} onPress={() => readLabel(label)}>
        <Text style={styles.label}>{t(label)}</Text>
      </TouchableOpacity>
      <View style={[styles.grid, columns === 3 && styles.grid3]}>
        {options.map((opt) => {
          const isSelected = value === opt.value;
          return (
            <TouchableOpacity
              key={opt.value}
              style={[
                styles.card,
                columns === 3 && styles.card3,
                isSelected && styles.cardSelected,
              ]}
              onPress={() => {
                onChange(opt.value);
                readLabel(opt.label);
              }}
              activeOpacity={0.7}
            >
              <Text
                style={[styles.cardText, isSelected && styles.cardTextSelected]}
              >
                {t(opt.label)}
              </Text>
            </TouchableOpacity>
          );
        })}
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
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  grid3: {},
  card: {
    width: "48%",
    minHeight: 52,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.surface,
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  card3: {
    width: "31%",
  },
  cardSelected: {
    borderColor: Colors.primary,
    backgroundColor: "#E8F5E9",
  },
  cardText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.textSecondary,
    textAlign: "center",
  },
  cardTextSelected: {
    color: Colors.primary,
  },
});

export default SelectCards;
