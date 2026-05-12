/**
 * AppButton — Large tap-target button (min 48px height)
 */

import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
} from "react-native";
import { Colors } from "../../constants/Colors";
import { useLanguage } from "../../hooks/useLanguage";
import { toBool } from "../../utils/safeCast";

interface AppButtonProps {
  label: { en: string; ta: string };
  onPress: () => void;
  variant?: "primary" | "secondary" | "outline" | "danger";
  loading?: boolean | string | null;
  disabled?: boolean | string | null;
  style?: ViewStyle;
  fullWidth?: boolean | string | null;
}

export function AppButton({
  label,
  onPress,
  variant = "primary",
  loading = false,
  disabled = false,
  style,
  fullWidth = true,
}: AppButtonProps) {
  const { t } = useLanguage();
  const isLoading = toBool(loading);
  const isDisabled = toBool(disabled);
  const isFullWidth = toBool(fullWidth, true);

  const btnStyles = [
    styles.button,
    styles[variant],
    isFullWidth && styles.fullWidth,
    isDisabled && styles.disabled,
    style,
  ];

  const textStyles = [
    styles.text,
    variant === "outline" && styles.textOutline,
    variant === "secondary" && styles.textSecondary,
  ];

  return (
    <TouchableOpacity
      style={btnStyles}
      onPress={onPress}
      disabled={isDisabled || isLoading}
      activeOpacity={0.8}
    >
      {isLoading ? (
        <ActivityIndicator
          color={variant === "outline" ? Colors.primary : Colors.textInverse}
        />
      ) : (
        <Text style={textStyles}>{t(label)}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 52,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingVertical: 14,
    marginVertical: 6,
  },
  fullWidth: {
    width: "100%",
  },
  primary: {
    backgroundColor: Colors.primary,
  },
  secondary: {
    backgroundColor: Colors.border,
  },
  outline: {
    backgroundColor: "transparent",
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  danger: {
    backgroundColor: Colors.error,
  },
  disabled: {
    opacity: 0.5,
  },
  text: {
    fontSize: 17,
    fontWeight: "700",
    color: Colors.textInverse,
  },
  textOutline: {
    color: Colors.primary,
  },
  textSecondary: {
    color: Colors.textPrimary,
  },
});

export default AppButton;
