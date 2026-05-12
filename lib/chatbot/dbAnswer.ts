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

function pick(language: Language, en: string | null | undefined, ta: string | null | undefined) {
  if (language === "tamil") return ta || en || "";
  return en || ta || "";
}

function schemeName(scheme: Scheme, language: Language) {
  return pick(language, scheme.name_en, scheme.name_ta) || scheme.name_en;
}

function isDocumentQuestion(question: string) {
  const q = question.toLowerCase();
  return [
    "document",
    "certificate",
    "proof",
    "need",
    "required",
    "ஆவண",
    "சான்று",
    "தேவை",
  ].some((word) => q.includes(word));
}

function isApplyQuestion(question: string) {
  const q = question.toLowerCase();
  return ["apply", "application", "link", "url", "விண்ணப்ப", "இணைப்பு"].some((word) =>
    q.includes(word)
  );
}

function isHelplineQuestion(question: string) {
  const q = question.toLowerCase();
  return ["helpline", "phone", "call", "contact", "தொலைபேசி", "உதவி", "அழை"].some((word) =>
    q.includes(word)
  );
}

function isBenefitQuestion(question: string) {
  const q = question.toLowerCase();
  return ["benefit", "amount", "money", "get", "பயன்", "தொகை", "உதவி"].some((word) =>
    q.includes(word)
  );
}

function isEligibilityQuestion(question: string) {
  const q = question.toLowerCase();
  return ["eligible", "qualify", "match", "தகுதி", "பொருத்தம்"].some((word) => q.includes(word));
}

function listSchemes(schemes: SchemeWithDocuments[], profile: UserProfile, language: Language) {
  if (schemes.length === 0) {
    return language === "tamil"
      ? "உங்கள் கேள்விக்கு பொருந்தும் திட்ட விவரம் தரவுத்தளத்தில் கிடைக்கவில்லை."
      : "I could not find a matching scheme in the database for your question.";
  }

  const intro =
    language === "tamil"
      ? "தரவுத்தளத்தின் அடிப்படையில் பொருந்தும் திட்டங்கள்:"
      : "Based on the database, these schemes match:";

  const rows = schemes.slice(0, 5).map((scheme, idx) => {
    const result = calculateEligibilityPercentage(
      profile,
      scheme.eligibility_rules as EligibilityRules
    );
    return `${idx + 1}. ${schemeName(scheme, language)} - ${result.percentage}% ${
      language === "tamil" ? "பொருத்தம்" : "match"
    }`;
  });

  return [intro, ...rows].join("\n");
}

function documentsAnswer(schemes: SchemeWithDocuments[], language: Language) {
  const scheme = schemes[0];
  if (!scheme) {
    return language === "tamil"
      ? "இந்த கேள்விக்கு பொருந்தும் திட்டம் தரவுத்தளத்தில் கிடைக்கவில்லை."
      : "I could not find a matching scheme in the database.";
  }

  const docs = scheme.documents ?? [];
  if (docs.length === 0) {
    return language === "tamil"
      ? `${schemeName(scheme, language)} திட்டத்திற்கான ஆவண விவரம் தரவுத்தளத்தில் இல்லை.`
      : `The database does not list documents for ${schemeName(scheme, language)}.`;
  }

  const lines = docs.map((doc, idx) => {
    const mandatory = doc.is_mandatory
      ? language === "tamil"
        ? "கட்டாயம்"
        : "mandatory"
      : language === "tamil"
        ? "விருப்பம்"
        : "optional";
    const note = pick(language, doc.notes_en, doc.notes_ta);
    return `${idx + 1}. ${pick(language, doc.document_name_en, doc.document_name_ta)} (${mandatory})${
      note ? ` - ${note}` : ""
    }`;
  });

  return [
    language === "tamil"
      ? `${schemeName(scheme, language)} திட்டத்திற்கு தரவுத்தளத்தில் உள்ள ஆவணங்கள்:`
      : `Documents listed in the database for ${schemeName(scheme, language)}:`,
    ...lines,
  ].join("\n");
}

function applyAnswer(schemes: SchemeWithDocuments[], language: Language) {
  const scheme = schemes[0];
  if (!scheme) {
    return language === "tamil"
      ? "விண்ணப்ப இணைப்பு தரவுத்தளத்தில் கிடைக்கவில்லை."
      : "I could not find an application link in the database.";
  }

  if (!scheme.apply_url) {
    return language === "tamil"
      ? `${schemeName(scheme, language)} திட்டத்திற்கு விண்ணப்ப இணைப்பு தரவுத்தளத்தில் இல்லை.`
      : `The database does not list an application link for ${schemeName(scheme, language)}.`;
  }

  return language === "tamil"
    ? `${schemeName(scheme, language)} திட்டத்திற்கு விண்ணப்ப இணைப்பு: ${scheme.apply_url}`
    : `Application link for ${schemeName(scheme, language)}: ${scheme.apply_url}`;
}

function helplineAnswer(schemes: SchemeWithDocuments[], language: Language) {
  const scheme = schemes[0];
  if (!scheme) {
    return language === "tamil"
      ? "உதவி எண் தரவுத்தளத்தில் கிடைக்கவில்லை."
      : "I could not find a helpline in the database.";
  }

  if (!scheme.helpline_number) {
    return language === "tamil"
      ? `${schemeName(scheme, language)} திட்டத்திற்கு உதவி எண் தரவுத்தளத்தில் இல்லை.`
      : `The database does not list a helpline for ${schemeName(scheme, language)}.`;
  }

  return language === "tamil"
    ? `${schemeName(scheme, language)} திட்டத்தின் உதவி எண்: ${scheme.helpline_number}`
    : `Helpline for ${schemeName(scheme, language)}: ${scheme.helpline_number}`;
}

function benefitsAnswer(schemes: SchemeWithDocuments[], language: Language) {
  const scheme = schemes[0];
  if (!scheme) {
    return language === "tamil"
      ? "பயன் விவரம் தரவுத்தளத்தில் கிடைக்கவில்லை."
      : "I could not find benefit details in the database.";
  }

  const benefits = pick(language, scheme.benefits_en, scheme.benefits_ta);
  if (!benefits) {
    return language === "tamil"
      ? `${schemeName(scheme, language)} திட்டத்தின் பயன் விவரம் தரவுத்தளத்தில் இல்லை.`
      : `The database does not list benefits for ${schemeName(scheme, language)}.`;
  }

  return language === "tamil"
    ? `${schemeName(scheme, language)} திட்டத்தின் பயன்: ${benefits}`
    : `Benefit for ${schemeName(scheme, language)}: ${benefits}`;
}

function eligibilityAnswer(
  schemes: SchemeWithDocuments[],
  profile: UserProfile,
  language: Language
) {
  const scheme = schemes[0];
  if (!scheme) return listSchemes(schemes, profile, language);

  const result = calculateEligibilityPercentage(profile, scheme.eligibility_rules as EligibilityRules);
  const met = language === "tamil" ? result.met_ta : result.met;
  const notMet = language === "tamil" ? result.not_met_ta : result.not_met;

  const lines = [
    language === "tamil"
      ? `${schemeName(scheme, language)} - ${result.percentage}% பொருத்தம்.`
      : `${schemeName(scheme, language)} - ${result.percentage}% match.`,
  ];

  if (met.length > 0) {
    lines.push(
      language === "tamil"
        ? `பூர்த்தியானவை: ${met.slice(0, 3).join(", ")}`
        : `Met: ${met.slice(0, 3).join(", ")}`
    );
  }
  if (notMet.length > 0) {
    lines.push(
      language === "tamil"
        ? `பூர்த்தியாகாதவை: ${notMet.slice(0, 3).join(", ")}`
        : `Not met: ${notMet.slice(0, 3).join(", ")}`
    );
  }

  return lines.join("\n");
}

export function buildDatabaseAnswer(
  question: string,
  schemes: SchemeWithDocuments[],
  profile: UserProfile,
  language: Language
): string {
  if (isDocumentQuestion(question)) return documentsAnswer(schemes, language);
  if (isApplyQuestion(question)) return applyAnswer(schemes, language);
  if (isHelplineQuestion(question)) return helplineAnswer(schemes, language);
  if (isBenefitQuestion(question)) return benefitsAnswer(schemes, language);
  if (isEligibilityQuestion(question)) return eligibilityAnswer(schemes, profile, language);
  return listSchemes(schemes, profile, language);
}
