/**
 * ============================================================================
 * Namma Thittam — Eligibility Engine
 * ============================================================================
 *
 * Pure TypeScript module — no API calls, no database calls.
 * Works identically in React Native app and Supabase Edge Functions.
 *
 * This is the SINGLE SOURCE OF TRUTH for all eligibility logic.
 * Never duplicate eligibility logic anywhere else in the app.
 * ============================================================================
 */

// ---------------------------------------------------------------------------
// TYPES
// ---------------------------------------------------------------------------

/** All user profile fields that eligibility rules can reference */
export type UserProfile = {
  // Personal
  gender: "male" | "female" | "transgender";
  date_of_birth: string; // ISO date string — age calculated at runtime
  age?: number; // calculated field — do not set manually
  marital_status: "single" | "married" | "widow" | "widower" | "divorced";
  household_role: "head" | "member";
  living_status:
    | "single_woman"
    | "widow"
    | "divorced"
    | "deserted"
    | "trans_woman"
    | null;

  // Location
  area_type: "rural" | "urban";
  domicile_tn: boolean;
  years_in_tn: number | null;

  // Community
  caste_category: "general" | "obc" | "bc" | "mbc" | "sc" | "st";
  minority_community: boolean;
  differently_abled: boolean;
  disability_percentage: number | null;

  // Economic
  annual_family_income: number;
  bpl_card_holder: boolean;
  ration_card_type: "none" | "white" | "green" | "blue";
  bank_account: boolean;
  aadhaar: boolean;
  family_size: number | null;
  number_of_dependents: number | null;
  number_of_earning_members: number | null;
  govt_employee_in_family: boolean;
  pensioner_in_family: boolean;
  income_taxpayer_in_family: boolean;
  receiving_benefit: boolean;
  epfo_esic_nps: boolean;

  // Employment
  employment_status:
    | "unemployed"
    | "student"
    | "self_employed"
    | "private"
    | "govt"
    | "daily_wage";
  occupation: "farmer" | "fisher_folk" | "weaver" | "business" | "other";
  employment_exchange_reg: boolean;

  // Education
  education_level:
    | "no_education"
    | "primary"
    | "middle"
    | "10th"
    | "12th"
    | "diploma"
    | "ug"
    | "pg";
  current_class_or_year: string | null;
  institution_type: "govt" | "govt_aided" | "private" | null;
  mark_10th: number | null;
  mark_12th: number | null;
  vocational_training: boolean;

  // Assets
  own_house: boolean;
  own_land: boolean;
  land_size: number | null;
  electricity_connection: boolean;
  electricity_consumption: number | null;
  own_vehicle: boolean;
  four_wheeler: boolean;
  commercial_vehicle: boolean;
  toilet_at_home: boolean;

  // Special
  shg_member: boolean;
  ex_serviceman: boolean;
  pregnant_or_lactating: boolean;
  chronic_illness: "diabetes" | "tb" | "cancer" | "none";
  health_insurance: boolean;
  bonded_labour: boolean;
  caste_certificate: boolean;
  farmer_registry: boolean;
  business_registration: boolean;

  // Children
  number_of_children: number;
  girl_child: boolean;

  // Agriculture
  farming_type:
    | "crop"
    | "horticulture"
    | "animal_husbandry"
    | "fishery"
    | "mixed"
    | null;
  kisan_credit_card: boolean;
  irrigation_facility: boolean;
};

/** A leaf rule that compares a single profile field */
export type FieldRule = {
  field: string;
  operator:
    | "equals"
    | "not_equals"
    | "greater_than"
    | "less_than"
    | "greater_than_or_equal"
    | "less_than_or_equal"
    | "in"
    | "not_in"
    | "is_true"
    | "is_false";
  value?: string | number | boolean | string[] | number[];
};

/** A group rule that combines child rules with AND/OR */
export type GroupRule = {
  operator: "AND" | "OR";
  rules: Rule[];
};

/** A rule is either a field comparison or a nested group */
export type Rule = FieldRule | GroupRule;

/** Top-level eligibility rules — always a group */
export type EligibilityRules = GroupRule;

/** Result of eligibility percentage calculation */
export type EligibilityResult = {
  percentage: number;
  met: string[];
  not_met: string[];
  met_ta: string[];
  not_met_ta: string[];
};

// ---------------------------------------------------------------------------
// TYPE GUARDS
// ---------------------------------------------------------------------------

/** Check if a rule is a group (AND/OR) */
export function isGroupRule(rule: Rule): rule is GroupRule {
  return (
    (rule.operator === "AND" || rule.operator === "OR") &&
    "rules" in rule &&
    Array.isArray((rule as GroupRule).rules)
  );
}

/** Check if a rule is a field comparison */
export function isFieldRule(rule: Rule): rule is FieldRule {
  return "field" in rule && typeof (rule as FieldRule).field === "string";
}

// ---------------------------------------------------------------------------
// 4A — CALCULATE AGE
// ---------------------------------------------------------------------------

/**
 * Calculate exact age in years from a DOB string.
 * Updates automatically every birthday.
 */
export function calculateAge(dateOfBirth: string): number {
  const dob = new Date(dateOfBirth);
  const now = new Date();

  let age = now.getFullYear() - dob.getFullYear();
  const monthDiff = now.getMonth() - dob.getMonth();

  // If birthday hasn't occurred yet this year, subtract 1
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < dob.getDate())) {
    age--;
  }

  return age;
}

// ---------------------------------------------------------------------------
// 4B — EVALUATE SINGLE FIELD RULE
// ---------------------------------------------------------------------------

/**
 * Evaluate a single field rule against a user profile.
 * Returns true if the rule is satisfied.
 */
export function evaluateFieldRule(
  rule: FieldRule,
  profile: UserProfile
): boolean {
  const fieldValue = (profile as Record<string, unknown>)[rule.field];

  // Field not found in profile → rule fails
  if (fieldValue === undefined) return false;

  switch (rule.operator) {
    case "equals":
      return fieldValue === rule.value;

    case "not_equals":
      return fieldValue !== rule.value;

    case "greater_than":
      return (
        typeof fieldValue === "number" &&
        typeof rule.value === "number" &&
        fieldValue > rule.value
      );

    case "less_than":
      return (
        typeof fieldValue === "number" &&
        typeof rule.value === "number" &&
        fieldValue < rule.value
      );

    case "greater_than_or_equal":
      return (
        typeof fieldValue === "number" &&
        typeof rule.value === "number" &&
        fieldValue >= rule.value
      );

    case "less_than_or_equal":
      return (
        typeof fieldValue === "number" &&
        typeof rule.value === "number" &&
        fieldValue <= rule.value
      );

    case "in":
      return Array.isArray(rule.value) && (rule.value as unknown[]).includes(fieldValue);

    case "not_in":
      return Array.isArray(rule.value) && !(rule.value as unknown[]).includes(fieldValue);

    case "is_true":
      return fieldValue === true || fieldValue === "true";

    case "is_false":
      return fieldValue === false || fieldValue === "false" || fieldValue === null;

    default:
      return false;
  }
}

// ---------------------------------------------------------------------------
// 4C — EVALUATE GROUP RULE (recursive with short-circuit)
// ---------------------------------------------------------------------------

/**
 * Evaluate a group rule (AND/OR) recursively.
 * Uses short-circuit evaluation for performance.
 */
export function evaluateGroupRule(
  rule: GroupRule,
  profile: UserProfile
): boolean {
  if (!rule.rules || rule.rules.length === 0) return true;

  if (rule.operator === "AND") {
    // ALL must pass — stop at first false
    for (const child of rule.rules) {
      const result = isGroupRule(child)
        ? evaluateGroupRule(child, profile)
        : evaluateFieldRule(child as FieldRule, profile);
      if (!result) return false;
    }
    return true;
  }

  if (rule.operator === "OR") {
    // AT LEAST ONE must pass — stop at first true
    for (const child of rule.rules) {
      const result = isGroupRule(child)
        ? evaluateGroupRule(child, profile)
        : evaluateFieldRule(child as FieldRule, profile);
      if (result) return true;
    }
    return false;
  }

  return false;
}

// ---------------------------------------------------------------------------
// 4D — MAIN CHECK FUNCTION
// ---------------------------------------------------------------------------

/**
 * Check if a user is eligible for a scheme.
 * Entry point — calculates age and delegates to evaluateGroupRule.
 */
export function checkEligibility(
  profile: UserProfile,
  eligibilityRules: EligibilityRules
): boolean {
  // Calculate age from date_of_birth and inject into profile
  const enrichedProfile: UserProfile = {
    ...profile,
    age: calculateAge(profile.date_of_birth),
  };

  return evaluateGroupRule(eligibilityRules, enrichedProfile);
}

// ---------------------------------------------------------------------------
// HUMAN-READABLE FIELD DESCRIPTIONS
// ---------------------------------------------------------------------------

/** Field label mappings for human-readable output */
const FIELD_LABELS: Record<string, { en: string; ta: string }> = {
  gender: { en: "Gender", ta: "பாலினம்" },
  age: { en: "Age", ta: "வயது" },
  marital_status: { en: "Marital Status", ta: "திருமண நிலை" },
  household_role: { en: "Household Role", ta: "குடும்ப பங்கு" },
  living_status: { en: "Living Status", ta: "வாழ்க்கை நிலை" },
  area_type: { en: "Area", ta: "பகுதி" },
  domicile_tn: { en: "Tamil Nadu Resident", ta: "தமிழ்நாடு குடியிருப்பாளர்" },
  years_in_tn: { en: "Years in TN", ta: "தமிழ்நாட்டில் ஆண்டுகள்" },
  caste_category: { en: "Caste Category", ta: "சாதி வகை" },
  minority_community: { en: "Minority Community", ta: "சிறுபான்மை சமூகம்" },
  differently_abled: { en: "Differently Abled", ta: "மாற்றுத்திறனாளி" },
  disability_percentage: { en: "Disability %", ta: "மாற்றுத்திறன் %" },
  annual_family_income: { en: "Annual Family Income", ta: "ஆண்டு குடும்ப வருமானம்" },
  bpl_card_holder: { en: "BPL Card", ta: "வறுமைக் கோட்டு அட்டை" },
  ration_card_type: { en: "Ration Card", ta: "குடும்ப அட்டை வகை" },
  bank_account: { en: "Bank Account", ta: "வங்கிக் கணக்கு" },
  aadhaar: { en: "Aadhaar", ta: "ஆதார்" },
  family_size: { en: "Family Size", ta: "குடும்ப அளவு" },
  number_of_dependents: { en: "Dependents", ta: "சார்ந்திருப்போர்" },
  number_of_earning_members: { en: "Earning Members", ta: "சம்பாதிப்பவர்கள்" },
  govt_employee_in_family: { en: "Govt Employee in Family", ta: "குடும்பத்தில் அரசு ஊழியர்" },
  pensioner_in_family: { en: "Pensioner in Family", ta: "குடும்பத்தில் ஓய்வூதியதாரர்" },
  income_taxpayer_in_family: { en: "Income Tax Payer in Family", ta: "குடும்பத்தில் வருமான வரி செலுத்துபவர்" },
  receiving_benefit: { en: "Receiving Other Benefit", ta: "பிற நலன் பெறுகிறார்" },
  epfo_esic_nps: { en: "EPFO/ESIC/NPS Member", ta: "EPFO/ESIC/NPS உறுப்பினர்" },
  employment_status: { en: "Employment Status", ta: "வேலைவாய்ப்பு நிலை" },
  occupation: { en: "Occupation", ta: "தொழில்" },
  employment_exchange_reg: { en: "Employment Exchange", ta: "வேலைவாய்ப்பு அலுவலகம்" },
  education_level: { en: "Education Level", ta: "கல்வி நிலை" },
  current_class_or_year: { en: "Current Class/Year", ta: "தற்போதைய வகுப்பு/ஆண்டு" },
  institution_type: { en: "Institution Type", ta: "நிறுவன வகை" },
  mark_10th: { en: "10th Marks", ta: "10ஆம் வகுப்பு மதிப்பெண்" },
  mark_12th: { en: "12th Marks", ta: "12ஆம் வகுப்பு மதிப்பெண்" },
  vocational_training: { en: "Vocational Training", ta: "தொழிற்பயிற்சி" },
  own_house: { en: "Own House", ta: "சொந்த வீடு" },
  own_land: { en: "Own Land", ta: "சொந்த நிலம்" },
  land_size: { en: "Land Size", ta: "நில அளவு" },
  electricity_connection: { en: "Electricity Connection", ta: "மின் இணைப்பு" },
  electricity_consumption: { en: "Electricity Consumption", ta: "மின் நுகர்வு" },
  own_vehicle: { en: "Own Vehicle", ta: "சொந்த வாகனம்" },
  four_wheeler: { en: "Four Wheeler", ta: "நான்கு சக்கர வாகனம்" },
  commercial_vehicle: { en: "Commercial Vehicle", ta: "வணிக வாகனம்" },
  toilet_at_home: { en: "Toilet at Home", ta: "வீட்டில் கழிவறை" },
  shg_member: { en: "SHG Member", ta: "SHG உறுப்பினர்" },
  ex_serviceman: { en: "Ex-Serviceman", ta: "முன்னாள் ராணுவத்தினர்" },
  pregnant_or_lactating: { en: "Pregnant/Lactating", ta: "கர்ப்பிணி/பாலூட்டும்" },
  chronic_illness: { en: "Chronic Illness", ta: "நாள்பட்ட நோய்" },
  health_insurance: { en: "Health Insurance", ta: "மருத்துவக் காப்பீடு" },
  bonded_labour: { en: "Bonded Labour", ta: "கொத்தடிமை" },
  caste_certificate: { en: "Caste Certificate", ta: "சாதிச் சான்றிதழ்" },
  farmer_registry: { en: "Farmer Registry", ta: "விவசாயி பதிவு" },
  business_registration: { en: "Business Registration", ta: "வணிகப் பதிவு" },
  number_of_children: { en: "Number of Children", ta: "குழந்தைகள் எண்ணிக்கை" },
  girl_child: { en: "Girl Child", ta: "பெண் குழந்தை" },
  farming_type: { en: "Farming Type", ta: "விவசாய வகை" },
  kisan_credit_card: { en: "Kisan Credit Card", ta: "கிசான் கடன் அட்டை" },
  irrigation_facility: { en: "Irrigation Facility", ta: "நீர்ப்பாசன வசதி" },
};

/** Value labels for human-readable display */
const VALUE_LABELS: Record<string, Record<string, { en: string; ta: string }>> = {
  gender: {
    male: { en: "Male", ta: "ஆண்" },
    female: { en: "Female", ta: "பெண்" },
    transgender: { en: "Transgender", ta: "திருநங்கை" },
  },
  marital_status: {
    single: { en: "Single", ta: "திருமணமாகாத" },
    married: { en: "Married", ta: "திருமணமான" },
    widow: { en: "Widow", ta: "விதவை" },
    widower: { en: "Widower", ta: "விதுரன்" },
    divorced: { en: "Divorced", ta: "விவாகரத்தான" },
  },
  employment_status: {
    unemployed: { en: "Unemployed", ta: "வேலையில்லாத" },
    student: { en: "Student", ta: "மாணவர்" },
    self_employed: { en: "Self-Employed", ta: "சுயதொழில்" },
    private: { en: "Private Sector", ta: "தனியார்" },
    govt: { en: "Government", ta: "அரசு" },
    daily_wage: { en: "Daily Wage", ta: "நாள் கூலி" },
  },
  occupation: {
    farmer: { en: "Farmer", ta: "விவசாயி" },
    fisher_folk: { en: "Fisher Folk", ta: "மீனவர்" },
    weaver: { en: "Weaver", ta: "நெசவாளர்" },
    business: { en: "Business", ta: "வணிகம்" },
    other: { en: "Other", ta: "பிற" },
  },
  caste_category: {
    general: { en: "General", ta: "பொது" },
    obc: { en: "OBC", ta: "OBC" },
    bc: { en: "BC", ta: "BC" },
    mbc: { en: "MBC", ta: "MBC" },
    sc: { en: "SC", ta: "SC" },
    st: { en: "ST", ta: "ST" },
  },
  area_type: {
    rural: { en: "Rural", ta: "கிராமம்" },
    urban: { en: "Urban", ta: "நகரம்" },
  },
  institution_type: {
    govt: { en: "Government", ta: "அரசு" },
    govt_aided: { en: "Govt Aided", ta: "அரசு உதவி" },
    private: { en: "Private", ta: "தனியார்" },
  },
  chronic_illness: {
    diabetes: { en: "Diabetes", ta: "நீரிழிவு" },
    tb: { en: "TB", ta: "காசநோய்" },
    cancer: { en: "Cancer", ta: "புற்றுநோய்" },
    none: { en: "None", ta: "எதுவுமில்லை" },
  },
  ration_card_type: {
    none: { en: "No Card", ta: "அட்டை இல்லை" },
    white: { en: "White", ta: "வெள்ளை" },
    green: { en: "Green", ta: "பச்சை" },
    blue: { en: "Blue", ta: "நீலம்" },
  },
};

/** Format a currency value for display */
function formatCurrency(val: number): string {
  if (val >= 100000) return `₹${(val / 100000).toFixed(val % 100000 === 0 ? 0 : 1)} Lakh`;
  if (val >= 1000) return `₹${(val / 1000).toFixed(val % 1000 === 0 ? 0 : 1)}K`;
  return `₹${val}`;
}

/** Generate human-readable description for a field rule */
export function describeFieldRule(rule: FieldRule): { en: string; ta: string } {
  const label = FIELD_LABELS[rule.field] ?? { en: rule.field, ta: rule.field };

  switch (rule.operator) {
    case "equals": {
      const valLabel = VALUE_LABELS[rule.field]?.[String(rule.value)];
      const valEn = valLabel?.en ?? String(rule.value);
      const valTa = valLabel?.ta ?? String(rule.value);
      return { en: `${label.en}: ${valEn}`, ta: `${label.ta}: ${valTa}` };
    }
    case "not_equals": {
      const valLabel = VALUE_LABELS[rule.field]?.[String(rule.value)];
      const valEn = valLabel?.en ?? String(rule.value);
      const valTa = valLabel?.ta ?? String(rule.value);
      return { en: `${label.en}: Not ${valEn}`, ta: `${label.ta}: ${valTa} அல்ல` };
    }
    case "greater_than":
      return {
        en: `${label.en}: Above ${rule.field.includes("income") ? formatCurrency(rule.value as number) : rule.value}`,
        ta: `${label.ta}: ${rule.field.includes("income") ? formatCurrency(rule.value as number) : rule.value}-க்கு மேல்`,
      };
    case "less_than":
      return {
        en: `${label.en}: Below ${rule.field.includes("income") ? formatCurrency(rule.value as number) : rule.value}`,
        ta: `${label.ta}: ${rule.field.includes("income") ? formatCurrency(rule.value as number) : rule.value}-க்கு கீழ்`,
      };
    case "greater_than_or_equal":
      return {
        en: `${label.en}: ${rule.field.includes("income") ? formatCurrency(rule.value as number) : rule.value} or above`,
        ta: `${label.ta}: ${rule.field.includes("income") ? formatCurrency(rule.value as number) : rule.value} அல்லது அதற்கு மேல்`,
      };
    case "less_than_or_equal":
      return {
        en: `${label.en}: ${rule.field.includes("income") ? formatCurrency(rule.value as number) : rule.value} or below`,
        ta: `${label.ta}: ${rule.field.includes("income") ? formatCurrency(rule.value as number) : rule.value} அல்லது அதற்கு கீழ்`,
      };
    case "in": {
      const vals = (rule.value as string[]).map((v) => {
        const vl = VALUE_LABELS[rule.field]?.[v];
        return vl ? vl.en : v;
      });
      const valsTa = (rule.value as string[]).map((v) => {
        const vl = VALUE_LABELS[rule.field]?.[v];
        return vl ? vl.ta : v;
      });
      return {
        en: `${label.en}: ${vals.join(" or ")}`,
        ta: `${label.ta}: ${valsTa.join(" அல்லது ")}`,
      };
    }
    case "not_in": {
      const vals = (rule.value as string[]).map((v) => {
        const vl = VALUE_LABELS[rule.field]?.[v];
        return vl ? vl.en : v;
      });
      const valsTa = (rule.value as string[]).map((v) => {
        const vl = VALUE_LABELS[rule.field]?.[v];
        return vl ? vl.ta : v;
      });
      return {
        en: `${label.en}: Not ${vals.join(" or ")}`,
        ta: `${label.ta}: ${valsTa.join(" அல்லது ")} அல்ல`,
      };
    }
    case "is_true":
      return { en: `${label.en}: Yes`, ta: `${label.ta}: ஆம்` };
    case "is_false":
      return { en: `${label.en}: No`, ta: `${label.ta}: இல்லை` };
    default:
      return { en: `${label.en}: ${rule.value}`, ta: `${label.ta}: ${rule.value}` };
  }
}

// ---------------------------------------------------------------------------
// 5 — ELIGIBILITY PERCENTAGE
// ---------------------------------------------------------------------------

/**
 * Flatten all leaf (field) rules from a rule tree.
 * Ignores group structure — extracts every individual check.
 */
export function flattenFieldRules(rule: Rule): FieldRule[] {
  if (isGroupRule(rule)) {
    const results: FieldRule[] = [];
    for (const child of rule.rules) {
      results.push(...flattenFieldRules(child));
    }
    return results;
  }
  return [rule as FieldRule];
}

/**
 * Calculate eligibility percentage with met/not_met criteria lists.
 * Flattens all rules and checks each individually.
 */
export function calculateEligibilityPercentage(
  profile: UserProfile,
  eligibilityRules: EligibilityRules
): EligibilityResult {
  const enrichedProfile: UserProfile = {
    ...profile,
    age: calculateAge(profile.date_of_birth),
  };

  const allRules = flattenFieldRules(eligibilityRules);
  if (allRules.length === 0) {
    return { percentage: 100, met: [], not_met: [], met_ta: [], not_met_ta: [] };
  }

  const met: string[] = [];
  const not_met: string[] = [];
  const met_ta: string[] = [];
  const not_met_ta: string[] = [];

  for (const rule of allRules) {
    const desc = describeFieldRule(rule);
    if (evaluateFieldRule(rule, enrichedProfile)) {
      met.push(desc.en);
      met_ta.push(desc.ta);
    } else {
      not_met.push(desc.en);
      not_met_ta.push(desc.ta);
    }
  }

  const percentage = Math.round((met.length / allRules.length) * 100);

  return { percentage, met, not_met, met_ta, not_met_ta };
}

// ---------------------------------------------------------------------------
// 6 — BATCH ELIGIBILITY CHECK
// ---------------------------------------------------------------------------

/**
 * Check multiple users against one scheme's rules.
 * Returns array of user IDs (index-based) that are eligible.
 * Uses short-circuit evaluation for speed.
 */
export function checkUsersForScheme(
  users: (UserProfile & { id: string })[],
  eligibilityRules: EligibilityRules
): string[] {
  const eligibleIds: string[] = [];
  const BATCH = 100;

  for (let i = 0; i < users.length; i += BATCH) {
    const batch = users.slice(i, i + BATCH);
    for (const user of batch) {
      if (checkEligibility(user, eligibilityRules)) {
        eligibleIds.push(user.id);
      }
    }
  }

  return eligibleIds;
}


