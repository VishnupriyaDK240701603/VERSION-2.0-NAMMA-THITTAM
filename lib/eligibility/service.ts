/**
 * ============================================================================
 * Namma Thittam — Eligibility Service
 * ============================================================================
 *
 * Higher-level functions that combine the pure engine with App DB queries.
 * Steps 7-10: getEligibleSchemes, category counts, search, profile updates.
 * ============================================================================
 */

import { appDb } from "../supabase/appDb";
import type { Scheme } from "../../types/database";
import {
  checkEligibility,
  calculateEligibilityPercentage,
  type UserProfile,
  type EligibilityRules,
  type EligibilityResult,
} from "./engine";

const categoryNameCache = new Map<string, string>();

async function getCategoryName(categoryId: string): Promise<string | null> {
  if (categoryNameCache.has(categoryId)) {
    return categoryNameCache.get(categoryId) ?? null;
  }

  const { data, error } = await appDb
    .from("scheme_categories")
    .select("name_en")
    .eq("id", categoryId)
    .single();

  if (!error && data) {
    categoryNameCache.set(categoryId, data.name_en);
    return data.name_en;
  }

  return null;
}

function schemeRequiresDifferentlyAbled(rule: EligibilityRules): boolean {
  if (rule.operator === "AND" || rule.operator === "OR") {
    return (rule.rules ?? []).some((child) => schemeRequiresDifferentlyAbled(child as EligibilityRules));
  }

  if (rule.field !== "differently_abled") return false;
  return (
    rule.operator === "is_true" ||
    (rule.operator === "equals" && (rule.value === true || rule.value === "true"))
  );
}

// ---------------------------------------------------------------------------
// 7 — GET ELIGIBLE SCHEMES FOR USER
// ---------------------------------------------------------------------------

/**
 * Fetch all active schemes where user's eligibility is >= 80%.
 * Optionally filter by category.
 */
export async function getEligibleSchemes(
  profile: UserProfile,
  categoryId?: string,
  minPercentage: number = 100
): Promise<Scheme[]> {
  let query = appDb
    .from("schemes")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (categoryId) {
    query = query.eq("category_id", categoryId);
  }

  const { data: schemes, error } = await query;

  if (error || !schemes) {
    console.error("[eligibility] Failed to fetch schemes:", error?.message);
    return [];
  }

  const categoryName = categoryId ? await getCategoryName(categoryId) : null;
  const isDifferentlyAbledCategory =
    categoryName === "Differently Abled" && !profile.differently_abled;

  // Filter schemes where eligibility >= minPercentage (default 80%)
  return schemes.filter((scheme) => {
    if (
      isDifferentlyAbledCategory &&
      !schemeRequiresDifferentlyAbled(scheme.eligibility_rules as EligibilityRules)
    ) {
      return false;
    }

    const result = calculateEligibilityPercentage(
      profile,
      scheme.eligibility_rules as EligibilityRules
    );
    return result.percentage >= minPercentage;
  });
}

// ---------------------------------------------------------------------------
// 8 — ELIGIBLE COUNT PER CATEGORY
// ---------------------------------------------------------------------------

export type CategoryCount = {
  categoryId: string;
  categoryNameEn: string;
  categoryNameTa: string;
  icon: string;
  count: number;
};

/**
 * Get count of eligible schemes per category for the home screen.
 */
export async function getEligibleCountPerCategory(
  profile: UserProfile
): Promise<CategoryCount[]> {
  // Fetch categories
  const { data: categories, error: catErr } = await appDb
    .from("scheme_categories")
    .select("id, name_en, name_ta, icon")
    .eq("is_active", true);

  if (catErr || !categories) {
    console.error("[eligibility] Failed to fetch categories:", catErr?.message);
    return [];
  }

  // Fetch all active schemes
  const { data: schemes, error: schErr } = await appDb
    .from("schemes")
    .select("id, category_id, eligibility_rules")
    .eq("is_active", true);

  if (schErr || !schemes) {
    console.error("[eligibility] Failed to fetch schemes:", schErr?.message);
    return [];
  }

  // Count eligible per category (100% match)
  const counts: CategoryCount[] = categories.map((cat) => {
    const catSchemes = schemes.filter((s) => s.category_id === cat.id);
    const isDifferentlyAbledCategory =
      cat.name_en === "Differently Abled" && !profile.differently_abled;

    const eligibleCount = catSchemes.filter((s) => {
      if (
        isDifferentlyAbledCategory &&
        !schemeRequiresDifferentlyAbled(s.eligibility_rules as EligibilityRules)
      ) {
        return false;
      }

      const result = calculateEligibilityPercentage(
        profile,
        s.eligibility_rules as EligibilityRules
      );
      return result.percentage >= 100;
    }).length;

    return {
      categoryId: cat.id,
      categoryNameEn: cat.name_en,
      categoryNameTa: cat.name_ta,
      icon: cat.icon ?? "",
      count: eligibleCount,
    };
  });

  return counts;
}

// ---------------------------------------------------------------------------
// 9 — SEARCH SCHEMES
// ---------------------------------------------------------------------------

export type SchemeSearchResult = {
  scheme: Scheme;
  percentage: number;
  met: string[];
  not_met: string[];
  met_ta: string[];
  not_met_ta: string[];
};

/**
 * Search schemes by name (English or Tamil), calculate eligibility %.
 * Returns results sorted by eligibility percentage descending.
 */
export async function searchSchemes(
  query: string,
  profile: UserProfile
): Promise<SchemeSearchResult[]> {
  const searchTerm = query.trim().toLowerCase();

  if (!searchTerm) return [];

  // Fetch all active schemes
  const { data: schemes, error } = await appDb
    .from("schemes")
    .select("*")
    .eq("is_active", true);

  if (error || !schemes) {
    console.error("[eligibility] Search failed:", error?.message);
    return [];
  }

  // Filter by name match (case-insensitive)
  const matched = schemes.filter(
    (s) =>
      s.name_en.toLowerCase().includes(searchTerm) ||
      s.name_ta.includes(query.trim()) ||
      (s.description_en && s.description_en.toLowerCase().includes(searchTerm)) ||
      (s.department && s.department.toLowerCase().includes(searchTerm))
  );

  const categoryNames = new Map<string, string>();
  const { data: categories, error: catErr } = await appDb
    .from("scheme_categories")
    .select("id, name_en");

  if (!catErr && categories) {
    categories.forEach((cat) => categoryNames.set(cat.id, cat.name_en));
  }

  const filtered = matched.filter((scheme) => {
    const categoryName = scheme.category_id ? categoryNames.get(scheme.category_id) : null;
    return !(
      categoryName === "Differently Abled" &&
      !profile.differently_abled &&
      !schemeRequiresDifferentlyAbled(scheme.eligibility_rules as EligibilityRules)
    );
  });

  // Calculate eligibility for each match
  const results: SchemeSearchResult[] = filtered.map((scheme) => {
    const result = calculateEligibilityPercentage(
      profile,
      scheme.eligibility_rules as EligibilityRules
    );

    return {
      scheme,
      percentage: result.percentage,
      met: result.met,
      not_met: result.not_met,
      met_ta: result.met_ta,
      not_met_ta: result.not_met_ta,
    };
  });

  // Sort by percentage descending
  results.sort((a, b) => b.percentage - a.percentage);

  return results;
}

// ---------------------------------------------------------------------------
// 10 — PROFILE CHANGE TRIGGER
// ---------------------------------------------------------------------------

/**
 * When a user updates their profile, check for newly eligible schemes
 * and create notifications.
 */
export async function onProfileUpdate(
  oldProfile: UserProfile,
  newProfile: UserProfile,
  userId: string
): Promise<number> {
  // Fetch all active schemes
  const { data: schemes, error } = await appDb
    .from("schemes")
    .select("id, name_en, name_ta, eligibility_rules")
    .eq("is_active", true);

  if (error || !schemes) {
    console.error("[eligibility] Profile update check failed:", error?.message);
    return 0;
  }

  // Find schemes the user is NOW eligible for but WASN'T before
  const newlyEligible = schemes.filter((scheme) => {
    const rules = scheme.eligibility_rules as EligibilityRules;
    const wasEligible = checkEligibility(oldProfile, rules);
    const isNowEligible = checkEligibility(newProfile, rules);
    return isNowEligible && !wasEligible;
  });

  if (newlyEligible.length === 0) return 0;

  // Create notifications for newly eligible schemes
  const notifications = newlyEligible.map((scheme) => ({
    user_id: userId,
    scheme_id: scheme.id,
    type: "eligibility_change" as const,
    title_en: "You are now eligible!",
    title_ta: "நீங்கள் இப்போது தகுதியானவர்!",
    message_en: `${scheme.name_en} — you are now eligible for this scheme`,
    message_ta: `${scheme.name_ta} — நீங்கள் இப்போது இந்தத் திட்டத்திற்கு தகுதியானவர்`,
    is_read: false,
  }));

  const { error: notifErr } = await appDb
    .from("notifications")
    .insert(notifications);

  if (notifErr) {
    console.error("[eligibility] Notification insert failed:", notifErr.message);
    return 0;
  }

  return newlyEligible.length;
}
