/**
 * AnimatedPressable — TouchableOpacity with subtle scale animation
 * Adds micro-interaction: scale to 0.97 on press.
 */

import { useRef, ReactNode } from "react";
import { Animated, TouchableOpacity, ViewStyle } from "react-native";

interface Props {
  onPress: () => void;
  style?: ViewStyle | ViewStyle[];
  activeOpacity?: number;
  disabled?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  children: ReactNode;
}

export function AnimatedPressable({
  onPress, style, activeOpacity = 0.8, disabled, accessibilityLabel, accessibilityHint, children,
}: Props) {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, speed: 50, bounciness: 4 }).start();
  };
  const handlePressOut = () => {
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 50, bounciness: 4 }).start();
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      activeOpacity={activeOpacity}
      disabled={disabled}
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityRole="button"
    >
      <Animated.View style={[style, { transform: [{ scale }] }]}>
        {children}
      </Animated.View>
    </TouchableOpacity>
  );
}
