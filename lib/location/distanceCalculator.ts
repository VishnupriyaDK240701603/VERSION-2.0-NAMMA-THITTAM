/**
 * Distance Calculator
 *
 * Uses the Haversine formula to calculate distance between
 * two GPS coordinates. Accurate for distances up to ~500km.
 * No API calls needed — pure math.
 */

const EARTH_RADIUS_KM = 6371;

/**
 * Convert degrees to radians.
 */
function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

/**
 * Calculate the distance between two GPS coordinates using the Haversine formula.
 * Returns distance in kilometers.
 */
export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
}

/**
 * Format a distance value for display.
 * < 1 km → shows meters (e.g. "800 மீட்டர்")
 * ≥ 1 km → shows km with 1 decimal (e.g. "2.3 கி.மீ")
 */
export function formatDistance(
  distanceKm: number,
  lang: "en" | "ta" = "ta"
): string {
  if (distanceKm < 0.01) {
    return lang === "ta" ? "இங்கேயே" : "Right here";
  }

  if (distanceKm < 1) {
    const meters = Math.round(distanceKm * 1000);
    return lang === "ta" ? `${meters} மீட்டர்` : `${meters} m`;
  }

  if (distanceKm < 10) {
    return lang === "ta"
      ? `${distanceKm.toFixed(1)} கி.மீ`
      : `${distanceKm.toFixed(1)} km`;
  }

  return lang === "ta"
    ? `${Math.round(distanceKm)} கி.மீ`
    : `${Math.round(distanceKm)} km`;
}

/**
 * Sort items by distance from a reference point.
 * Items must have latitude and longitude properties.
 */
export function sortByDistance<T extends { latitude: number; longitude: number }>(
  items: T[],
  refLat: number,
  refLon: number
): (T & { distance: number })[] {
  return items
    .map((item) => ({
      ...item,
      distance: calculateDistance(refLat, refLon, item.latitude, item.longitude),
    }))
    .sort((a, b) => a.distance - b.distance);
}
