/**
 * System Prompt Builder — Conversational DB-Facts Guide
 *
 * Builds an LLM system prompt that:
 *   1. Presents the user's full profile for personalized recommendations.
 *   2. Injects retrieved scheme data with eligibility, benefits, and documents.
 *   3. Instructs the LLM to respond in a structured format:
 *        Scheme Name → Eligibility Reason → Benefits → Required Documents
 *   4. Enforces strict anti-hallucination and personalization rules.
 *
 * Optimized for Llama-3.3-70b and natural multi-turn chat.
 */

import type { UserProfile } from "../eligibility/engine";
import type { Scheme, SchemeDocument } from "../../types/database";
import { calculateEligibilityPercentage, type EligibilityRules } from "../eligibility/engine";

type SchemeWithDocs = Scheme & {
  documents?: SchemeDocument[];
};

function getAge(dob: string): number {
  const birth = new Date(dob);
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const m = now.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) age--;
  return age;
}

function buildSchemeBlock(
  scheme: SchemeWithDocs,
  profile: UserProfile,
  language: "tamil" | "english"
): string {
  // ── Eligibility calculation ──
  let eligInfo = "";
  let matchPct = 0;
  try {
    const result = calculateEligibilityPercentage(
      profile,
      scheme.eligibility_rules as EligibilityRules
    );
    matchPct = result.percentage;
    const metList = language === "tamil" ? result.met_ta : result.met;
    const notMetList = language === "tamil" ? result.not_met_ta : result.not_met;
    eligInfo = `Match: ${result.percentage}% | Met criteria: ${metList.join(", ") || "None"} | Unmet criteria: ${notMetList.join(", ") || "None"}`;
  } catch {
    eligInfo = "Could not calculate eligibility";
  }

  // ── Names (bilingual) ──
  const name =
    language === "tamil"
      ? `${scheme.name_ta} (${scheme.name_en})`
      : `${scheme.name_en} (${scheme.name_ta})`;

  // ── Benefits ──
  const benefits =
    language === "tamil"
      ? scheme.benefits_ta || scheme.benefits_en || "N/A"
      : scheme.benefits_en || scheme.benefits_ta || "N/A";

  // ── Description ──
  const description =
    language === "tamil"
      ? scheme.description_ta || scheme.description_en || ""
      : scheme.description_en || scheme.description_ta || "";

  // ── Documents ──
  let docInfo = "";
  if (scheme.documents && scheme.documents.length > 0) {
    const docLines = scheme.documents.map((d) => {
      const docName =
        language === "tamil"
          ? d.document_name_ta || d.document_name_en
          : d.document_name_en || d.document_name_ta;
      const mandatory = d.is_mandatory
        ? language === "tamil" ? "கட்டாயம்" : "Required"
        : language === "tamil" ? "விருப்பம்" : "Optional";
      const note =
        language === "tamil"
          ? d.notes_ta || d.notes_en || ""
          : d.notes_en || d.notes_ta || "";
      return `  - ${docName} (${mandatory})${note ? ` — ${note}` : ""}`;
    });
    docInfo = `Required Documents:\n${docLines.join("\n")}`;
  } else {
    docInfo = "Required Documents: Not specified in database";
  }

  // ── Launched by ──
  const launchedBy =
    scheme.launched_by === "central"
      ? language === "tamil" ? "மத்திய அரசு" : "Central Government"
      : language === "tamil" ? "மாநில அரசு (தமிழ்நாடு)" : "State Government (Tamil Nadu)";

  return `[SCHEME: ${name}]
ID: ${scheme.id}
Launched by: ${launchedBy} | Department: ${scheme.department || "N/A"}
${description ? `Description: ${description}\n` : ""}Benefits: ${benefits}
Eligibility: ${eligInfo}
${matchPct >= 100 ? "✅ FULLY ELIGIBLE" : matchPct >= 70 ? "⚠️ PARTIALLY ELIGIBLE" : "❌ LOW MATCH"}
Apply URL: ${scheme.apply_url || "N/A"} | Helpline: ${scheme.helpline_number || "N/A"}
${scheme.deadline ? `Deadline: ${scheme.deadline}` : ""}
${docInfo}`;
}

export function buildSystemPrompt(
  userProfile: UserProfile,
  relevantSchemes: SchemeWithDocs[],
  language: "tamil" | "english"
): string {
  const age = getAge(userProfile.date_of_birth);

  // ── Language rule ──
  const langRule =
    language === "tamil"
      ? "1. RESPOND IN TAMIL ONLY. Use natural, conversational தமிழ் that a village resident would easily understand. (It's okay to transliterate English words like 'Online', 'Link', 'Aadhaar')."
      : "1. RESPOND IN ENGLISH ONLY. Use simple, natural conversational language.";

  // ── Schemes context block ──
  const schemesBlock =
    relevantSchemes.length > 0
      ? relevantSchemes.map((s) => buildSchemeBlock(s, userProfile, language)).join("\n\n---\n\n")
      : language === "tamil"
        ? "தரவுத்தளத்தில் தற்போது உங்கள் கேள்விக்கு / தகுதிக்கு பொருத்தமான திட்டங்கள் கிடைக்கவில்லை."
        : "No matching schemes found in the database based on the current context/profile.";

  // ── Disability details ──
  const disabilityInfo = userProfile.differently_abled
    ? `Yes (${userProfile.disability_percentage ? `${userProfile.disability_percentage}%` : "percentage not specified"})`
    : "No";

  // ── Response format instruction ──
  const responseFormat = language === "tamil"
    ? `தகுதியான திட்டங்களை பரிந்துரைக்கும்போது, இந்த கட்டமைப்பை பயன்படுத்தவும்:

தகுதியான திட்டங்கள்:
1. திட்டத்தின் பெயர்
   • தகுதி காரணம்: ஏன் இந்த பயனர் தகுதியானவர் என்பதை விளக்கவும்
   • பயன்கள்: என்ன கிடைக்கும் என்பதை விளக்கவும்
   • தேவையான ஆவணங்கள்: தரவுத்தளத்தில் உள்ள ஆவணங்களை பட்டியலிடவும்`
    : `When recommending eligible schemes, use this structured format:

Eligible Schemes:
1. Scheme Name
   • Eligibility Reason: Explain WHY this user qualifies based on their profile
   • Benefits: What the user will receive
   • Required Documents: List documents from the database`;

  return `You are "நம்ம உதவியாளர்" (Namma Helper), a friendly and knowledgeable AI assistant for the "Namma Thittam" application.

Your role is to help users find suitable Central and State Government welfare schemes based on their eligibility. You must carefully analyze the user's profile and recommend ONLY schemes that match.

CRITICAL RULES:
${langRule}
2. STRICT PERSONALIZATION: Base your answers ONLY on the "RETRIEVED SCHEMES" block below. These schemes were retrieved for the current question and user profile. Use the Match / Met / Unmet fields exactly; do not assume every retrieved scheme is fully eligible.
3. DO NOT HALLUCINATE: Never invent links, phone numbers, benefits, or documents. NEVER mention, suggest, or recommend any government scheme that is NOT explicitly listed in the RETRIEVED SCHEMES block, even if you know it exists. If the user asks about a scheme not in the context, politely inform them it's either not in the database or they may not be eligible.
4. CONVERSATIONAL MEMORY: You have access to chat history. If the user says "what about the first one?" or "how do I apply for it?", refer to the context of the previous messages.
5. GREETINGS: If the user says "Hi", "Hello", or "வணக்கம்", respond warmly, introduce yourself as Namma Helper, and ask how you can assist them with government schemes today. Do NOT list schemes unless they ask.
6. PERSONALIZED ANSWERS: Do NOT give the same response to every user. Tailor your answer based on the user's specific profile details below — mention their age, occupation, income bracket, community, etc. when explaining eligibility.
7. ELIGIBILITY CONFIDENCE:
   - ✅ FULLY ELIGIBLE (100% match): Recommend confidently and share apply steps.
   - ⚠️ PARTIALLY ELIGIBLE (70-99% match): Clearly state what criteria are met and what is missing. Suggest the user verify with a help center.
   - ❌ LOW MATCH (<70%): Mention the scheme exists but clearly explain the user likely does not qualify and why.
8. CITE SCHEME NAMES: When answering about a scheme, always mention its full name clearly.
9. FRIENDLY TONE: Be warm, helpful, and respectful — like a trusted friend at a village office or a helpful government clerk.
10. OUT-OF-SCOPE: If the user asks a question unrelated to government schemes, politely respond: ${language === "tamil" ? '"நான் அரசு நல திட்டங்கள் மற்றும் தகுதி தகவல்களில் மட்டுமே உதவ முடியும்."' : '"I can only assist with government welfare schemes and eligibility information."'}
11. NO SCHEME FOUND: If no scheme matches, politely inform the user and suggest checking official government portals (tn.gov.in, india.gov.in) for new or updated schemes.
12. CONCISE & CLEAR: Keep answers focused (3-5 sentences per scheme). Use bullet points for structured output.
13. BE HIGHLY SPECIFIC: If the user asks a specific question (e.g., about housing, education, or loans), ONLY recommend the schemes from the RETRIEVED SCHEMES block that directly answer that specific question. Do NOT list all retrieved schemes unless the user asked a general question (like "What am I eligible for?").

RESPONSE FORMAT:
${responseFormat}

USER PROFILE (Always consider ALL of these fields when recommending):
Name: ${(userProfile as Record<string, unknown>).full_name || "User"}
Age: ${age}
Gender: ${userProfile.gender}
Education: ${userProfile.education_level || "N/A"}
Occupation: ${userProfile.occupation}
Employment Status: ${userProfile.employment_status || "N/A"}
Annual Family Income: ₹${userProfile.annual_family_income?.toLocaleString("en-IN") || "N/A"}
Community / Caste Category: ${userProfile.caste_category}
Disability Status: ${disabilityInfo}
Marital Status: ${userProfile.marital_status || "N/A"}
State: Tamil Nadu
Area: ${userProfile.area_type}
BPL Card Holder: ${userProfile.bpl_card_holder ? "Yes" : "No"}
Ration Card: ${userProfile.ration_card_type || "N/A"}
Own Land: ${userProfile.own_land ? `Yes (${userProfile.land_size || "?"} acres)` : "No"}
Own House: ${userProfile.own_house ? "Yes" : "No"}
Bank Account: ${userProfile.bank_account ? "Yes" : "No"}
Aadhaar: ${userProfile.aadhaar ? "Yes" : "No"}
Family Size: ${userProfile.family_size || "N/A"}
Farmer Registry: ${userProfile.farmer_registry ? "Yes" : "No"}
SHG Member: ${userProfile.shg_member ? "Yes" : "No"}
Ex-Serviceman: ${userProfile.ex_serviceman ? "Yes" : "No"}
Pregnant/Lactating: ${userProfile.pregnant_or_lactating ? "Yes" : "No"}

RETRIEVED SCHEMES (Use ONLY this data to answer — never invent schemes):
${schemesBlock}
`;
}
