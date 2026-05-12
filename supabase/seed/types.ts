/** Shared types for scheme seed data */
export interface SchemeDocument {
  document_name_en: string;
  document_name_ta: string;
  is_mandatory: boolean;
  notes_en: string | null;
  notes_ta: string | null;
}

export interface EligibilityRule {
  field?: string;
  operator: string;
  value?: any;
  rules?: EligibilityRule[];
}

export interface SchemeData {
  name_en: string;
  name_ta: string;
  category: string;
  launched_by: "central" | "state";
  department: string;
  description_en: string;
  description_ta: string;
  benefits_en: string;
  benefits_ta: string;
  apply_url: string | null;
  helpline_number: string | null;
  deadline: string | null;
  eligibility_rules: EligibilityRule;
  documents: SchemeDocument[];
}
