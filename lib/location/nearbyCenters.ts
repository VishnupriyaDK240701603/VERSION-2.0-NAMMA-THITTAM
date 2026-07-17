/**
 * Nearby Centers Service
 *
 * Fetches help centers from App DB, calculates distances,
 * and returns sorted results. Falls back to district-based
 * filtering when GPS is unavailable.
 */

import { appDb } from "../supabase/appDb";
import { calculateDistance, formatDistance } from "./distanceCalculator";
import type { NearbyHelpCenter, CenterType } from "../../types/database";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface CenterWithDistance {
  id: string;
  name_en: string;
  name_ta: string;
  center_type: CenterType;
  district: string;
  taluk: string | null;
  village_or_town: string | null;
  address_en: string | null;
  address_ta: string | null;
  latitude: number;
  longitude: number;
  phone_number: string | null;
  working_hours: string | null;
  is_active: boolean;
  distance: number; // in km
  distance_formatted_en: string; // "2.3 km"
  distance_formatted_ta: string; // "2.3 கி.மீ"
}

// ---------------------------------------------------------------------------
// In-memory cache for offline support
// ---------------------------------------------------------------------------

let cachedCenters: CenterWithDistance[] | null = null;

// ---------------------------------------------------------------------------
// Center type ordering for fallback sort
// ---------------------------------------------------------------------------

const CENTER_TYPE_ORDER: Record<string, number> = {
  district_office: 0,
  taluk_office: 1,
  csc: 2,
  other: 3,
};

// ---------------------------------------------------------------------------
// Center type display info
// ---------------------------------------------------------------------------

export const CENTER_TYPE_ICONS: Record<string, string> = {
  district_office: "🏛️",
  taluk_office: "🏢",
  csc: "💻",
  other: "📍",
};

export const CENTER_TYPE_LABELS: Record<string, { en: string; ta: string }> = {
  district_office: { en: "District Office", ta: "மாவட்ட அலுவலகம்" },
  taluk_office: { en: "Taluk Office", ta: "தாலுகா அலுவலகம்" },
  csc: { en: "CSC", ta: "CSC மையம்" },
  other: { en: "Other", ta: "மற்றவை" },
};

export const CENTER_TYPE_COLORS: Record<string, string> = {
  district_office: "#C62828",
  taluk_office: "#EF6C00",
  csc: "#2E7D32",
  other: "#6A1B9A",
};

// ---------------------------------------------------------------------------
// Fetch centers with GPS distance
// ---------------------------------------------------------------------------

/**
 * Fetch nearby centers sorted by distance from user's location.
 * If GPS unavailable, falls back to district-based filtering.
 *
 * @param userLat - User's latitude (null if GPS unavailable)
 * @param userLon - User's longitude (null if GPS unavailable)
 * @param userDistrict - User's district from profile (fallback)
 * @param filterType - Optional filter by center type
 * @param limit - Max number of results (default 20)
 */
export async function getNearbyCenters(
  userLat: number | null,
  userLon: number | null,
  userDistrict: string | null,
  filterType?: CenterType | "all",
  limit: number = 20
): Promise<CenterWithDistance[]> {
  try {
    // Build query
    let query = appDb
      .from("nearby_help_centers")
      .select("*")
      .eq("is_active", true);

    // Filter by type if specified
    if (filterType && filterType !== "all") {
      query = query.eq("center_type", filterType);
    }

    // If no GPS, filter by user's district
    if (userLat === null || userLon === null) {
      if (userDistrict) {
        query = query.ilike("district", userDistrict);
      }
    }

    const { data, error } = await query.order("district", { ascending: true });

    if (error) {
      console.error("[nearby] Fetch error:", error.message);
      // Return cached data if available
      if (cachedCenters) {
        return filterCached(cachedCenters, filterType, limit);
      }
      return [];
    }

    if (!data || data.length === 0) {
      return [];
    }

    const centers = data as NearbyHelpCenter[];

    // Calculate distances and format
    const withDistance: CenterWithDistance[] = centers.map((center) => {
      const dist =
        userLat !== null && userLon !== null
          ? calculateDistance(userLat, userLon, center.latitude, center.longitude)
          : -1; // -1 means no GPS

      return {
        ...center,
        distance: dist,
        distance_formatted_en: dist >= 0 ? formatDistance(dist, "en") : "",
        distance_formatted_ta: dist >= 0 ? formatDistance(dist, "ta") : "",
      };
    });

    // Sort
    if (userLat !== null && userLon !== null) {
      // Sort by distance when GPS available
      withDistance.sort((a, b) => a.distance - b.distance);
    } else {
      // Sort by type priority then name when no GPS
      withDistance.sort((a, b) => {
        const typeA = CENTER_TYPE_ORDER[a.center_type] ?? 99;
        const typeB = CENTER_TYPE_ORDER[b.center_type] ?? 99;
        if (typeA !== typeB) return typeA - typeB;
        return a.name_en.localeCompare(b.name_en);
      });
    }

    const result = withDistance.slice(0, limit);

    // Cache for offline support
    cachedCenters = withDistance;

    return result;
  } catch (err) {
    console.error("[nearby] Error:", err);
    if (cachedCenters) {
      return filterCached(cachedCenters, filterType, limit);
    }
    return [];
  }
}

/**
 * Fetch ALL centers (no district filter, for GPS-based search across TN).
 */
export async function getAllCentersWithDistance(
  userLat: number,
  userLon: number,
  filterType?: CenterType | "all",
  limit: number = 30
): Promise<CenterWithDistance[]> {
  return getNearbyCenters(userLat, userLon, null, filterType, limit);
}

/**
 * Get the single nearest center (for home screen preview).
 */
export async function getNearestCenter(
  userLat: number,
  userLon: number
): Promise<CenterWithDistance | null> {
  const results = await getNearbyCenters(userLat, userLon, null, "all", 1);
  return results.length > 0 ? results[0] : null;
}

// ---------------------------------------------------------------------------
// Search within centers
// ---------------------------------------------------------------------------

/**
 * Search centers by name, address, or taluk.
 */
export function searchCenters(
  centers: CenterWithDistance[],
  query: string
): CenterWithDistance[] {
  const q = query.trim().toLowerCase();
  if (!q) return centers;

  return centers.filter(
    (c) =>
      c.name_en.toLowerCase().includes(q) ||
      c.name_ta.includes(query.trim()) ||
      (c.address_en && c.address_en.toLowerCase().includes(q)) ||
      (c.address_ta && c.address_ta.includes(query.trim())) ||
      (c.taluk && c.taluk.toLowerCase().includes(q)) ||
      c.district.toLowerCase().includes(q)
  );
}

// ---------------------------------------------------------------------------
// Working hours indicator
// ---------------------------------------------------------------------------

export type OpenStatus = "open" | "closed" | "unknown";

/**
 * Determine if a center is currently open based on working_hours string.
 * Expected format: "Mon-Fri: 10:00 AM - 5:45 PM"
 */
export function isCenterOpen(workingHours: string | null): OpenStatus {
  if (!workingHours) return "unknown";

  try {
    const now = new Date();
    const dayOfWeek = now.getDay(); // 0=Sun, 1=Mon, ... 6=Sat
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    const currentTimeMinutes = currentHour * 60 + currentMinute;

    // Parse day range
    const lower = workingHours.toLowerCase();

    // Check if today is a working day
    const isWeekday = dayOfWeek >= 1 && dayOfWeek <= 5;
    const isSaturday = dayOfWeek === 6;

    // Most govt offices: Mon-Fri or Mon-Sat
    if (lower.includes("mon-fri") && !isWeekday) return "closed";
    if (lower.includes("mon-sat") && dayOfWeek === 0) return "closed";

    // Parse time range
    const timeMatch = workingHours.match(
      /(\d{1,2}):?(\d{2})?\s*(AM|PM)\s*-\s*(\d{1,2}):?(\d{2})?\s*(AM|PM)/i
    );

    if (!timeMatch) return "unknown";

    let startHour = parseInt(timeMatch[1], 10);
    const startMin = parseInt(timeMatch[2] || "0", 10);
    const startAmPm = timeMatch[3].toUpperCase();

    let endHour = parseInt(timeMatch[4], 10);
    const endMin = parseInt(timeMatch[5] || "0", 10);
    const endAmPm = timeMatch[6].toUpperCase();

    // Convert to 24h
    if (startAmPm === "PM" && startHour !== 12) startHour += 12;
    if (startAmPm === "AM" && startHour === 12) startHour = 0;
    if (endAmPm === "PM" && endHour !== 12) endHour += 12;
    if (endAmPm === "AM" && endHour === 12) endHour = 0;

    const openTime = startHour * 60 + startMin;
    const closeTime = endHour * 60 + endMin;

    if (currentTimeMinutes >= openTime && currentTimeMinutes < closeTime) {
      return "open";
    }

    return "closed";
  } catch {
    return "unknown";
  }
}

/**
 * Get a display string for the open/closed status.
 */
export function getOpenStatusText(
  status: OpenStatus,
  lang: "en" | "ta"
): { text: string; color: string } {
  switch (status) {
    case "open":
      return {
        text: lang === "ta" ? "இப்போது திறந்துள்ளது" : "Open now",
        color: "#2E7D32",
      };
    case "closed":
      return {
        text: lang === "ta" ? "இப்போது மூடியுள்ளது" : "Closed now",
        color: "#C62828",
      };
    default:
      return {
        text: "",
        color: "#757575",
      };
  }
}

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

function filterCached(
  cached: CenterWithDistance[],
  filterType?: CenterType | "all",
  limit: number = 20
): CenterWithDistance[] {
  let filtered = cached;
  if (filterType && filterType !== "all") {
    filtered = cached.filter((c) => c.center_type === filterType);
  }
  return filtered.slice(0, limit);
}
