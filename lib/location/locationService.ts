/**
 * Location Service
 *
 * Handles GPS location permissions and current position retrieval.
 * Uses expo-location (free, no API key needed).
 *
 * NOTE: Location works on physical devices and emulators.
 */

import * as Location from "expo-location";

// ---------------------------------------------------------------------------
// Permission
// ---------------------------------------------------------------------------

/**
 * Request foreground location permission.
 * Returns true if granted, false if denied.
 */
export async function requestLocationPermission(): Promise<boolean> {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    return status === "granted";
  } catch (err) {
    console.error("[location] Permission request failed:", err);
    return false;
  }
}

/**
 * Check if location permission is already granted (without prompting).
 */
export async function isLocationPermissionGranted(): Promise<boolean> {
  try {
    const { status } = await Location.getForegroundPermissionsAsync();
    return status === "granted";
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// Current Position
// ---------------------------------------------------------------------------

export interface UserCoordinates {
  latitude: number;
  longitude: number;
}

/**
 * Get the user's current GPS location.
 * Uses Balanced accuracy (good enough for "nearby" without draining battery).
 * Returns null if location unavailable.
 */
export async function getCurrentLocation(): Promise<UserCoordinates | null> {
  try {
    const hasPermission = await isLocationPermissionGranted();
    if (!hasPermission) {
      console.log("[location] Permission not granted");
      return null;
    }

    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });

    return {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
    };
  } catch (err) {
    console.error("[location] Failed to get location:", err);
    return null;
  }
}

/**
 * Get a quick, cached location (faster but less accurate).
 * Falls back to getCurrentLocation if no cached location available.
 */
export async function getQuickLocation(): Promise<UserCoordinates | null> {
  try {
    const hasPermission = await isLocationPermissionGranted();
    if (!hasPermission) return null;

    const location = await Location.getLastKnownPositionAsync();
    if (location) {
      return {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };
    }

    // Fall back to fresh location
    return getCurrentLocation();
  } catch {
    return getCurrentLocation();
  }
}
