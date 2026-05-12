/**
 * RAG Retrieval — Find relevant schemes for user question
 * Optimized for speed: skips slow embedding, uses fast DB + keyword search.
 * Caches eligible schemes to avoid re-fetching on every message.
 */

import { appDb } from "../supabase/appDb";
import {
  calculateEligibilityPercentage,
  type UserProfile,
  type EligibilityRules,
} from "../eligibility/engine";
import type { Scheme } from "../../types/database";

// Cache eligible schemes per session to avoid refetching
let cachedSchemes: Scheme[] | null = null;
let cacheUserId: string | null = null;

/**
 * Clear the scheme cache (call when user logs out or profile changes).
 */
export function clearSchemeCache(): void {
  cachedSchemes = null;
  cacheUserId = null;
}

/**
 * Get eligible schemes (cached for performance).
 */
async function getCachedEligibleSchemes(
  userProfile: UserProfile
): Promise<Scheme[]> {
  const userId = userProfile.date_of_birth + userProfile.gender + userProfile.occupation;

  if (cachedSchemes && cacheUserId === userId) {
    return cachedSchemes;
  }

  // Fetch all active schemes
  const { data: schemes, error } = await appDb
    .from("schemes")
    .select("*")
    .eq("is_active", true);

  if (error || !schemes) {
    console.error("[retrieval] Failed to fetch schemes:", error?.message);
    return [];
  }

  // Filter to 100% eligible
  const eligible = schemes.filter((scheme) => {
    try {
      const result = calculateEligibilityPercentage(
        userProfile,
        scheme.eligibility_rules as EligibilityRules
      );
      return result.percentage >= 100;
    } catch {
      return false;
    }
  });

  // Cache
  cachedSchemes = eligible;
  cacheUserId = userId;

  console.log(`[retrieval] Cached ${eligible.length} eligible schemes out of ${schemes.length}`);
  return eligible;
}

/**
 * Retrieve schemes relevant to the user's question.
 * Fast path: keyword search on cached eligible schemes.
 */
export async function retrieveRelevantSchemes(
  question: string,
  userProfile: UserProfile,
  topK: number = 5
): Promise<Scheme[]> {
  const eligible = await getCachedEligibleSchemes(userProfile);
  if (eligible.length === 0) return [];

  // For general queries, return top schemes
  if (isGeneralSchemeQuery(question)) {
    return eligible.slice(0, topK);
  }

  // Fast keyword search (no external API calls)
  const results = keywordSearch(question, eligible, topK);

  // If no keyword matches, return top eligible schemes as fallback
  if (results.length === 0) {
    return eligible.slice(0, topK);
  }

  return results;
}

/**
 * Check if the user is asking a general "what schemes" question.
 */
function isGeneralSchemeQuery(query: string): boolean {
  const q = query.toLowerCase();
  const patterns = [
    "scheme", "eligible", "qualify", "apply", "benefit",
    "government", "govt", "available", "all",
    "திட்ட", "தகுதி", "பயன்", "அரசு", "விண்ணப்ப",
    "என்னுடைய", "எனக்கு", "என்ன திட்ட", "எவ்வளவு",
    "what", "which", "how many", "list", "show", "tell",
    "help", "உதவி",
  ];
  return patterns.some((p) => q.includes(p));
}

/**
 * Fast keyword search — no external API calls.
 */
function keywordSearch(query: string, schemes: Scheme[], topK: number): Scheme[] {
  const q = query.toLowerCase().trim();
  const words = q.split(/\s+/).filter((w) => w.length > 1);

  const scored = schemes.map((scheme) => {
    const text = [
      scheme.name_en, scheme.name_ta,
      scheme.description_en, scheme.description_ta,
      scheme.benefits_en, scheme.benefits_ta,
      scheme.department,
    ].filter(Boolean).join(" ").toLowerCase();

    let score = 0;

    // Full Tamil query match (highest score)
    const tamilText = [scheme.name_ta, scheme.description_ta, scheme.benefits_ta]
      .filter(Boolean).join(" ");
    if (tamilText.includes(q)) score += 5;

    // Full English query match
    const englishText = [scheme.name_en, scheme.description_en, scheme.benefits_en]
      .filter(Boolean).join(" ").toLowerCase();
    if (englishText.includes(q)) score += 5;

    // Word-level matching
    for (const word of words) {
      if (text.includes(word)) score++;
    }

    // Department match
    if (scheme.department && scheme.department.toLowerCase().includes(q)) score += 3;

    // Category keyword mapping
    const categoryMap: Record<string, string[]> = {
      farmer: ["agriculture", "farm", "crop", "kisan", "விவசாய", "உழவர்", "பயிர்"],
      education: ["student", "school", "college", "scholarship", "கல்வி", "மாணவ", "உதவித்தொகை"],
      women: ["woman", "women", "girl", "widow", "பெண்", "விதவை", "மகளிர்"],
      health: ["health", "hospital", "medical", "insurance", "சுகாதார", "மருத்துவ", "காப்பீடு"],
      housing: ["house", "housing", "home", "வீடு", "வீட்டு", "குடியிருப்பு"],
      employment: ["job", "employment", "work", "skill", "வேலை", "தொழில்", "திறன்"],
      pension: ["pension", "old age", "senior", "elder", "ஓய்வூதிய", "முதியோர்"],
    };

    for (const [, keywords] of Object.entries(categoryMap)) {
      if (keywords.some((kw) => q.includes(kw)) && keywords.some((kw) => text.includes(kw))) {
        score += 2;
      }
    }

    return { scheme, score };
  });

  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map((s) => s.scheme);
}
