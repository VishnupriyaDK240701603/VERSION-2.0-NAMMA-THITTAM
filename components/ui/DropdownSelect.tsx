/**
 * DropdownSelect — Scrollable dropdown picker
 */

import { useState } from "react";
import {
  View,
  TouchableOpacity,
  Text,
  Modal,
  FlatList,
  StyleSheet,
  ViewStyle,
} from "react-native";
import { Colors } from "../../constants/Colors";
import { useLanguage } from "../../hooks/useLanguage";
import { useVoice } from "../../hooks/useVoice";
import { Strings } from "../../constants/Strings";

interface DropdownOption {
  value: string;
  label: { en: string; ta: string };
}

interface DropdownSelectProps {
  label: { en: string; ta: string };
  options: DropdownOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: { en: string; ta: string };
  containerStyle?: ViewStyle;
}

export function DropdownSelect({
  label,
  options,
  value,
  onChange,
  placeholder,
  containerStyle,
}: DropdownSelectProps) {
  const { t } = useLanguage();
  const { readLabel } = useVoice();
  const [isOpen, setIsOpen] = useState(false);

  const selectedOption = options.find((o) => o.value === value);
  const displayText = selectedOption
    ? t(selectedOption.label)
    : t(placeholder || Strings.common.select);

  return (
    <View style={[styles.container, containerStyle]}>
      <TouchableOpacity activeOpacity={0.7} onPress={() => readLabel(label)}>
        <Text style={styles.label}>{t(label)}</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.selector, isOpen && styles.selectorOpen]}
        onPress={() => { setIsOpen(true); readLabel(label); }}
        activeOpacity={0.7}
      >
        <Text
          style={[styles.selectorText, !selectedOption && styles.placeholder]}
        >
          {displayText}
        </Text>
        <Text style={styles.arrow}>{isOpen ? "▲" : "▼"}</Text>
      </TouchableOpacity>

      <Modal visible={isOpen} transparent animationType="slide">
        <TouchableOpacity
          style={styles.overlay}
          activeOpacity={1}
          onPress={() => setIsOpen(false)}
        >
          <View style={styles.modal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t(label)}</Text>
              <TouchableOpacity onPress={() => setIsOpen(false)}>
                <Text style={styles.closeBtn}>✕</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={options}
              keyExtractor={(item) => item.value}
              renderItem={({ item }) => {
                const isSelected = item.value === value;
                return (
                  <TouchableOpacity
                    style={[styles.option, isSelected && styles.optionSelected]}
                    onPress={() => {
                      onChange(item.value);
                      readLabel(item.label);
                      setIsOpen(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        isSelected && styles.optionTextSelected,
                      ]}
                    >
                      {t(item.label)}
                    </Text>
                    {isSelected && <Text style={styles.check}>✓</Text>}
                  </TouchableOpacity>
                );
              }}
            />
          </View>
        </TouchableOpacity>
      </Modal>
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
  selector: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: Colors.surface,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.border,
    minHeight: 52,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  selectorOpen: {
    borderColor: Colors.primary,
  },
  selectorText: {
    fontSize: 16,
    color: Colors.textPrimary,
    flex: 1,
  },
  placeholder: {
    color: Colors.textSecondary,
  },
  arrow: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modal: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: "60%",
    paddingBottom: 30,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  closeBtn: {
    fontSize: 20,
    color: Colors.textSecondary,
    padding: 4,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  optionSelected: {
    backgroundColor: "#E8F5E9",
  },
  optionText: {
    fontSize: 16,
    color: Colors.textPrimary,
  },
  optionTextSelected: {
    color: Colors.primary,
    fontWeight: "600",
  },
  check: {
    fontSize: 18,
    color: Colors.primary,
    fontWeight: "700",
  },
});

export default DropdownSelect;
