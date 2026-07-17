/**
 * useRegistration Hook — Registration Form Context
 *
 * Holds all registration form data across 12 screens.
 * Provides update functions and validation per step.
 */

import { createContext, useContext, useState, useCallback, ReactNode } from "react";
import type { UserInsert } from "../types/database";

// ---------------------------------------------------------------------------
// Registration Data — all 60+ fields with defaults
// ---------------------------------------------------------------------------
export interface RegistrationData {
  // Step 1 — Account
  username: string;
  password: string;
  confirmPassword: string;

  // Step 2 — Personal
  full_name: string;
  date_of_birth: string;
  gender: string;

  // Step 3 — Marital & Household
  marital_status: string;
  household_role: string;
  living_status: string;

  // Step 4 — Location
  district: string;
  taluk: string;
  village_or_town: string;
  area_type: string;
  domicile_tn: boolean;
  years_in_tn: string;

  // Step 5 — Community
  religion: string;
  caste_category: string;
  caste: string;
  minority_community: boolean;
  differently_abled: boolean;
  disability_type: string;
  disability_percentage: number;

  // Step 6 — Economic
  annual_family_income: string;
  bpl_card_holder: boolean;
  ration_card_type: string;
  family_members_in_ration: string;
  family_size: string;
  number_of_dependents: string;
  number_of_earning_members: string;
  bank_account: boolean;
  aadhaar: boolean;

  // Step 7 — Employment
  employment_status: string;
  occupation: string;
  employment_exchange_reg: boolean;
  govt_employee_in_family: boolean;
  pensioner_in_family: boolean;
  income_taxpayer_in_family: boolean;
  epfo_esic_nps: boolean;

  // Step 8 — Education
  education_level: string;
  current_class_or_year: string;
  institution_type: string;
  stream: string;
  course_name: string;
  mark_10th: string;
  mark_12th: string;
  ug_cgpa: string;
  vocational_training: boolean;

  // Step 9 — Assets
  own_house: boolean;
  house_type: string;
  own_land: boolean;
  land_size: string;
  land_type: string;
  electricity_connection: boolean;
  electricity_consumption: string;
  own_vehicle: boolean;
  vehicle_type: string;
  four_wheeler: boolean;
  commercial_vehicle: boolean;
  toilet_at_home: boolean;
  drinking_water_source: string;

  // Step 10 — Special
  shg_member: boolean;
  ex_serviceman: boolean;
  pregnant_or_lactating: boolean;
  months_pregnant: string;
  chronic_illness: string;
  health_insurance: boolean;
  bonded_labour: boolean;
  receiving_benefit: boolean;
  caste_certificate: boolean;
  farmer_registry: boolean;
  business_registration: boolean;

  // Step 11 — Children
  number_of_children: string;
  girl_child: boolean;
  children_ages: string[];

  // Step 12 — Agriculture
  farming_type: string;
  kisan_credit_card: boolean;
  irrigation_facility: boolean;
}

const INITIAL_DATA: RegistrationData = {
  username: "", password: "", confirmPassword: "",
  full_name: "", date_of_birth: "", gender: "",
  marital_status: "", household_role: "", living_status: "",
  district: "", taluk: "", village_or_town: "", area_type: "", domicile_tn: false, years_in_tn: "",
  religion: "", caste_category: "", caste: "", minority_community: false, differently_abled: false, disability_type: "", disability_percentage: 0,
  annual_family_income: "", bpl_card_holder: false, ration_card_type: "", family_members_in_ration: "", family_size: "", number_of_dependents: "", number_of_earning_members: "", bank_account: false, aadhaar: false,
  employment_status: "", occupation: "", employment_exchange_reg: false, govt_employee_in_family: false, pensioner_in_family: false, income_taxpayer_in_family: false, epfo_esic_nps: false,
  education_level: "", current_class_or_year: "", institution_type: "", stream: "", course_name: "", mark_10th: "", mark_12th: "", ug_cgpa: "", vocational_training: false,
  own_house: false, house_type: "", own_land: false, land_size: "", land_type: "", electricity_connection: false, electricity_consumption: "", own_vehicle: false, vehicle_type: "", four_wheeler: false, commercial_vehicle: false, toilet_at_home: false, drinking_water_source: "",
  shg_member: false, ex_serviceman: false, pregnant_or_lactating: false, months_pregnant: "", chronic_illness: "", health_insurance: false, bonded_labour: false, receiving_benefit: false, caste_certificate: false, farmer_registry: false, business_registration: false,
  number_of_children: "0", girl_child: false, children_ages: [],
  farming_type: "", kisan_credit_card: false, irrigation_facility: false,
};

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------
interface RegistrationContextType {
  data: RegistrationData;
  currentStep: number;
  totalSteps: number;
  updateField: <K extends keyof RegistrationData>(key: K, value: RegistrationData[K]) => void;
  updateFields: (fields: Partial<RegistrationData>) => void;
  setStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  resetForm: () => void;
  toUserInsert: () => UserInsert;
  /** Check if a particular step should be shown (for conditional steps) */
  shouldShowStep: (step: number) => boolean;
  /** Get the actual visible steps list */
  getVisibleSteps: () => number[];
}

const RegistrationContext = createContext<RegistrationContextType | null>(null);

export function RegistrationProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<RegistrationData>({ ...INITIAL_DATA });
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 13; // 12 steps + review

  const updateField = useCallback(
    <K extends keyof RegistrationData>(key: K, value: RegistrationData[K]) => {
      setData((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const updateFields = useCallback((fields: Partial<RegistrationData>) => {
    setData((prev) => ({ ...prev, ...fields }));
  }, []);

  const setStep = useCallback((step: number) => {
    setCurrentStep(step);
  }, []);

  const nextStep = useCallback(() => {
    setCurrentStep((prev) => Math.min(prev + 1, totalSteps));
  }, []);

  const prevStep = useCallback(() => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  }, []);

  const resetForm = useCallback(() => {
    setData({ ...INITIAL_DATA });
    setCurrentStep(1);
  }, []);

  /** Check if step 12 (Agriculture) should be shown */
  const shouldShowStep = useCallback(
    (step: number): boolean => {
      if (step === 12) return data.occupation === "farmer";
      return true;
    },
    [data.occupation]
  );

  const getVisibleSteps = useCallback(() => {
    const steps: number[] = [];
    for (let i = 1; i <= 12; i++) {
      if (shouldShowStep(i)) steps.push(i);
    }
    steps.push(13); // review always visible
    return steps;
  }, [shouldShowStep]);

  /** Convert form data to UserInsert for Supabase */
  const toUserInsert = useCallback((): UserInsert => {
    const numOrNull = (s: string): number | null => {
      const n = parseFloat(s);
      return isNaN(n) ? null : n;
    };

    return {
      username: data.username.toLowerCase().trim(),
      password: data.password, // will be hashed in useAuth
      full_name: data.full_name || null,
      date_of_birth: data.date_of_birth || null,
      gender: (data.gender as UserInsert["gender"]) || null,
      marital_status: (data.marital_status as UserInsert["marital_status"]) || null,
      household_role: (data.household_role as UserInsert["household_role"]) || null,
      living_status: (data.living_status as UserInsert["living_status"]) || null,
      district: data.district || null,
      taluk: data.taluk || null,
      village_or_town: data.village_or_town || null,
      area_type: (data.area_type as UserInsert["area_type"]) || null,
      domicile_tn: data.domicile_tn,
      years_in_tn: numOrNull(data.years_in_tn),
      religion: data.religion || null,
      caste_category: (data.caste_category as UserInsert["caste_category"]) || null,
      caste: data.caste || null,
      minority_community: data.minority_community,
      differently_abled: data.differently_abled,
      disability_type: data.differently_abled ? data.disability_type || null : null,
      disability_percentage: data.differently_abled ? data.disability_percentage : null,
      annual_family_income: numOrNull(data.annual_family_income),
      bpl_card_holder: data.bpl_card_holder,
      ration_card_type: (data.ration_card_type as UserInsert["ration_card_type"]) || null,
      family_members_in_ration: numOrNull(data.family_members_in_ration),
      family_size: numOrNull(data.family_size),
      number_of_dependents: numOrNull(data.number_of_dependents),
      number_of_earning_members: numOrNull(data.number_of_earning_members),
      bank_account: data.bank_account,
      aadhaar: data.aadhaar,
      employment_status: (data.employment_status as UserInsert["employment_status"]) || null,
      occupation: (data.occupation as UserInsert["occupation"]) || null,
      employment_exchange_reg: data.employment_exchange_reg,
      govt_employee_in_family: data.govt_employee_in_family,
      pensioner_in_family: data.pensioner_in_family,
      income_taxpayer_in_family: data.income_taxpayer_in_family,
      epfo_esic_nps: data.epfo_esic_nps,
      education_level: data.education_level || null,
      current_class_or_year: data.current_class_or_year || null,
      institution_type: (data.institution_type as UserInsert["institution_type"]) || null,
      stream: (data.stream as UserInsert["stream"]) || null,
      course_name: data.course_name || null,
      mark_10th: numOrNull(data.mark_10th),
      mark_12th: numOrNull(data.mark_12th),
      ug_cgpa: numOrNull(data.ug_cgpa),
      vocational_training: data.vocational_training,
      own_house: data.own_house,
      house_type: (data.house_type as UserInsert["house_type"]) || null,
      own_land: data.own_land,
      land_size: numOrNull(data.land_size),
      land_type: (data.land_type as UserInsert["land_type"]) || null,
      electricity_connection: data.electricity_connection,
      electricity_consumption: numOrNull(data.electricity_consumption),
      own_vehicle: data.own_vehicle,
      vehicle_type: data.vehicle_type || null,
      four_wheeler: data.four_wheeler,
      commercial_vehicle: data.commercial_vehicle,
      toilet_at_home: data.toilet_at_home,
      drinking_water_source: (data.drinking_water_source as UserInsert["drinking_water_source"]) || null,
      shg_member: data.shg_member,
      ex_serviceman: data.ex_serviceman,
      pregnant_or_lactating: data.pregnant_or_lactating,
      months_pregnant: numOrNull(data.months_pregnant),
      chronic_illness: (data.chronic_illness as UserInsert["chronic_illness"]) || null,
      health_insurance: data.health_insurance,
      bonded_labour: data.bonded_labour,
      receiving_benefit: data.receiving_benefit,
      caste_certificate: data.caste_certificate,
      farmer_registry: data.farmer_registry,
      business_registration: data.business_registration,
      number_of_children: parseInt(data.number_of_children) || 0,
      girl_child: data.girl_child,
      children_ages: data.children_ages.length > 0
        ? data.children_ages.map((a) => parseInt(a) || 0)
        : null,
      farming_type: (data.farming_type as UserInsert["farming_type"]) || null,
      kisan_credit_card: data.kisan_credit_card,
      irrigation_facility: data.irrigation_facility,
    };
  }, [data]);

  return (
    <RegistrationContext.Provider
      value={{
        data, currentStep, totalSteps,
        updateField, updateFields, setStep, nextStep, prevStep,
        resetForm, toUserInsert, shouldShowStep, getVisibleSteps,
      }}
    >
      {children}
    </RegistrationContext.Provider>
  );
}

export function useRegistration(): RegistrationContextType {
  const ctx = useContext(RegistrationContext);
  if (!ctx) {
    throw new Error("useRegistration must be used within a RegistrationProvider");
  }
  return ctx;
}

export default useRegistration;
