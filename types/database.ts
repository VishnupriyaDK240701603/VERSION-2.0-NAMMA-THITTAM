/**
 * ============================================================================
 * Namma Thittam – TypeScript Type Definitions
 * ============================================================================
 *
 * Comprehensive types for every table across both databases:
 *   • Govt DB  — scheme_categories, schemes, scheme_documents, scheme_changes_log
 *   • App DB   — (mirrors) + users, saved_schemes, applied_schemes,
 *                scheme_notes, notifications, nearby_help_centers, sync_log
 *
 * Naming convention
 *   Row       → the shape you SELECT (all columns)
 *   Insert    → the shape for INSERT (omits auto-generated fields)
 *   Update    → the shape for UPDATE (everything optional)
 * ============================================================================
 */

// ---------------------------------------------------------------------------
// GOVT DB — scheme_categories
// ---------------------------------------------------------------------------
export interface SchemeCategory {
  id: string;
  name_en: string;
  name_ta: string;
  icon: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface SchemeCategoryInsert {
  id?: string;
  name_en: string;
  name_ta: string;
  icon?: string | null;
  is_active?: boolean;
}

export interface SchemeCategoryUpdate {
  name_en?: string;
  name_ta?: string;
  icon?: string | null;
  is_active?: boolean;
}

// ---------------------------------------------------------------------------
// GOVT DB — schemes
// ---------------------------------------------------------------------------

/** JSON structure stored in schemes.eligibility_rules */
export interface EligibilityRule {
  /** Field name from user profile (leaf rule only) */
  field?: string;
  /** Comparison operator — leaf: equals, in, is_true, etc.  Group: AND, OR */
  operator: "AND" | "OR" | "equals" | "not_equals" | "greater_than" | "less_than"
    | "greater_than_or_equal" | "less_than_or_equal" | "in" | "not_in"
    | "is_true" | "is_false";
  /** Value to compare against (leaf rule only) */
  value?: string | number | boolean | string[] | number[];
  /** Nested rules (group rule only) */
  rules?: EligibilityRule[];
}

/** Top-level eligibility rules — always a group (AND/OR) */
export type EligibilityRules = EligibilityRule;

export interface Scheme {
  id: string;
  category_id: string | null;
  name_en: string;
  name_ta: string;
  description_en: string | null;
  description_ta: string | null;
  benefits_en: string | null;
  benefits_ta: string | null;
  eligibility_rules: EligibilityRules;
  apply_url: string | null;
  helpline_number: string | null;
  deadline: string | null;
  is_active: boolean;
  launched_by: "central" | "state" | null;
  department: string | null;
  created_at: string;
  updated_at: string;
}

export interface SchemeInsert {
  id?: string;
  category_id?: string | null;
  name_en: string;
  name_ta: string;
  description_en?: string | null;
  description_ta?: string | null;
  benefits_en?: string | null;
  benefits_ta?: string | null;
  eligibility_rules: EligibilityRules;
  apply_url?: string | null;
  helpline_number?: string | null;
  deadline?: string | null;
  is_active?: boolean;
  launched_by?: "central" | "state" | null;
  department?: string | null;
}

export interface SchemeUpdate {
  category_id?: string | null;
  name_en?: string;
  name_ta?: string;
  description_en?: string | null;
  description_ta?: string | null;
  benefits_en?: string | null;
  benefits_ta?: string | null;
  eligibility_rules?: EligibilityRules;
  apply_url?: string | null;
  helpline_number?: string | null;
  deadline?: string | null;
  is_active?: boolean;
  launched_by?: "central" | "state" | null;
  department?: string | null;
}

// ---------------------------------------------------------------------------
// GOVT DB — scheme_documents
// ---------------------------------------------------------------------------
export interface SchemeDocument {
  id: string;
  scheme_id: string;
  document_name_en: string;
  document_name_ta: string;
  is_mandatory: boolean;
  notes_en: string | null;
  notes_ta: string | null;
  created_at: string;
  updated_at: string;
}

export interface SchemeDocumentInsert {
  id?: string;
  scheme_id: string;
  document_name_en: string;
  document_name_ta: string;
  is_mandatory?: boolean;
  notes_en?: string | null;
  notes_ta?: string | null;
}

export interface SchemeDocumentUpdate {
  document_name_en?: string;
  document_name_ta?: string;
  is_mandatory?: boolean;
  notes_en?: string | null;
  notes_ta?: string | null;
}

// ---------------------------------------------------------------------------
// GOVT DB — scheme_changes_log
// ---------------------------------------------------------------------------
export interface SchemeChangeLog {
  id: string;
  scheme_id: string;
  change_type: "created" | "updated" | "deactivated";
  changed_at: string;
}

// ---------------------------------------------------------------------------
// APP DB — sync_log
// ---------------------------------------------------------------------------
export interface SyncLog {
  id: string;
  sync_started_at: string;
  sync_completed_at: string | null;
  status: "success" | "failed" | "partial" | null;
  schemes_added: number;
  schemes_updated: number;
  schemes_deactivated: number;
  error_message: string | null;
}

export interface SyncLogInsert {
  id?: string;
  sync_started_at?: string;
  sync_completed_at?: string | null;
  status?: "success" | "failed" | "partial" | null;
  schemes_added?: number;
  schemes_updated?: number;
  schemes_deactivated?: number;
  error_message?: string | null;
}

// ---------------------------------------------------------------------------
// APP DB — users
// ---------------------------------------------------------------------------

export type Gender = "male" | "female" | "transgender";
export type MaritalStatus = "single" | "married" | "widow" | "widower" | "divorced";
export type HouseholdRole = "head" | "member";
export type LivingStatus = "single_woman" | "widow" | "divorced" | "deserted" | "trans_woman";
export type AreaType = "rural" | "urban";
export type CasteCategory = "general" | "obc" | "bc" | "mbc" | "sc" | "st";
export type RationCardType = "none" | "white" | "green" | "blue";
export type EmploymentStatus = "unemployed" | "student" | "self_employed" | "private" | "govt" | "daily_wage";
export type Occupation = "farmer" | "fisher_folk" | "weaver" | "business" | "other";
export type InstitutionType = "govt" | "govt_aided" | "private";
export type Stream = "science" | "arts" | "commerce";
export type HouseType = "pucca" | "semi_pucca" | "kutcha";
export type LandType = "wetland" | "dryland";
export type DrinkingWaterSource = "tap" | "well" | "other";
export type ChronicIllness = "diabetes" | "tb" | "cancer" | "none";
export type FarmingType = "crop" | "horticulture" | "animal_husbandry" | "fishery" | "mixed";

export interface User {
  id: string;
  username: string;
  password: string;
  profile_photo: string | null;

  // Personal Details
  full_name: string | null;
  date_of_birth: string | null;
  gender: Gender | null;
  marital_status: MaritalStatus | null;
  household_role: HouseholdRole | null;
  living_status: LivingStatus | null;

  // Location Details
  district: string | null;
  taluk: string | null;
  village_or_town: string | null;
  area_type: AreaType | null;
  domicile_tn: boolean;
  years_in_tn: number | null;

  // Community Details
  religion: string | null;
  caste_category: CasteCategory | null;
  caste: string | null;
  minority_community: boolean;
  differently_abled: boolean;
  disability_type: string | null;
  disability_percentage: number | null;

  // Economic Details
  annual_family_income: number | null;
  bpl_card_holder: boolean;
  ration_card_type: RationCardType | null;
  family_members_in_ration: number | null;
  family_size: number | null;
  number_of_dependents: number | null;
  number_of_earning_members: number | null;
  bank_account: boolean;
  aadhaar: boolean;

  // Employment Details
  employment_status: EmploymentStatus | null;
  occupation: Occupation | null;
  employment_exchange_reg: boolean;

  // Education Details
  education_level: string | null;
  current_class_or_year: string | null;
  institution_type: InstitutionType | null;
  stream: Stream | null;
  course_name: string | null;
  mark_10th: number | null;
  mark_12th: number | null;
  ug_cgpa: number | null;
  vocational_training: boolean;

  // Asset Details
  own_house: boolean;
  house_type: HouseType | null;
  own_land: boolean;
  land_size: number | null;
  land_type: LandType | null;
  electricity_connection: boolean;
  electricity_consumption: number | null;
  own_vehicle: boolean;
  vehicle_type: string | null;
  four_wheeler: boolean;
  commercial_vehicle: boolean;
  toilet_at_home: boolean;
  drinking_water_source: DrinkingWaterSource | null;

  // Special Categories
  shg_member: boolean;
  ex_serviceman: boolean;
  pregnant_or_lactating: boolean;
  months_pregnant: number | null;
  chronic_illness: ChronicIllness | null;
  health_insurance: boolean;
  bonded_labour: boolean;

  // Children Details
  number_of_children: number;
  girl_child: boolean;
  children_ages: number[] | null;

  // Agriculture Details
  farming_type: FarmingType | null;
  kisan_credit_card: boolean;
  irrigation_facility: boolean;

  // Family Background
  govt_employee_in_family: boolean;
  pensioner_in_family: boolean;
  income_taxpayer_in_family: boolean;
  receiving_benefit: boolean;
  caste_certificate: boolean;
  epfo_esic_nps: boolean;
  farmer_registry: boolean;
  business_registration: boolean;

  // Meta
  created_at: string;
  updated_at: string;
  last_active_at: string;
}

export interface UserInsert {
  id?: string;
  username: string;
  password: string;
  profile_photo?: string | null;
  full_name?: string | null;
  date_of_birth?: string | null;
  gender?: Gender | null;
  marital_status?: MaritalStatus | null;
  household_role?: HouseholdRole | null;
  living_status?: LivingStatus | null;
  district?: string | null;
  taluk?: string | null;
  village_or_town?: string | null;
  area_type?: AreaType | null;
  domicile_tn?: boolean;
  years_in_tn?: number | null;
  religion?: string | null;
  caste_category?: CasteCategory | null;
  caste?: string | null;
  minority_community?: boolean;
  differently_abled?: boolean;
  disability_type?: string | null;
  disability_percentage?: number | null;
  annual_family_income?: number | null;
  bpl_card_holder?: boolean;
  ration_card_type?: RationCardType | null;
  family_members_in_ration?: number | null;
  family_size?: number | null;
  number_of_dependents?: number | null;
  number_of_earning_members?: number | null;
  bank_account?: boolean;
  aadhaar?: boolean;
  employment_status?: EmploymentStatus | null;
  occupation?: Occupation | null;
  employment_exchange_reg?: boolean;
  education_level?: string | null;
  current_class_or_year?: string | null;
  institution_type?: InstitutionType | null;
  stream?: Stream | null;
  course_name?: string | null;
  mark_10th?: number | null;
  mark_12th?: number | null;
  ug_cgpa?: number | null;
  vocational_training?: boolean;
  own_house?: boolean;
  house_type?: HouseType | null;
  own_land?: boolean;
  land_size?: number | null;
  land_type?: LandType | null;
  electricity_connection?: boolean;
  electricity_consumption?: number | null;
  own_vehicle?: boolean;
  vehicle_type?: string | null;
  four_wheeler?: boolean;
  commercial_vehicle?: boolean;
  toilet_at_home?: boolean;
  drinking_water_source?: DrinkingWaterSource | null;
  shg_member?: boolean;
  ex_serviceman?: boolean;
  pregnant_or_lactating?: boolean;
  months_pregnant?: number | null;
  chronic_illness?: ChronicIllness | null;
  health_insurance?: boolean;
  bonded_labour?: boolean;
  number_of_children?: number;
  girl_child?: boolean;
  children_ages?: number[] | null;
  farming_type?: FarmingType | null;
  kisan_credit_card?: boolean;
  irrigation_facility?: boolean;
  govt_employee_in_family?: boolean;
  pensioner_in_family?: boolean;
  income_taxpayer_in_family?: boolean;
  receiving_benefit?: boolean;
  caste_certificate?: boolean;
  epfo_esic_nps?: boolean;
  farmer_registry?: boolean;
  business_registration?: boolean;
}

export interface UserUpdate extends Partial<Omit<User, "id" | "created_at">> {}

// ---------------------------------------------------------------------------
// APP DB — saved_schemes
// ---------------------------------------------------------------------------
export interface SavedScheme {
  id: string;
  user_id: string;
  scheme_id: string;
  saved_at: string;
}

export interface SavedSchemeInsert {
  id?: string;
  user_id: string;
  scheme_id: string;
}

// ---------------------------------------------------------------------------
// APP DB — applied_schemes
// ---------------------------------------------------------------------------
export type ApplicationStatus = "applied" | "pending" | "approved" | "rejected";

export interface AppliedScheme {
  id: string;
  user_id: string;
  scheme_id: string;
  status: ApplicationStatus;
  applied_at: string;
  updated_at: string;
}

export interface AppliedSchemeInsert {
  id?: string;
  user_id: string;
  scheme_id: string;
  status?: ApplicationStatus;
}

export interface AppliedSchemeUpdate {
  status?: ApplicationStatus;
}

// ---------------------------------------------------------------------------
// APP DB — scheme_notes
// ---------------------------------------------------------------------------
export interface SchemeNote {
  id: string;
  user_id: string;
  scheme_id: string;
  note_content: string;
  created_at: string;
  updated_at: string;
}

export interface SchemeNoteInsert {
  id?: string;
  user_id: string;
  scheme_id: string;
  note_content: string;
}

export interface SchemeNoteUpdate {
  note_content?: string;
}

// ---------------------------------------------------------------------------
// APP DB — notifications
// ---------------------------------------------------------------------------
export type NotificationType =
  | "new_scheme"
  | "eligibility_change"
  | "deadline_alert"
  | "status_update";

export interface Notification {
  id: string;
  user_id: string;
  scheme_id: string | null;
  type: NotificationType;
  title_en: string;
  title_ta: string;
  message_en: string;
  message_ta: string;
  is_read: boolean;
  created_at: string;
}

export interface NotificationInsert {
  id?: string;
  user_id: string;
  scheme_id?: string | null;
  type: NotificationType;
  title_en: string;
  title_ta: string;
  message_en: string;
  message_ta: string;
  is_read?: boolean;
}

// ---------------------------------------------------------------------------
// APP DB — nearby_help_centers
// ---------------------------------------------------------------------------
export type CenterType = "csc" | "taluk_office" | "district_office" | "other";

export interface NearbyHelpCenter {
  id: string;
  name_en: string;
  name_ta: string;
  center_type: CenterType;
  district: string;
  taluk: string | null;
  village_or_town: string | null;
  address_en: string | null;
  address_ta: string | null;
  latitude: number;
  longitude: number;
  phone_number: string | null;
  working_hours: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface NearbyHelpCenterInsert {
  id?: string;
  name_en: string;
  name_ta: string;
  center_type: CenterType;
  district: string;
  taluk?: string | null;
  village_or_town?: string | null;
  address_en?: string | null;
  address_ta?: string | null;
  latitude: number;
  longitude: number;
  phone_number?: string | null;
  working_hours?: string | null;
  is_active?: boolean;
}

export interface NearbyHelpCenterUpdate {
  name_en?: string;
  name_ta?: string;
  center_type?: CenterType;
  district?: string;
  taluk?: string | null;
  village_or_town?: string | null;
  address_en?: string | null;
  address_ta?: string | null;
  latitude?: number;
  longitude?: number;
  phone_number?: string | null;
  working_hours?: string | null;
  is_active?: boolean;
}
