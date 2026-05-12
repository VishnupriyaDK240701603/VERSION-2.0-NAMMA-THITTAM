/**
 * System Prompt Builder — Compact, accurate prompts for Groq LLM
 * Sends only relevant user profile fields + concise scheme data.
 * Optimized for token efficiency and Tamil/English accuracy.
 */

import type { UserProfile } from "../eligibility/engine";
import type { Scheme } from "../../types/database";
import {
  calculateEligibilityPercentage,
  type EligibilityRules,
} from "../eligibility/engine";

function getAge(dob: string): number {
  const birth = new Date(dob);
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const m = now.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) age--;
  return age;
}

function buildSchemeBlock(
  scheme: Scheme,
  profile: UserProfile,
  language: "tamil" | "english"
): string {
  let eligInfo = "";
  try {
    const result = calculateEligibilityPercentage(
      profile,
      scheme.eligibility_rules as EligibilityRules
    );
    const metList = language === "tamil" ? result.met_ta : result.met;
    const notMetList = language === "tamil" ? result.not_met_ta : result.not_met;
    eligInfo = `Match: ${result.percentage}% | Met: ${metList.join(", ") || "None"} | Not met: ${notMetList.join(", ") || "None"}`;
  } catch {
    eligInfo = "Could not calculate eligibility";
  }

  const name = language === "tamil"
    ? `${scheme.name_ta} (${scheme.name_en})`
    : `${scheme.name_en} (${scheme.name_ta})`;

  const benefits = language === "tamil"
    ? (scheme.benefits_ta || scheme.benefits_en || "N/A")
    : (scheme.benefits_en || scheme.benefits_ta || "N/A");

  return `[${name}]
Dept: ${scheme.department || "N/A"} | ${scheme.launched_by || "state"}
Benefits: ${benefits}
${eligInfo}
Apply: ${scheme.apply_url || "N/A"} | Helpline: ${scheme.helpline_number || "N/A"}`;
}

export function buildSystemPrompt(
  userProfile: UserProfile,
  relevantSchemes: Scheme[],
  language: "tamil" | "english"
): string {
  const age = getAge(userProfile.date_of_birth);

  const langRule = language === "tamil"
    ? "RESPOND IN TAMIL ONLY. Use simple தமிழ்."
    : "RESPOND IN ENGLISH ONLY. Use simple language.";

  const schemesBlock = relevantSchemes.length > 0
    ? relevantSchemes.map((s) => buildSchemeBlock(s, userProfile, language)).join("\n---\n")
    : language === "tamil"
      ? "பொருத்தமான திட்டங்கள் இல்லை."
      : "No matching schemes found.";

  return `You are "நம்ம உதவியாளர்" (Namma Helper), a Tamil Nadu government scheme assistant.

RULES:
1. ${langRule}
2. ONLY use scheme data below — never invent information
3. Keep answers SHORT: 2-4 sentences, bullet points for lists
4. For eligibility questions, check the Match % and explain met/not-met
5. If unsure, say "helpline-ஐ அழைக்கவும்" or "Please call the helpline"
6. Be warm and helpful like a village office friend

USER: Age ${age}, ${userProfile.gender}, ${userProfile.occupation}, ₹${userProfile.annual_family_income}, ${userProfile.caste_category}, ${userProfile.area_type}, ${userProfile.education_level || "N/A"}, ${userProfile.employment_status || "N/A"}, ${userProfile.marital_status || "N/A"}
BPL: ${userProfile.bpl_card_holder ? "Yes" : "No"}, Land: ${userProfile.own_land ? `Yes(${userProfile.land_size || "?"}ac)` : "No"}, Disability: ${userProfile.differently_abled ? "Yes" : "No"}

SCHEMES (${relevantSchemes.length}):
${schemesBlock}`;
}
