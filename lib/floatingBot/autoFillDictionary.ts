/**
 * Auto-Fill Dictionary — Comprehensive label-to-profile-key mapping
 *
 * Maps form field labels (English + Tamil + transliterated) to user profile keys.
 * Used by autoFillEngine to match detected form fields to known user data.
 */

/** Map of lowercase field label/name → user profile key */
export const FIELD_LABEL_MAP: Record<string, string> = {
  // ─── Name ───
  "name": "full_name",
  "full name": "full_name",
  "fullname": "full_name",
  "applicant name": "full_name",
  "applicant's name": "full_name",
  "beneficiary name": "full_name",
  "candidate name": "full_name",
  "பெயர்": "full_name",
  "முழு பெயர்": "full_name",
  "விண்ணப்பதாரர் பெயர்": "full_name",

  // ─── Date of Birth ───
  "date of birth": "date_of_birth",
  "dob": "date_of_birth",
  "d.o.b": "date_of_birth",
  "birth date": "date_of_birth",
  "பிறந்த தேதி": "date_of_birth",
  "பிறப்பு தேதி": "date_of_birth",

  // ─── Gender ───
  "gender": "gender",
  "sex": "gender",
  "பாலினம்": "gender",

  // ─── Marital Status ───
  "marital status": "marital_status",
  "marriage status": "marital_status",
  "திருமண நிலை": "marital_status",

  // ─── Location ───
  "district": "district",
  "மாவட்டம்": "district",
  "taluk": "taluk",
  "taluka": "taluk",
  "தாலுகா": "taluk",
  "வட்டம்": "taluk",
  "village": "village_or_town",
  "town": "village_or_town",
  "village or town": "village_or_town",
  "village/town": "village_or_town",
  "கிராமம்": "village_or_town",
  "நகரம்": "village_or_town",
  "area type": "area_type",
  "rural/urban": "area_type",
  "rural or urban": "area_type",
  "பகுதி வகை": "area_type",
  "address": "_address",

  // ─── Religion & Community ───
  "religion": "religion",
  "மதம்": "religion",
  "caste": "caste",
  "community": "caste",
  "சாதி": "caste",
  "caste category": "caste_category",
  "category": "caste_category",
  "சாதி வகை": "caste_category",
  "minority": "minority_community",
  "minority community": "minority_community",
  "சிறுபான்மை": "minority_community",

  // ─── Economic ───
  "annual income": "annual_family_income",
  "annual family income": "annual_family_income",
  "family income": "annual_family_income",
  "income": "annual_family_income",
  "yearly income": "annual_family_income",
  "ஆண்டு வருமானம்": "annual_family_income",
  "வருமானம்": "annual_family_income",
  "ration card": "ration_card_type",
  "ration card type": "ration_card_type",
  "குடும்ப அட்டை": "ration_card_type",
  "ration card number": "_ration_card_number",
  "bpl": "bpl_card_holder",
  "bpl card": "bpl_card_holder",
  "below poverty line": "bpl_card_holder",

  // ─── Identity Documents ───
  "aadhaar": "aadhaar",
  "aadhar": "aadhaar",
  "aadhaar number": "_aadhaar_number",
  "aadhar number": "_aadhaar_number",
  "aadhaar no": "_aadhaar_number",
  "aadhaar card": "aadhaar",
  "ஆதார்": "aadhaar",
  "ஆதார் எண்": "_aadhaar_number",
  "bank account": "bank_account",
  "bank": "bank_account",
  "bank name": "_bank_name",
  "bank account number": "_bank_account_number",
  "account number": "_bank_account_number",
  "ifsc": "_ifsc_code",
  "ifsc code": "_ifsc_code",
  "வங்கி": "bank_account",
  "வங்கிக் கணக்கு": "bank_account",

  // ─── Employment ───
  "occupation": "occupation",
  "employment status": "employment_status",
  "employment": "employment_status",
  "தொழில்": "occupation",
  "வேலை நிலை": "employment_status",

  // ─── Education ───
  "education": "education_level",
  "education level": "education_level",
  "educational qualification": "education_level",
  "qualification": "education_level",
  "கல்வி": "education_level",
  "கல்வி நிலை": "education_level",
  "institution": "institution_type",
  "institution type": "institution_type",
  "college name": "_college_name",
  "school name": "_school_name",

  // ─── Family ───
  "family size": "family_size",
  "number of family members": "family_size",
  "குடும்ப அளவு": "family_size",
  "number of children": "number_of_children",
  "children": "number_of_children",
  "குழந்தைகள் எண்ணிக்கை": "number_of_children",

  // ─── Disability ───
  "differently abled": "differently_abled",
  "disabled": "differently_abled",
  "disability": "differently_abled",
  "disability type": "disability_type",
  "disability percentage": "disability_percentage",
  "மாற்றுத்திறனாளி": "differently_abled",

  // ─── Land & Assets ───
  "own land": "own_land",
  "land": "own_land",
  "land size": "land_size",
  "land area": "land_size",
  "நிலம்": "own_land",
  "நில அளவு": "land_size",
  "own house": "own_house",
  "house": "own_house",
  "வீடு": "own_house",

  // ─── Contact (unknown — must ask user) ───
  "mobile": "_mobile",
  "mobile number": "_mobile",
  "phone": "_mobile",
  "phone number": "_mobile",
  "contact number": "_mobile",
  "தொலைபேசி": "_mobile",
  "கைபேசி எண்": "_mobile",
  "email": "_email",
  "email id": "_email",
  "email address": "_email",
  "மின்னஞ்சல்": "_email",

  // ─── Family Members (unknown — must ask user) ───
  "father name": "_father_name",
  "father's name": "_father_name",
  "தந்தை பெயர்": "_father_name",
  "mother name": "_mother_name",
  "mother's name": "_mother_name",
  "தாயார் பெயர்": "_mother_name",
  "spouse name": "_spouse_name",
  "husband name": "_spouse_name",
  "wife name": "_spouse_name",
  "guardian name": "_guardian_name",
  "guardian": "_guardian_name",

  // ─── Domicile ───
  "domicile": "domicile_tn",
  "state": "_state",
  "pincode": "_pincode",
  "pin code": "_pincode",
  "postal code": "_pincode",
};

/**
 * Value formatters — convert profile values to form-friendly strings.
 * Keys prefixed with _ indicate fields not in the user profile (must ask user).
 */
export const VALUE_FORMATTERS: Record<string, (val: unknown) => string> = {
  gender: (v) => {
    const map: Record<string, string> = { male: "Male", female: "Female", transgender: "Transgender" };
    return map[String(v)] || String(v);
  },
  marital_status: (v) => {
    const map: Record<string, string> = { single: "Single", married: "Married", widow: "Widow", widower: "Widower", divorced: "Divorced" };
    return map[String(v)] || String(v);
  },
  date_of_birth: (v) => {
    // Try to format as DD/MM/YYYY for Indian govt forms
    try {
      const d = new Date(String(v));
      if (isNaN(d.getTime())) return String(v);
      return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
    } catch { return String(v); }
  },
  area_type: (v) => {
    const map: Record<string, string> = { rural: "Rural", urban: "Urban" };
    return map[String(v)] || String(v);
  },
  caste_category: (v) => String(v).toUpperCase(),
  ration_card_type: (v) => {
    const map: Record<string, string> = { none: "No Card", white: "White", green: "Green", blue: "Blue" };
    return map[String(v)] || String(v);
  },
  employment_status: (v) => {
    const map: Record<string, string> = { unemployed: "Unemployed", student: "Student", self_employed: "Self Employed", private: "Private", govt: "Government", daily_wage: "Daily Wage" };
    return map[String(v)] || String(v);
  },
  occupation: (v) => {
    const map: Record<string, string> = { farmer: "Farmer", fisher_folk: "Fisher Folk", weaver: "Weaver", business: "Business", other: "Other" };
    return map[String(v)] || String(v);
  },
  education_level: (v) => {
    const map: Record<string, string> = { no_education: "No Education", primary: "Primary", middle: "Middle School", "10th": "10th Pass", "12th": "12th Pass", diploma: "Diploma", ug: "UG", pg: "PG" };
    return map[String(v)] || String(v);
  },
  institution_type: (v) => {
    const map: Record<string, string> = { govt: "Government", govt_aided: "Govt Aided", private: "Private" };
    return map[String(v)] || String(v);
  },
  // Boolean fields
  aadhaar: (v) => v === true ? "Yes" : "No",
  bank_account: (v) => v === true ? "Yes" : "No",
  bpl_card_holder: (v) => v === true ? "Yes" : "No",
  differently_abled: (v) => v === true ? "Yes" : "No",
  own_house: (v) => v === true ? "Yes" : "No",
  own_land: (v) => v === true ? "Yes" : "No",
  domicile_tn: (v) => v === true ? "Yes" : "No",
  minority_community: (v) => v === true ? "Yes" : "No",
  // Numeric fields
  annual_family_income: (v) => String(v),
  family_size: (v) => String(v),
  number_of_children: (v) => String(v),
  land_size: (v) => String(v),
  disability_percentage: (v) => String(v),
};

/**
 * Human-readable labels for asking users about unknown fields.
 */
export const UNKNOWN_FIELD_PROMPTS: Record<string, { en: string; ta: string }> = {
  _mobile: { en: "What is your mobile number?", ta: "உங்கள் கைபேசி எண் என்ன?" },
  _email: { en: "What is your email address?", ta: "உங்கள் மின்னஞ்சல் முகவரி என்ன?" },
  _father_name: { en: "What is your father's name?", ta: "உங்கள் தந்தையின் பெயர் என்ன?" },
  _mother_name: { en: "What is your mother's name?", ta: "உங்கள் தாயின் பெயர் என்ன?" },
  _spouse_name: { en: "What is your spouse's name?", ta: "உங்கள் துணையின் பெயர் என்ன?" },
  _guardian_name: { en: "What is your guardian's name?", ta: "உங்கள் பாதுகாவலர் பெயர் என்ன?" },
  _aadhaar_number: { en: "What is your Aadhaar number?", ta: "உங்கள் ஆதார் எண் என்ன?" },
  _bank_name: { en: "What is your bank name?", ta: "உங்கள் வங்கியின் பெயர் என்ன?" },
  _bank_account_number: { en: "What is your bank account number?", ta: "உங்கள் வங்கி கணக்கு எண் என்ன?" },
  _ifsc_code: { en: "What is your bank IFSC code?", ta: "உங்கள் வங்கி IFSC குறியீடு என்ன?" },
  _ration_card_number: { en: "What is your ration card number?", ta: "உங்கள் குடும்ப அட்டை எண் என்ன?" },
  _address: { en: "What is your full address?", ta: "உங்கள் முழு முகவரி என்ன?" },
  _state: { en: "Which state?", ta: "எந்த மாநிலம்?" },
  _pincode: { en: "What is your PIN code?", ta: "உங்கள் அஞ்சல் குறியீடு என்ன?" },
  _college_name: { en: "What is your college/institution name?", ta: "உங்கள் கல்லூரியின் பெயர் என்ன?" },
  _school_name: { en: "What is your school name?", ta: "உங்கள் பள்ளியின் பெயர் என்ன?" },
};
