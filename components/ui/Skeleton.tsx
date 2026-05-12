/**
 * SkeletonLoader — Content placeholder while loading
 *
 * Matches the shape of actual content to avoid layout shift.
 */

import { useEffect, useRef } from "react";
import { View, Animated, StyleSheet, ViewStyle } from "react-native";
import { Colors } from "../../constants/Colors";

interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export function Skeleton({ width = "100%", height = 16, borderRadius = 8, style }: SkeletonProps) {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.3, duration: 800, useNativeDriver: true }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, []);

  return (
    <Animated.View
      style={[
        styles.skeleton,
        { width: width as number, height, borderRadius, opacity },
        style,
      ]}
    />
  );
}

/** Skeleton for a category card (icon + text) */
export function CategoryCardSkeleton() {
  return (
    <View style={styles.categoryCard}>
      <Skeleton width={40} height={40} borderRadius={20} />
      <Skeleton width="70%" height={14} style={{ marginTop: 8 }} />
      <Skeleton width="50%" height={12} style={{ marginTop: 4 }} />
    </View>
  );
}

/** Skeleton for a scheme list card */
export function SchemeCardSkeleton() {
  return (
    <View style={styles.schemeCard}>
      <Skeleton width="80%" height={18} />
      <Skeleton width="100%" height={14} style={{ marginTop: 8 }} />
      <View style={styles.schemeRow}>
        <Skeleton width={80} height={12} />
        <Skeleton width={60} height={20} borderRadius={10} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: Colors.skeletonBase,
  },
  categoryCard: {
    width: "47%",
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    marginBottom: 12,
  },
  schemeCard: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  schemeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
  },
});
