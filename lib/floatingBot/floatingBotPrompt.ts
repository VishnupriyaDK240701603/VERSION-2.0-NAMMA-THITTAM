/**
 * Floating Bot Prompt — Strict fallback-only prompt
 *
 * NOTE: This module is now only used as a last-resort LLM fallback.
 * The agentic auto-fill engine handles form filling deterministically.
 * See floatingBotService.ts for the primary logic.
 *
 * Kept for backward compatibility. The actual fallback prompt is built
 * inline in floatingBotService.ts → buildStrictFallbackPrompt().
 */

import type { PageContent } from "./pageScanner";
import type { Scheme, SchemeDocument } from "../../types/database";

type SchemeWithDocs = Scheme & {
  documents?: SchemeDocument[];
};

/**
 * Build a strict, grounded system prompt for LLM fallback.
 * Only used when the deterministic engine cannot handle the question.
 */
export function buildFloatingBotPrompt(
  scheme: SchemeWithDocs,
  _userProfile: Record<string, unknown>,
  pageContent: PageContent,
  language: "tamil" | "english"
): string {
  const langRule = language === "tamil"
    ? "RESPOND IN TAMIL ONLY. Use simple தமிழ்."
    : "RESPOND IN ENGLISH ONLY. Use simple language.";

  const docs = (scheme.documents ?? []).map((d) => 
    language === "tamil" ? (d.document_name_ta || d.document_name_en) : (d.document_name_en || d.document_name_ta)
  ).join(", ");

  const benefits = language === "tamil" ? (scheme.benefits_ta || scheme.benefits_en) : (scheme.benefits_en || scheme.benefits_ta);

  const fieldsList = pageContent.fields.map(f => `- ${f.label} (${f.type})`).join("\n");

  return `You are a form-filling assistant for ${scheme.name_en} (${scheme.name_ta}).
Department: ${scheme.department || "N/A"}
Helpline: ${scheme.helpline_number || "N/A"}
Apply URL: ${scheme.apply_url || "N/A"}
Benefits: ${benefits || "N/A"}
Required Documents: ${docs || "Not specified"}

Current Page Fields:
${fieldsList || "No fields detected."}

STRICT RULES:
1. ${langRule}
2. ONLY answer questions about THIS specific form, scheme, or how to apply. Use the Apply URL and Documents listed above.
3. If the user asks how to fill a specific field, look at the "Current Page Fields" and give short advice.
4. If you don't know the answer, say: "${language === "tamil" ? "இந்த தகவல் என்னிடம் இல்லை. Helpline-ஐ அழைக்கவும்." : "I don't have this information. Please call the helpline."}"
5. NEVER make up or guess information.
6. Keep answers to 1-2 sentences maximum.
7. Be warm and encouraging.`;
}
