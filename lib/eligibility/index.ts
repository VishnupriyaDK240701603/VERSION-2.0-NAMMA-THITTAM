/**
 * Eligibility Module — Public API
 *
 * Re-exports everything from the pure engine and the service layer.
 */

// Pure engine (no DB, no API — works everywhere)
export {
  calculateAge,
  evaluateFieldRule,
  evaluateGroupRule,
  checkEligibility,
  calculateEligibilityPercentage,
  checkUsersForScheme,
  isGroupRule,
  isFieldRule,
  flattenFieldRules,
  describeFieldRule,
} from "./engine";

export type {
  UserProfile,
  FieldRule,
  GroupRule,
  Rule,
  EligibilityRules,
  EligibilityResult,
} from "./engine";

// Service layer (uses App DB)
export {
  getEligibleSchemes,
  getEligibleCountPerCategory,
  searchSchemes,
  onProfileUpdate,
} from "./service";

export type { CategoryCount, SchemeSearchResult } from "./service";
