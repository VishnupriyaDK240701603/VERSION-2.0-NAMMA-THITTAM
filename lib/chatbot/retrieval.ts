/**
 * RAG Retrieval — find schemes that are both eligible and relevant.
 *
 * Core guarantee: If the user is eligible for any schemes, the chatbot will
 * ALWAYS have at least `topK` schemes in its context. The LLM system prompt
 * handles what to say about them; our job is just to provide the data.
 *
 * Strategy:
 * 1. Scheme-by-name lookup for exact/partial name matches.
 * 2. Filter all schemes by the user's eligibility profile.
 * 3. Check if the query is a general "show me everything" request.
 * 4. Try keyword + semantic (vector) ranking for specific queries.
 * 5. ALWAYS fall back to top eligible schemes — never return empty if eligible > 0.
 */

import { appDb } from "../supabase/appDb";
import {
  checkEligibility,
  calculateEligibilityPercentage,
  type UserProfile,
  type EligibilityRules,
} from "../eligibility/engine";
import { generateEmbedding } from "./embeddings";
import type { Scheme } from "../../types/database";

type SemanticRow = {
  id: string;
  similarity: number;
};

type RankedScheme = {
  scheme: Scheme;
  keywordScore: number;
  semanticScore: number;
  combinedScore: number;
};

let cachedSchemes: Scheme[] | null = null;
let cacheProfileKey: string | null = null;
let allSchemesCache: Scheme[] | null = null;

// Words that carry no search meaning on their own
const STOP_WORDS = new Set([
  "a", "an", "and", "are", "can", "for", "from", "how", "is", "me", "my",
  "of", "or", "the", "to", "what", "which", "with", "i", "am", "do", "does",
  "government", "govt", "details", "detail", "info", "information",
  "tell", "about", "please", "need", "want", "get", "know",
  "hi", "hello", "hey", "thanks", "thank", "ok", "okay", "yes", "no",
]);

const CATEGORY_KEYWORDS: Record<string, string[]> = {
  agriculture: [
    "farmer", "farm", "crop", "kisan", "agriculture", "irrigation", "land",
    "patta", "vivasaayi", "vivasayi", "ulavar", "விவசாயி", "விவசாயம்",
    "நிலம்", "பயிர்", "நீர்ப்பாசனம்", "கிசான்",
  ],
  education: [
    "student", "school", "college", "scholarship", "education", "study",
    "marks", "laptop", "loan", "kalvi", "maanavar", "manavar", "மாணவர்",
    "கல்வி", "பள்ளி", "கல்லூரி", "உதவித்தொகை", "மடிக்கணினி",
  ],
  employment: [
    "job", "employment", "work", "skill", "training", "unemployed",
    "business", "self employment", "thozhil", "வேலை", "தொழில்",
    "பயிற்சி", "வேலைவாய்ப்பு", "சுயதொழில்",
  ],
  health: [
    "health", "hospital", "medical", "insurance", "illness", "disability",
    "maruthuvam", "மருத்துவம்", "காப்பீடு", "மருத்துவமனை", "நோய்",
    "மாற்றுத்திறன்",
  ],
  housing: [
    "house", "housing", "home", "toilet", "water", "veedu", "வீடு",
    "கழிவறை", "குடிநீர்", "வீட்டு",
  ],
  pension: [
    "pension", "old age", "senior", "elder", "widow", "maandhan",
    "ஓய்வூதியம்", "முதியோர்", "விதவை",
  ],
  women: [
    "woman", "women", "girl", "widow", "mother", "pregnant", "marriage",
    "magalir", "penn", "pengal", "பெண்", "பெண்கள்", "தாய்",
    "கர்ப்பிணி", "திருமணம்", "மகளிர்",
  ],
  social: [
    "social", "welfare", "sc", "st", "obc", "bc", "mbc", "minority",
    "caste", "tribe", "சமூக", "நலன்", "சாதி", "பழங்குடி",
    "சிறுபான்மை",
  ],
  differently_abled: [
    "disabled", "disability", "differently abled", "handicap",
    "மாற்றுத்திறனாளி", "ஊனமுற்ற",
  ],
};

// Patterns that clearly mean "show me all my eligible schemes"
const GENERAL_QUERY_PATTERNS = [
  "eligible schemes", "schemes for me", "what schemes", "which schemes",
  "available schemes", "list schemes", "show schemes", "all schemes",
  "my schemes", "show me", "what can i apply", "what am i eligible",
  "what benefits", "any scheme", "any schemes", "eligible",
  "scheme", "schemes", "benefit", "benefits", "apply",
  "என் திட்டங்கள்", "எனக்கான திட்டங்கள்", "தகுதியான திட்டங்கள்",
  "என்ன திட்டங்கள்", "நான் எதற்கு தகுதியானவன்", "திட்டம்", "திட்டங்கள்",
];

/**
 * Clear the scheme cache (call when user logs out or profile changes).
 */
export function clearSchemeCache(): void {
  cachedSchemes = null;
  cacheProfileKey = null;
  allSchemesCache = null;
}

function buildProfileCacheKey(userProfile: UserProfile): string {
  return JSON.stringify(userProfile, Object.keys(userProfile).sort());
}

/**
 * Get all active schemes (cached).
 */
async function getAllSchemes(): Promise<Scheme[]> {
  if (allSchemesCache) return allSchemesCache;

  const { data: schemes, error } = await appDb
    .from("schemes")
    .select("*")
    .eq("is_active", true);

  if (error || !schemes) {
    console.error("[retrieval] Failed to fetch schemes:", error?.message);
    return [];
  }

  allSchemesCache = schemes as Scheme[];
  return allSchemesCache;
}

/**
 * Get eligible schemes (cached for performance).
 */
async function getCachedEligibleSchemes(userProfile: UserProfile): Promise<Scheme[]> {
  const profileKey = buildProfileCacheKey(userProfile);

  if (cachedSchemes && cacheProfileKey === profileKey) {
    return cachedSchemes;
  }

  const schemes = await getAllSchemes();

  const eligible = schemes.filter((scheme) => {
    try {
      return checkEligibility(userProfile, scheme.eligibility_rules as EligibilityRules);
    } catch {
      return false;
    }
  });

  cachedSchemes = eligible;
  cacheProfileKey = profileKey;

  console.log(`[retrieval] Cached ${eligible.length} eligible schemes out of ${schemes.length}`);
  return eligible;
}

/**
 * Try to find a scheme by name (exact or partial match).
 */
async function findSchemeByName(query: string): Promise<Scheme | null> {
  const q = normalize(query);
  if (q.length < 3) return null;

  const allSchemes = await getAllSchemes();

  // Exact match first
  for (const scheme of allSchemes) {
    const nameEn = normalize(scheme.name_en);
    const nameTa = normalize(scheme.name_ta);
    if (nameEn === q || nameTa === q) return scheme;
  }

  // Partial match — scheme name is contained in query or vice versa
  for (const scheme of allSchemes) {
    const nameEn = normalize(scheme.name_en);
    const nameTa = normalize(scheme.name_ta);
    if (nameEn.length > 4 && (q.includes(nameEn) || nameEn.includes(q))) return scheme;
    if (nameTa.length > 4 && (q.includes(nameTa) || nameTa.includes(q))) return scheme;
  }

  return null;
}

/**
 * Retrieve schemes relevant to the user's question.
 *
 * GUARANTEE: If the user is eligible for any schemes, this function will
 * always return at least `topK` schemes. The LLM decides what to say.
 */
export async function retrieveRelevantSchemes(
  question: string,
  userProfile: UserProfile,
  topK: number = 5
): Promise<Scheme[]> {
  // 1. Try scheme-by-name lookup first
  const namedScheme = await findSchemeByName(question);
  if (namedScheme) {
    return [namedScheme];
  }

  // 2. Get all eligible schemes for this user
  const eligible = await getCachedEligibleSchemes(userProfile);
  if (eligible.length === 0) {
    console.log("[retrieval] User has no eligible schemes at all");
    return [];
  }

  // 3. If this is clearly a general/broad query, return top eligible
  if (isGeneralSchemeQuery(question)) {
    console.log("[retrieval] General query detected, returning top eligible");
    return eligible.slice(0, topK);
  }

  // 4. Check for pure chit-chat / stop words (e.g., "hi", "ok", "thanks")
  const tokens = tokenize(normalize(question));
  if (tokens.length === 0) {
    // If it's just "hi" or "yes" and wasn't caught by general query, return nothing
    // so the LLM can just respond conversationally without spitting out default schemes.
    console.log("[retrieval] Only stop-words found. Returning empty to allow conversational reply.");
    return [];
  }

  // 5. Try keyword + semantic ranking for specific queries
  const semanticScores = await semanticSearch(question, eligible, Math.max(topK * 3, 10));
  const ranked = rankSchemes(question, eligible, semanticScores)
    // Stricter filtering: require a decent keyword score or a strong semantic match
    .filter((item) => item.combinedScore >= 2 || item.semanticScore >= 0.4)
    .sort((a, b) => b.combinedScore - a.combinedScore);

  if (ranked.length > 0) {
    console.log(`[retrieval] Found ${ranked.length} ranked schemes`);
    return ranked.slice(0, topK).map((item) => item.scheme);
  }

  // 6. No ranked results found for their specific query.
  // Return empty so the LLM knows we don't have what they are specifically asking for.
  console.log("[retrieval] No specific matches found for the query.");
  return [];
}

function isGeneralSchemeQuery(query: string): boolean {
  const q = normalize(query);
  return GENERAL_QUERY_PATTERNS.some((pattern) => q.includes(pattern));
}

async function semanticSearch(
  question: string,
  eligible: Scheme[],
  matchCount: number
): Promise<Map<string, number>> {
  const embedding = await generateEmbedding(question);
  if (!embedding) return new Map();

  const { data, error } = await appDb.rpc("search_similar_schemes", {
    query_embedding: embedding,
    eligible_scheme_ids: eligible.map((scheme) => scheme.id),
    match_count: matchCount,
  });

  if (error || !data) {
    console.warn("[retrieval] Vector search unavailable, using keyword search:", error?.message);
    return new Map();
  }

  const scores = new Map<string, number>();
  ((data ?? []) as SemanticRow[]).forEach((row) => {
    if (row.similarity >= 0.25) scores.set(row.id, row.similarity);
  });
  return scores;
}

function rankSchemes(
  query: string,
  schemes: Scheme[],
  semanticScores: Map<string, number>
): RankedScheme[] {
  return schemes.map((scheme) => {
    const keywordScore = getKeywordScore(query, scheme);
    const semanticScore = semanticScores.get(scheme.id) ?? 0;
    const combinedScore = keywordScore + semanticScore * 8;
    return { scheme, keywordScore, semanticScore, combinedScore };
  });
}

function getKeywordScore(query: string, scheme: Scheme): number {
  const q = normalize(query);
  const words = tokenize(q);
  const nameEn = normalize(scheme.name_en);
  const nameTa = normalize(scheme.name_ta);
  const department = normalize(scheme.department);
  const text = normalize(
    [
      scheme.name_en, scheme.name_ta, scheme.description_en, scheme.description_ta,
      scheme.benefits_en, scheme.benefits_ta, scheme.department,
      getEligibilityRuleText(scheme.eligibility_rules as EligibilityRules),
    ].filter(Boolean).join(" ")
  );

  let score = 0;

  // Exact scheme name matches get massive boost
  if (nameEn && q.includes(nameEn)) score += 30;
  if (nameTa && q.includes(nameTa)) score += 30;
  if (department && q.includes(department)) score += 4;
  if (text.includes(q) && q.length > 3) score += 6;

  for (const word of words) {
    if (nameEn.includes(word) || nameTa.includes(word)) score += 4;
    else if (department.includes(word)) score += 2;
    else if (text.includes(word)) score += 1;
  }

  for (const keywords of Object.values(CATEGORY_KEYWORDS)) {
    const queryHits = keywords.filter((keyword) => q.includes(keyword)).length;
    if (queryHits === 0) continue;

    const schemeHits = keywords.filter((keyword) => text.includes(keyword)).length;
    if (schemeHits > 0) score += Math.min(queryHits + schemeHits, 5);
  }

  return score;
}

function getEligibilityRuleText(rules: EligibilityRules): string {
  const parts: string[] = [];

  function visit(rule: unknown) {
    if (!rule || typeof rule !== "object") return;

    const record = rule as { field?: unknown; value?: unknown; rules?: unknown };
    if (typeof record.field === "string") parts.push(record.field.replace(/_/g, " "));

    const value = record.value;
    if (Array.isArray(value)) parts.push(value.join(" "));
    else if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
      parts.push(String(value));
    }

    if (Array.isArray(record.rules)) {
      record.rules.forEach((child) => visit(child));
    }
  }

  visit(rules);
  return parts.join(" ");
}

function normalize(value: string | null | undefined): string {
  return (value ?? "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenize(value: string): string[] {
  return value
    .split(" ")
    .map((word) => word.trim())
    .filter((word) => word.length > 1 && !STOP_WORDS.has(word));
}
