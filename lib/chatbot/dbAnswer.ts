/**
 * Database Answer Builder — 100% DB-grounded, zero hallucination
 *
 * Every answer is built strictly from database fields.
 * If the DB doesn't have the data, we say so explicitly.
 * Supports follow-up context via lastMentionedSchemes.
 */

import type { Scheme, SchemeDocument } from "../../types/database";
import {
  calculateEligibilityPercentage,
  type EligibilityRules,
  type UserProfile,
} from "../eligibility/engine";

type Language = "tamil" | "english";

type SchemeWithDocuments = Scheme & {
  documents?: SchemeDocument[];
};

// ─── Last-mentioned context for follow-ups ───
let lastMentionedSchemes: SchemeWithDocuments[] = [];

export function setLastMentionedSchemes(schemes: SchemeWithDocuments[]): void {
  lastMentionedSchemes = schemes;
}

export function getLastMentionedSchemes(): SchemeWithDocuments[] {
  return lastMentionedSchemes;
}

// ─── Helpers ───

function pick(lang: Language, en: string | null | undefined, ta: string | null | undefined) {
  if (lang === "tamil") return ta || en || "";
  return en || ta || "";
}

function schemeName(scheme: Scheme, lang: Language) {
  return pick(lang, scheme.name_en, scheme.name_ta) || scheme.name_en;
}

function eligibilityWarning(
  scheme: SchemeWithDocuments,
  profile: UserProfile,
  lang: Language
): string | null {
  try {
    const result = calculateEligibilityPercentage(
      profile,
      scheme.eligibility_rules as EligibilityRules
    );
    const missing = lang === "tamil" ? result.not_met_ta : result.not_met;
    if (result.percentage >= 100 && missing.length === 0) return null;

    const missingText =
      missing.length > 0
        ? missing.slice(0, 3).join(", ")
        : lang === "tamil"
          ? "சில நிபந்தனைகள் பொருந்தவில்லை"
          : "some criteria may not be met";

    return lang === "tamil"
      ? `கவனம்: ${schemeName(scheme, lang)} திட்டத்திற்கு உங்கள் தற்போதைய பொருத்தம் ${result.percentage}% மட்டுமே. பூர்த்தியாகாதவை: ${missingText}. விண்ணப்பிக்கும் முன் அருகிலுள்ள உதவி மையத்தில் உறுதிப்படுத்தவும்.`
      : `Note: Your current match for ${schemeName(scheme, lang)} is ${result.percentage}%. Missing criteria: ${missingText}. Please confirm with a help center before applying.`;
  } catch {
    return lang === "tamil"
      ? `கவனம்: ${schemeName(scheme, lang)} திட்டத்திற்கான தகுதியை கணக்கிட முடியவில்லை. விண்ணப்பிக்கும் முன் அதிகாரப்பூர்வமாக உறுதிப்படுத்தவும்.`
      : `Note: I could not calculate eligibility for ${schemeName(scheme, lang)}. Please confirm officially before applying.`;
  }
}

function noDataMsg(lang: Language, context?: string): string {
  const base =
    lang === "tamil"
      ? "இந்த தகவல் தரவுத்தளத்தில் கிடைக்கவில்லை."
      : "This information is not available in the database.";
  if (!context) return base;
  return lang === "tamil" ? `${context} — ${base}` : `${context} — ${base}`;
}

function noSchemeAdvice(lang: Language): string {
  return lang === "tamil"
    ? "\n\nஅதிகாரப்பூர்வ இணையதளங்களை பாருங்கள்: tn.gov.in, india.gov.in — புதிய திட்டங்கள் அறிமுகமாகலாம்."
    : "\n\nPlease check official portals for new schemes: tn.gov.in, india.gov.in — new schemes are added periodically.";
}

function noSchemeMsg(lang: Language): string {
  return lang === "tamil"
    ? "உங்கள் சுயவிவரத்தின் அடிப்படையில் தரவுத்தளத்தில் பொருந்தும் திட்டம் கிடைக்கவில்லை. வேறு விதமாக கேளுங்கள் அல்லது helpline-ஐ அழைக்கவும்." + noSchemeAdvice(lang)
    : "No matching scheme found in the database for your profile. Please try rephrasing or call the helpline." + noSchemeAdvice(lang);
}

// ─── Intent Detection (English + Tamil) ───

function isDocumentQuestion(q: string): boolean {
  return /document|certificate|proof|required|ஆவண|சான்று|தேவை|ஆதார|என்ன வேண்டும்|என்னென்ன/.test(q);
}

function isApplyQuestion(q: string): boolean {
  return /\bapply\b|application|link|url|how to get|எப்படி பெற|விண்ணப்ப|இணைப்பு|எப்படி விண்ணப்|எங்கே விண்ணப்/.test(
    q
  );
}

function isHelplineQuestion(q: string): boolean {
  return /helpline|phone|call|contact|number|தொலைபேசி|உதவி எண்|அழை|தொடர்பு/.test(q);
}

function isBenefitQuestion(q: string): boolean {
  return /benefit|amount|money|financial|how much|எவ்வளவு|பயன்|தொகை|நிதி|உதவி தொகை/.test(q);
}

function isEligibilityQuestion(q: string): boolean {
  return /eligible|eligibility|qualify|match|am i|can i|தகுதி|பொருத்தம்|நான் தகுதி|எனக்கு/.test(q);
}

function isDescriptionQuestion(q: string): boolean {
  return /\bwhat is\b|tell me about|describe|explain|details of|about this|என்ன திட்டம்|பற்றி சொல்|விவரம்|என்னென்ன திட்ட/.test(
    q
  );
}

function isDepartmentQuestion(q: string): boolean {
  return /department|ministry|which dept|எந்த துறை|அமைச்சகம்|துறை/.test(q);
}

function isDeadlineQuestion(q: string): boolean {
  return /deadline|last date|when|end date|closing|கடைசி தேதி|எப்போது|கடைசி நாள்/.test(q);
}

function isFollowUpQuestion(q: string): boolean {
  return /first one|second one|third|tell me more|more about|that one|முதல்|இரண்டாவது|மேலும்|அதைப் பற்றி/.test(
    q
  );
}

function isGreeting(q: string): boolean {
  return /^(hi|hello|hey|vanakkam|வணக்கம்|நல்ல|good morning|good evening)\b/i.test(q);
}

function isThankYou(q: string): boolean {
  return /thank|thanks|nandri|நன்றி/i.test(q);
}

// ─── Follow-up resolver ───

function resolveFollowUp(q: string, schemes: SchemeWithDocuments[]): SchemeWithDocuments[] {
  const ctx = lastMentionedSchemes;
  if (ctx.length === 0) return schemes;

  if (/first|முதல்|1st/.test(q) && ctx[0]) return [ctx[0]];
  if (/second|இரண்டாவது|2nd/.test(q) && ctx[1]) return [ctx[1]];
  if (/third|மூன்றாவது|3rd/.test(q) && ctx[2]) return [ctx[2]];
  if (/fourth|நான்காவது|4th/.test(q) && ctx[3]) return [ctx[3]];
  if (/fifth|ஐந்தாவது|5th/.test(q) && ctx[4]) return [ctx[4]];

  // "that one" / "more about" → use first from context
  if (/that|more|அதை/.test(q) && ctx[0]) return [ctx[0]];

  return schemes.length > 0 ? schemes : ctx;
}

// ─── Answer Builders ───

function buildEligibilityReason(
  scheme: SchemeWithDocuments,
  profile: UserProfile,
  lang: Language
): { reason: string; pct: number } {
  try {
    const result = calculateEligibilityPercentage(
      profile,
      scheme.eligibility_rules as EligibilityRules
    );
    const metList = lang === "tamil" ? result.met_ta : result.met;
    const notMetList = lang === "tamil" ? result.not_met_ta : result.not_met;

    let reason = "";
    if (result.percentage >= 100) {
      reason = lang === "tamil"
        ? `நீங்கள் முழுமையாக தகுதியானவர் (${result.percentage}%). பூர்த்தியான நிபந்தனைகள்: ${metList.join(", ")}`
        : `You are fully eligible (${result.percentage}% match). Met criteria: ${metList.join(", ")}`;
    } else if (result.percentage >= 70) {
      reason = lang === "tamil"
        ? `${result.percentage}% பொருத்தம். பூர்த்தியானவை: ${metList.join(", ")}. பூர்த்தியாகாதவை: ${notMetList.join(", ")}`
        : `${result.percentage}% match. Met: ${metList.join(", ")}. Missing: ${notMetList.join(", ")}`;
    } else {
      reason = lang === "tamil"
        ? `${result.percentage}% பொருத்தம் மட்டுமே. பூர்த்தியாகாதவை: ${notMetList.join(", ")}`
        : `Only ${result.percentage}% match. Missing criteria: ${notMetList.join(", ")}`;
    }
    return { reason, pct: result.percentage };
  } catch {
    return {
      reason: lang === "tamil" ? "தகுதியை கணக்கிட முடியவில்லை" : "Could not calculate eligibility",
      pct: 0,
    };
  }
}

function buildDocList(scheme: SchemeWithDocuments, lang: Language): string {
  const docs = (scheme.documents ?? []).slice(0, 6);
  if (docs.length === 0) {
    return lang === "tamil"
      ? "தரவுத்தளத்தில் ஆவண விவரம் இல்லை"
      : "Not specified in database";
  }
  return docs.map((d) => {
    const name = pick(lang, d.document_name_en, d.document_name_ta);
    const mandatory = d.is_mandatory
      ? lang === "tamil" ? "கட்டாயம்" : "Required"
      : lang === "tamil" ? "விருப்பம்" : "Optional";
    return `${name} (${mandatory})`;
  }).join(", ");
}

function listSchemes(schemes: SchemeWithDocuments[], profile: UserProfile, lang: Language): string {
  if (schemes.length === 0) return noSchemeMsg(lang);

  const intro =
    lang === "tamil"
      ? "தகுதியான திட்டங்கள்:"
      : "Eligible Schemes:";

  const rows = schemes.slice(0, 5).map((scheme, idx) => {
    const { reason } = buildEligibilityReason(scheme, profile, lang);
    const benefits = pick(lang, scheme.benefits_en, scheme.benefits_ta) || (lang === "tamil" ? "விவரம் இல்லை" : "Not specified");
    const docList = buildDocList(scheme, lang);

    if (lang === "tamil") {
      return `${idx + 1}. **${schemeName(scheme, lang)}**
   • தகுதி காரணம்: ${reason}
   • பயன்கள்: ${benefits}
   • தேவையான ஆவணங்கள்: ${docList}`;
    }
    return `${idx + 1}. **${schemeName(scheme, lang)}**
   • Eligibility Reason: ${reason}
   • Benefits: ${benefits}
   • Required Documents: ${docList}`;
  });

  lastMentionedSchemes = schemes.slice(0, 5);
  return [intro, "", ...rows].join("\n");
}

function descriptionAnswer(schemes: SchemeWithDocuments[], lang: Language): string {
  const scheme = schemes[0];
  if (!scheme) return noSchemeMsg(lang);

  const desc = pick(lang, scheme.description_en, scheme.description_ta);
  if (!desc) return noDataMsg(lang, schemeName(scheme, lang));

  const benefits = pick(lang, scheme.benefits_en, scheme.benefits_ta);
  const dept = scheme.department || "";
  const lines = [`📋 ${schemeName(scheme, lang)}`, desc];
  if (dept) lines.push(lang === "tamil" ? `துறை: ${dept}` : `Department: ${dept}`);
  if (benefits) lines.push(lang === "tamil" ? `பயன்: ${benefits}` : `Benefits: ${benefits}`);

  lastMentionedSchemes = [scheme];
  return lines.join("\n");
}

function documentsAnswer(schemes: SchemeWithDocuments[], lang: Language): string {
  if (schemes.length > 1) {
    const intro =
      lang === "tamil"
        ? "இந்த திட்டங்களுக்கு தரவுத்தளத்தில் உள்ள ஆவணங்கள்:"
        : "Documents listed in the database for the top matching schemes:";

    const rows = schemes.slice(0, 3).map((scheme, idx) => {
      const docs = (scheme.documents ?? []).slice(0, 4);
      const docText =
        docs.length > 0
          ? docs.map((doc) => pick(lang, doc.document_name_en, doc.document_name_ta)).join(", ")
          : lang === "tamil"
            ? "ஆவண விவரம் இல்லை"
            : "No document details listed";
      return `${idx + 1}. ${schemeName(scheme, lang)} — ${docText}`;
    });
    lastMentionedSchemes = schemes.slice(0, 3);
    return [intro, ...rows].join("\n");
  }

  const scheme = schemes[0];
  if (!scheme) return noSchemeMsg(lang);

  const docs = scheme.documents ?? [];
  if (docs.length === 0) {
    return lang === "tamil"
      ? `${schemeName(scheme, lang)} திட்டத்திற்கான ஆவண விவரம் தரவுத்தளத்தில் இல்லை.`
      : `The database does not list documents for ${schemeName(scheme, lang)}.`;
  }

  const lines = docs.map((doc, idx) => {
    const mandatory = doc.is_mandatory
      ? lang === "tamil"
        ? "கட்டாயம்"
        : "mandatory"
      : lang === "tamil"
        ? "விருப்பம்"
        : "optional";
    const note = pick(lang, doc.notes_en, doc.notes_ta);
    return `${idx + 1}. ${pick(lang, doc.document_name_en, doc.document_name_ta)} (${mandatory})${note ? ` — ${note}` : ""}`;
  });

  lastMentionedSchemes = [scheme];
  return [
    lang === "tamil"
      ? `${schemeName(scheme, lang)} திட்டத்திற்கு தரவுத்தளத்தில் உள்ள ஆவணங்கள்:`
      : `Documents listed in the database for ${schemeName(scheme, lang)}:`,
    ...lines,
  ].join("\n");
}

function applyAnswer(schemes: SchemeWithDocuments[], profile: UserProfile, lang: Language): string {
  if (schemes.length > 1) {
    const intro =
      lang === "tamil"
        ? "இந்த திட்டங்களுக்கான விண்ணப்ப இணைப்புகள்:"
        : "Application links for the top matching schemes:";
    const rows = schemes.slice(0, 3).map((scheme, idx) => {
      const link = scheme.apply_url || (lang === "tamil" ? "இணைப்பு இல்லை" : "No link listed");
      const warning = eligibilityWarning(scheme, profile, lang);
      return `${idx + 1}. ${schemeName(scheme, lang)} — ${link}${warning ? `\n   ${warning}` : ""}`;
    });
    lastMentionedSchemes = schemes.slice(0, 3);
    return [intro, ...rows].join("\n");
  }

  const scheme = schemes[0];
  if (!scheme) return noSchemeMsg(lang);
  const warning = eligibilityWarning(scheme, profile, lang);
  if (!scheme.apply_url) {
    const noLink =
      lang === "tamil"
        ? `${schemeName(scheme, lang)} திட்டத்திற்கு விண்ணப்ப இணைப்பு தரவுத்தளத்தில் இல்லை.`
        : `The database does not list an application link for ${schemeName(scheme, lang)}.`;
    return warning ? `${warning}\n${noLink}` : noLink;
  }
  lastMentionedSchemes = [scheme];
  const answer =
    lang === "tamil"
      ? `${schemeName(scheme, lang)} திட்டத்திற்கு விண்ணப்ப இணைப்பு: ${scheme.apply_url}`
      : `Application link for ${schemeName(scheme, lang)}: ${scheme.apply_url}`;
  return warning ? `${warning}\n${answer}` : answer;
}

function helplineAnswer(schemes: SchemeWithDocuments[], lang: Language): string {
  if (schemes.length > 1) {
    const intro =
      lang === "tamil"
        ? "இந்த திட்டங்களுக்கான உதவி எண்கள்:"
        : "Helplines for the top matching schemes:";
    const rows = schemes.slice(0, 3).map((scheme, idx) => {
      const phone =
        scheme.helpline_number || (lang === "tamil" ? "உதவி எண் இல்லை" : "No helpline listed");
      return `${idx + 1}. ${schemeName(scheme, lang)} — ${phone}`;
    });
    lastMentionedSchemes = schemes.slice(0, 3);
    return [intro, ...rows].join("\n");
  }

  const scheme = schemes[0];
  if (!scheme) return noSchemeMsg(lang);
  if (!scheme.helpline_number) {
    return lang === "tamil"
      ? `${schemeName(scheme, lang)} திட்டத்திற்கு உதவி எண் தரவுத்தளத்தில் இல்லை.`
      : `The database does not list a helpline for ${schemeName(scheme, lang)}.`;
  }
  lastMentionedSchemes = [scheme];
  return lang === "tamil"
    ? `${schemeName(scheme, lang)} திட்டத்தின் உதவி எண்: ${scheme.helpline_number}`
    : `Helpline for ${schemeName(scheme, lang)}: ${scheme.helpline_number}`;
}

function benefitsAnswer(schemes: SchemeWithDocuments[], lang: Language): string {
  if (schemes.length > 1) {
    const intro = lang === "tamil" ? "முக்கிய பயன்கள்:" : "Benefits for the top matching schemes:";
    const rows = schemes.slice(0, 3).map((scheme, idx) => {
      const benefits =
        pick(lang, scheme.benefits_en, scheme.benefits_ta) ||
        (lang === "tamil" ? "பயன் விவரம் இல்லை" : "No benefits listed");
      return `${idx + 1}. ${schemeName(scheme, lang)} — ${benefits}`;
    });
    lastMentionedSchemes = schemes.slice(0, 3);
    return [intro, ...rows].join("\n");
  }

  const scheme = schemes[0];
  if (!scheme) return noSchemeMsg(lang);
  const benefits = pick(lang, scheme.benefits_en, scheme.benefits_ta);
  if (!benefits) return noDataMsg(lang, schemeName(scheme, lang));
  lastMentionedSchemes = [scheme];
  return lang === "tamil"
    ? `${schemeName(scheme, lang)} திட்டத்தின் பயன்: ${benefits}`
    : `Benefit for ${schemeName(scheme, lang)}: ${benefits}`;
}

function eligibilityAnswer(
  schemes: SchemeWithDocuments[],
  profile: UserProfile,
  lang: Language
): string {
  if (schemes.length === 0) return noSchemeMsg(lang);

  if (schemes.length > 1) {
    const intro = lang === "tamil" ? "உங்கள் தகுதி நிலை:" : "Your eligibility status:";
    const rows = schemes.slice(0, 5).map((scheme, idx) => {
      const result = calculateEligibilityPercentage(
        profile,
        scheme.eligibility_rules as EligibilityRules
      );
      return `${idx + 1}. ${schemeName(scheme, lang)} — ${result.percentage}% ${lang === "tamil" ? "பொருத்தம்" : "match"}`;
    });
    lastMentionedSchemes = schemes.slice(0, 5);
    return [intro, ...rows].join("\n");
  }

  const scheme = schemes[0];
  const result = calculateEligibilityPercentage(
    profile,
    scheme.eligibility_rules as EligibilityRules
  );
  const met = lang === "tamil" ? result.met_ta : result.met;
  const notMet = lang === "tamil" ? result.not_met_ta : result.not_met;

  const lines = [
    lang === "tamil"
      ? `${schemeName(scheme, lang)} — ${result.percentage}% பொருத்தம்.`
      : `${schemeName(scheme, lang)} — ${result.percentage}% match.`,
  ];
  if (met.length > 0) {
    lines.push(
      lang === "tamil" ? `✅ பூர்த்தியானவை: ${met.join(", ")}` : `✅ Met: ${met.join(", ")}`
    );
  }
  if (notMet.length > 0) {
    lines.push(
      lang === "tamil"
        ? `❌ பூர்த்தியாகாதவை: ${notMet.join(", ")}`
        : `❌ Not met: ${notMet.join(", ")}`
    );
  }
  lastMentionedSchemes = [scheme];
  return lines.join("\n");
}

function departmentAnswer(schemes: SchemeWithDocuments[], lang: Language): string {
  const scheme = schemes[0];
  if (!scheme) return noSchemeMsg(lang);
  if (!scheme.department) return noDataMsg(lang, schemeName(scheme, lang));
  const launched =
    scheme.launched_by === "central"
      ? lang === "tamil"
        ? "மத்திய அரசு"
        : "Central Government"
      : lang === "tamil"
        ? "மாநில அரசு"
        : "State Government";
  lastMentionedSchemes = [scheme];
  return lang === "tamil"
    ? `${schemeName(scheme, lang)} — துறை: ${scheme.department} (${launched})`
    : `${schemeName(scheme, lang)} — Department: ${scheme.department} (${launched})`;
}

function deadlineAnswer(schemes: SchemeWithDocuments[], lang: Language): string {
  const scheme = schemes[0];
  if (!scheme) return noSchemeMsg(lang);
  if (!scheme.deadline) {
    return lang === "tamil"
      ? `${schemeName(scheme, lang)} திட்டத்திற்கு கடைசி தேதி தரவுத்தளத்தில் இல்லை. Helpline-ஐ அழைத்து உறுதிப்படுத்தவும்.`
      : `The database does not list a deadline for ${schemeName(scheme, lang)}. Please call the helpline to confirm.`;
  }
  lastMentionedSchemes = [scheme];
  return lang === "tamil"
    ? `${schemeName(scheme, lang)} — கடைசி தேதி: ${scheme.deadline}`
    : `${schemeName(scheme, lang)} — Deadline: ${scheme.deadline}`;
}

function schemeDetailAnswer(
  scheme: SchemeWithDocuments,
  profile: UserProfile,
  lang: Language
): string {
  const { reason, pct } = buildEligibilityReason(scheme, profile, lang);
  const desc = pick(lang, scheme.description_en, scheme.description_ta);
  const benefits = pick(lang, scheme.benefits_en, scheme.benefits_ta);
  const docs = (scheme.documents ?? []).slice(0, 6);

  // ── Structured scheme detail card ──
  const matchIcon = pct >= 100 ? "✅" : pct >= 70 ? "⚠️" : "❌";
  const lines = [`📋 **${schemeName(scheme, lang)}** ${matchIcon}`];

  if (desc) lines.push(`\n${desc}`);

  if (scheme.department) {
    lines.push(
      lang === "tamil" ? `\n🏛️ துறை: ${scheme.department}` : `\n🏛️ Department: ${scheme.department}`
    );
  }

  // Eligibility Reason
  lines.push(
    lang === "tamil"
      ? `\n**தகுதி காரணம்:** ${reason}`
      : `\n**Eligibility Reason:** ${reason}`
  );

  // Benefits
  if (benefits) {
    lines.push(
      lang === "tamil" ? `\n**பயன்கள்:** ${benefits}` : `\n**Benefits:** ${benefits}`
    );
  }

  // Required Documents
  if (docs.length > 0) {
    const docLines = docs.map((d) => {
      const docName = pick(lang, d.document_name_en, d.document_name_ta);
      const mandatory = d.is_mandatory
        ? lang === "tamil" ? "கட்டாயம்" : "Required"
        : lang === "tamil" ? "விருப்பம்" : "Optional";
      const note = pick(lang, d.notes_en, d.notes_ta);
      return `  - ${docName} (${mandatory})${note ? ` — ${note}` : ""}`;
    });
    lines.push(
      lang === "tamil"
        ? `\n**தேவையான ஆவணங்கள்:**\n${docLines.join("\n")}`
        : `\n**Required Documents:**\n${docLines.join("\n")}`
    );
  } else {
    lines.push(
      lang === "tamil"
        ? `\n**தேவையான ஆவணங்கள்:** தரவுத்தளத்தில் ஆவண விவரம் இல்லை`
        : `\n**Required Documents:** Not specified in database`
    );
  }

  // Apply link
  if (scheme.apply_url) {
    lines.push(
      lang === "tamil"
        ? `\n🔗 விண்ணப்ப இணைப்பு: ${scheme.apply_url}`
        : `\n🔗 Apply: ${scheme.apply_url}`
    );
  }

  // Helpline
  if (scheme.helpline_number) {
    lines.push(
      lang === "tamil"
        ? `📞 உதவி எண்: ${scheme.helpline_number}`
        : `📞 Helpline: ${scheme.helpline_number}`
    );
  }

  // Deadline
  if (scheme.deadline) {
    lines.push(
      lang === "tamil" ? `📅 கடைசி தேதி: ${scheme.deadline}` : `📅 Deadline: ${scheme.deadline}`
    );
  }

  // Warning for partial eligibility
  const warning = eligibilityWarning(scheme, profile, lang);
  if (warning) lines.push(`\n${warning}`);

  lastMentionedSchemes = [scheme];
  return lines.join("\n");
}

function greetingAnswer(lang: Language): string {
  return lang === "tamil"
    ? "வணக்கம்! 😊 நான் நம்ம உதவியாளர் — \"நம்ம திட்டம்\" செயலியின் AI உதவியாளர். மத்திய மற்றும் மாநில அரசு நல திட்டங்களில் உங்கள் தகுதியை கண்டறிந்து, பொருத்தமான திட்டங்களை பரிந்துரைக்க நான் இங்கே இருக்கிறேன்.\n\nஎனக்கு உங்கள் சுயவிவரம் தெரியும் — நேரடியாக \"என் தகுதியான திட்டங்கள் என்ன?\" என்று கேளுங்கள்!"
    : "Hello! 😊 I'm Namma Helper — your AI assistant for the Namma Thittam app. I help you find suitable Central and State Government welfare schemes based on your eligibility.\n\nI already have your profile — just ask \"What schemes am I eligible for?\" to get started!";
}

function thankYouAnswer(lang: Language): string {
  return lang === "tamil"
    ? "நன்றி! 😊 வேறு திட்டங்கள் பற்றி அல்லது ஆவணங்கள், பயன்கள், விண்ணப்ப முறை பற்றி கேள்விகள் இருந்தால் தாராளமாக கேளுங்கள்."
    : "You're welcome! 😊 Feel free to ask about more schemes, required documents, benefits, or how to apply.";
}

function fallbackAnswer(lang: Language): string {
  return lang === "tamil"
    ? "நான் அரசு நல திட்டங்கள் மற்றும் தகுதி தகவல்களில் மட்டுமே உதவ முடியும்.\n\nநீங்கள் கேட்கலாம்:\n• என் தகுதியான திட்டங்கள் என்ன?\n• ஆவணங்கள் என்ன தேவை?\n• எப்படி விண்ணப்பிப்பது?\n• பயன்கள் என்ன?\n• உதவி எண் என்ன?"
    : "I can only assist with government welfare schemes and eligibility information.\n\nYou can ask:\n• What schemes am I eligible for?\n• What documents are needed?\n• How to apply?\n• What are the benefits?\n• What is the helpline number?";
}

// ─── Main Entry Point ───

export function buildDatabaseAnswer(
  question: string,
  schemes: SchemeWithDocuments[],
  profile: UserProfile,
  language: Language
): string {
  const q = question.toLowerCase().trim();

  // Greetings & thanks (no DB needed)
  if (isGreeting(q)) return greetingAnswer(language);
  if (isThankYou(q)) return thankYouAnswer(language);

  // Follow-up resolution
  const resolved = isFollowUpQuestion(q) ? resolveFollowUp(q, schemes) : schemes;

  // If follow-up asks for detail about a specific scheme
  if (isFollowUpQuestion(q) && resolved.length === 1) {
    return schemeDetailAnswer(resolved[0], profile, language);
  }

  // Intent-based routing (most specific first)
  if (isDocumentQuestion(q)) return documentsAnswer(resolved, language);
  if (isApplyQuestion(q)) return applyAnswer(resolved, profile, language);
  if (isHelplineQuestion(q)) return helplineAnswer(resolved, language);
  if (isBenefitQuestion(q)) return benefitsAnswer(resolved, language);
  if (isDeadlineQuestion(q)) return deadlineAnswer(resolved, language);
  if (isDepartmentQuestion(q)) return departmentAnswer(resolved, language);
  if (isEligibilityQuestion(q)) return eligibilityAnswer(resolved, profile, language);
  if (isDescriptionQuestion(q)) return descriptionAnswer(resolved, language);

  // Single scheme with no specific intent → full detail card
  if (resolved.length === 1) {
    return schemeDetailAnswer(resolved[0], profile, language);
  }

  // Multiple schemes or general query → list
  if (resolved.length > 0) {
    return listSchemes(resolved, profile, language);
  }

  // No schemes matched and no clear intent
  return fallbackAnswer(language);
}
