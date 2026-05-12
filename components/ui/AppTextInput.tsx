/**
 * AppTextInput — Styled text input with voice label readout
 */

import { useState } from "react";
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  TextInputProps,
  TouchableOpacity,
  ViewStyle,
} from "react-native";
import { Colors } from "../../constants/Colors";
import { useVoice } from "../../hooks/useVoice";
import { useLanguage } from "../../hooks/useLanguage";
import { toBool } from "../../utils/safeCast";

interface AppTextInputProps extends Omit<TextInputProps, "placeholder"> {
  label: { en: string; ta: string };
  error?: { en: string; ta: string } | null;
  containerStyle?: ViewStyle;
  rightIcon?: React.ReactNode;
}

export function AppTextInput({
  label,
  error,
  containerStyle,
  rightIcon,
  onFocus,
  ...rest
}: AppTextInputProps) {
  const { t } = useLanguage();
  const { readLabel, readError } = useVoice();
  const [isFocused, setIsFocused] = useState(false);
  const {
    secureTextEntry,
    editable,
    multiline,
    scrollEnabled,
    autoCorrect,
    autoFocus,
    caretHidden,
    contextMenuHidden,
    selectTextOnFocus,
    showSoftInputOnFocus,
    ...inputProps
  } = rest as TextInputProps & Record<string, unknown>;

  const boolProps: Pick<
    TextInputProps,
    | "secureTextEntry"
    | "editable"
    | "multiline"
    | "scrollEnabled"
    | "autoCorrect"
    | "autoFocus"
    | "caretHidden"
    | "contextMenuHidden"
    | "selectTextOnFocus"
    | "showSoftInputOnFocus"
  > = {};

  if (secureTextEntry !== undefined) boolProps.secureTextEntry = toBool(secureTextEntry);
  if (editable !== undefined) boolProps.editable = toBool(editable, true);
  if (multiline !== undefined) boolProps.multiline = toBool(multiline);
  if (scrollEnabled !== undefined) boolProps.scrollEnabled = toBool(scrollEnabled, true);
  if (autoCorrect !== undefined) boolProps.autoCorrect = toBool(autoCorrect);
  if (autoFocus !== undefined) boolProps.autoFocus = toBool(autoFocus);
  if (caretHidden !== undefined) boolProps.caretHidden = toBool(caretHidden);
  if (contextMenuHidden !== undefined) boolProps.contextMenuHidden = toBool(contextMenuHidden);
  if (selectTextOnFocus !== undefined) boolProps.selectTextOnFocus = toBool(selectTextOnFocus);
  if (showSoftInputOnFocus !== undefined) boolProps.showSoftInputOnFocus = toBool(showSoftInputOnFocus, true);

  const handleFocus = (e: any) => {
    setIsFocused(true);
    readLabel(label);
    onFocus?.(e);
  };

  const handleBlur = () => {
    setIsFocused(false);
    if (error) readError(error);
  };

  return (
    <View style={[styles.container, containerStyle]}>
      <TouchableOpacity activeOpacity={0.7} onPress={() => readLabel(label)}>
        <Text style={styles.label}>{t(label)}</Text>
      </TouchableOpacity>
      <View
        style={[
          styles.inputWrapper,
          isFocused && styles.inputFocused,
          error && styles.inputError,
        ]}
      >
        <TextInput
          style={styles.input}
          placeholderTextColor={Colors.textSecondary}
          onFocus={handleFocus}
          onBlur={handleBlur}
          {...inputProps}
          {...boolProps}
        />
        {rightIcon && <View style={styles.rightIcon}>{rightIcon}</View>}
      </View>
      {error && <Text style={styles.errorText}>{t(error)}</Text>}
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
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.border,
    minHeight: 52,
  },
  inputFocused: {
    borderColor: Colors.primary,
  },
  inputError: {
    borderColor: Colors.error,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: Colors.textPrimary,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  rightIcon: {
    paddingRight: 12,
  },
  errorText: {
    fontSize: 13,
    color: Colors.error,
    marginTop: 4,
    marginLeft: 4,
  },
});

export default AppTextInput;
