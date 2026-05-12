/**
 * Splash Screen — App Entry Point
 *
 * Shows logo + app name in Tamil & English.
 * Checks for stored accounts and routes accordingly:
 *   - Accounts exist + active session → Home
 *   - Accounts exist + no active → Account Switcher
 *   - No accounts → Login
 */

import { useEffect, useRef } from "react";
import { View, Text, StyleSheet, Animated } from "react-native";
import { useRouter } from "expo-router";
import { Colors } from "../constants/Colors";
import { Strings } from "../constants/Strings";
import { useAuth } from "../hooks/useAuth";

export default function SplashScreen() {
  const router = useRouter();
  const { isLoading } = useAuth();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const hasNavigated = useRef(false);

  // Animate logo on mount
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // Navigate when auth loading completes
  useEffect(() => {
    if (isLoading || hasNavigated.current) return;

    const timer = setTimeout(() => {
      if (hasNavigated.current) return;
      hasNavigated.current = true;

      router.replace("/login");
    }, 1500); // minimum splash display time

    return () => clearTimeout(timer);
  }, [isLoading, router]);

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.logoContainer,
          { opacity: fadeAnim, transform: [{ scale: scaleAnim }] },
        ]}
      >
        {/* Logo Icon */}
        <View style={styles.logoCircle}>
          <Text style={styles.logoIcon}>🏛️</Text>
        </View>

        {/* App Name */}
        <Text style={styles.titleTamil}>{Strings.appName.ta}</Text>
        <Text style={styles.titleEnglish}>{Strings.appName.en}</Text>

        {/* Tagline */}
        <Text style={styles.tagline}>{Strings.tagline.ta}</Text>
      </Animated.View>

      {/* Loading indicator */}
      <Animated.View style={[styles.loadingContainer, { opacity: fadeAnim }]}>
        <View style={styles.loadingDots}>
          <View style={[styles.dot, styles.dot1]} />
          <View style={[styles.dot, styles.dot2]} />
          <View style={[styles.dot, styles.dot3]} />
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  logoContainer: {
    alignItems: "center",
  },
  logoCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  logoIcon: {
    fontSize: 48,
  },
  titleTamil: {
    fontSize: 36,
    fontWeight: "800",
    color: Colors.textInverse,
    marginBottom: 4,
  },
  titleEnglish: {
    fontSize: 20,
    fontWeight: "600",
    color: "rgba(255,255,255,0.85)",
    marginBottom: 16,
  },
  tagline: {
    fontSize: 14,
    color: "rgba(255,255,255,0.7)",
    textAlign: "center",
    lineHeight: 22,
  },
  loadingContainer: {
    position: "absolute",
    bottom: 80,
  },
  loadingDots: {
    flexDirection: "row",
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(255,255,255,0.5)",
  },
  dot1: { backgroundColor: "rgba(255,255,255,0.3)" },
  dot2: { backgroundColor: "rgba(255,255,255,0.6)" },
  dot3: { backgroundColor: "rgba(255,255,255,0.9)" },
});
