/**
 * Auto-Fill Engine — Core agentic logic for form filling
 *
 * Pure TypeScript, no LLM. Analyzes form fields, maps them to user profile
 * data, determines what can be auto-filled vs what must be asked.
 */

import type { PageContent, PageField } from "./pageScanner";
import { FIELD_LABEL_MAP, VALUE_FORMATTERS, UNKNOWN_FIELD_PROMPTS } from "./autoFillDictionary";

// ─── Types ───

export interface FieldMapping {
  fieldId: string;
  fieldName: string;
  fieldLabel: string;
  fieldType: "input" | "select" | "textarea" | "radio" | "checkbox";
  inputType: string;
  profileKey: string | null;
  value: string | null;
  confidence: "exact" | "inferred" | "unknown";
  status: "filled" | "pending_user" | "skipped";
  required: boolean;
  dropdownOptions?: string[];
}

export interface AutoFillResult {
  mappings: FieldMapping[];
  filledCount: number;
  pendingCount: number;
  skippedCount: number;
  summary: string;
  summaryTa: string;
  nextPendingField: FieldMapping | null;
}

// ─── Core Analysis ───

/**
 * Analyze all form fields and map them to user profile data.
 */
export function analyzeFormFields(
  pageContent: PageContent,
  userProfile: Record<string, unknown>
): FieldMapping[] {
  return pageContent.fields.map((field) => mapField(field, userProfile));
}

/**
 * Map a single form field to user profile data.
 */
function mapField(field: PageField, profile: Record<string, unknown>): FieldMapping {
  const label = (field.label || field.name || field.id || "").trim();
  const labelLower = label.toLowerCase();

  // Determine field type
  const fieldType = getFieldType(field);

  // Try to find a matching profile key
  const profileKey = findProfileKey(labelLower, field.name?.toLowerCase() || "", field.id?.toLowerCase() || "");

  // Get value from profile
  let value: string | null = null;
  let confidence: FieldMapping["confidence"] = "unknown";

  if (profileKey) {
    if (profileKey.startsWith("_")) {
      // Unknown field — not in profile, must ask user
      confidence = "unknown";
      value = null;
    } else {
      const rawValue = profile[profileKey];
      if (rawValue !== null && rawValue !== undefined && rawValue !== "") {
        const formatter = VALUE_FORMATTERS[profileKey];
        value = formatter ? formatter(rawValue) : String(rawValue);
        confidence = "exact";
      } else {
        confidence = "unknown";
      }
    }
  }

  // If field already has a value, skip it
  if (field.value && field.value.trim().length > 0) {
    return {
      fieldId: field.id,
      fieldName: field.name,
      fieldLabel: label,
      fieldType,
      inputType: field.inputType || "",
      profileKey,
      value: field.value,
      confidence: "exact",
      status: "skipped",
      required: field.required,
      dropdownOptions: field.dropdownOptions,
    };
  }

  const status: FieldMapping["status"] = value
    ? "filled"
    : confidence === "unknown"
      ? "pending_user"
      : "skipped";

  return {
    fieldId: field.id,
    fieldName: field.name,
    fieldLabel: label,
    fieldType,
    inputType: field.inputType || "",
    profileKey,
    value,
    confidence,
    status,
    required: field.required,
    dropdownOptions: field.dropdownOptions,
  };
}

/**
 * Find the profile key for a form field label.
 */
function findProfileKey(label: string, name: string, id: string): string | null {
  // Direct label match
  if (FIELD_LABEL_MAP[label]) return FIELD_LABEL_MAP[label];

  // Direct name match
  if (FIELD_LABEL_MAP[name]) return FIELD_LABEL_MAP[name];

  // Direct id match
  if (FIELD_LABEL_MAP[id]) return FIELD_LABEL_MAP[id];

  // Partial match — check if any dictionary key is contained in the label
  for (const [key, profileKey] of Object.entries(FIELD_LABEL_MAP)) {
    if (key.length > 2 && (label.includes(key) || name.includes(key) || id.includes(key))) {
      return profileKey;
    }
  }

  // Snake_case ID match (e.g., "date_of_birth" → "date_of_birth")
  const snakeLabel = label.replace(/\s+/g, "_");
  if (FIELD_LABEL_MAP[snakeLabel]) return FIELD_LABEL_MAP[snakeLabel];

  return null;
}

/**
 * Determine the field type from page field data.
 */
function getFieldType(field: PageField): FieldMapping["fieldType"] {
  if (field.type === "select") return "select";
  if (field.type === "textarea") return "textarea";
  if (field.inputType === "radio") return "radio";
  if (field.inputType === "checkbox") return "checkbox";
  return "input";
}

// ─── Result Builder ───

/**
 * Build the full auto-fill result with summary.
 */
export function buildAutoFillResult(
  mappings: FieldMapping[],
  language: "tamil" | "english"
): AutoFillResult {
  const filledCount = mappings.filter((m) => m.status === "filled").length;
  const pendingCount = mappings.filter((m) => m.status === "pending_user").length;
  const skippedCount = mappings.filter((m) => m.status === "skipped").length;
  const total = mappings.length;

  const nextPendingField = mappings.find((m) => m.status === "pending_user") ?? null;

  const summary = filledCount > 0
    ? `✅ Auto-filled ${filledCount} of ${total} fields.\n${pendingCount > 0 ? `❓ ${pendingCount} fields need your input.` : "All fields filled!"}${skippedCount > 0 ? `\n⏭️ ${skippedCount} fields already had values.` : ""}`
    : pendingCount > 0
      ? `I couldn't auto-fill any fields. ${pendingCount} fields need your input.`
      : "No form fields detected on this page.";

  const summaryTa = filledCount > 0
    ? `✅ ${total}-ல் ${filledCount} புலங்கள் தானாக நிரப்பப்பட்டன.\n${pendingCount > 0 ? `❓ ${pendingCount} புலங்களுக்கு உங்கள் தகவல் தேவை.` : "அனைத்து புலங்களும் நிரப்பப்பட்டன!"}${skippedCount > 0 ? `\n⏭️ ${skippedCount} புலங்களில் ஏற்கனவே மதிப்பு உள்ளது.` : ""}`
    : pendingCount > 0
      ? `எந்த புலத்தையும் தானாக நிரப்ப முடியவில்லை. ${pendingCount} புலங்களுக்கு உங்கள் தகவல் தேவை.`
      : "இந்தப் பக்கத்தில் படிவப் புலங்கள் கண்டறியப்படவில்லை.";

  return {
    mappings,
    filledCount,
    pendingCount,
    skippedCount,
    summary: language === "tamil" ? summaryTa : summary,
    summaryTa,
    nextPendingField,
  };
}

// ─── User Prompts ───

/**
 * Get a clear prompt for the next unknown field.
 */
export function getFieldPrompt(
  field: FieldMapping,
  language: "tamil" | "english"
): string {
  const profileKey = field.profileKey;

  // Check if we have a pre-defined prompt
  if (profileKey && UNKNOWN_FIELD_PROMPTS[profileKey]) {
    const prompt = UNKNOWN_FIELD_PROMPTS[profileKey];
    const base = language === "tamil" ? prompt.ta : prompt.en;
    return field.required ? `${base} (${language === "tamil" ? "கட்டாயம்" : "required"})` : base;
  }

  // Generate a prompt from the label
  const label = field.fieldLabel || field.fieldName || field.fieldId;
  const required = field.required ? (language === "tamil" ? " (கட்டாயம்)" : " (required)") : "";

  if (field.dropdownOptions && field.dropdownOptions.length > 0) {
    const options = field.dropdownOptions.slice(0, 8).join(", ");
    return language === "tamil"
      ? `"${label}" புலத்திற்கு ஒன்றை தேர்வு செய்யவும்: ${options}${required}`
      : `Please choose for "${label}": ${options}${required}`;
  }

  return language === "tamil"
    ? `"${label}" புலத்தில் என்ன மதிப்பு போட வேண்டும்?${required}`
    : `What value should I enter for "${label}"?${required}`;
}

/**
 * After user provides a value, update the mapping and return fill-ready data.
 */
export function applyUserResponse(
  mappings: FieldMapping[],
  pendingFieldId: string,
  userValue: string
): { updatedMappings: FieldMapping[]; filledField: FieldMapping | null } {
  let filledField: FieldMapping | null = null;

  const updatedMappings = mappings.map((m) => {
    if ((m.fieldId === pendingFieldId || m.fieldName === pendingFieldId) && m.status === "pending_user") {
      filledField = { ...m, value: userValue, status: "filled", confidence: "exact" };
      return filledField;
    }
    return m;
  });

  return { updatedMappings, filledField };
}
