/**
 * ============================================================================
 * Namma Thittam — Eligibility Engine Tests
 * ============================================================================
 *
 * 25 test cases covering all operators, edge cases, and performance.
 * Run: npx tsx lib/eligibility/engine.test.ts
 * ============================================================================
 */

import {
  calculateAge,
  evaluateFieldRule,
  evaluateGroupRule,
  checkEligibility,
  calculateEligibilityPercentage,
  checkUsersForScheme,
  type UserProfile,
  type FieldRule,
  type GroupRule,
  type EligibilityRules,
} from "./engine";

// ---------------------------------------------------------------------------
// TEST HELPERS
// ---------------------------------------------------------------------------

let passed = 0;
let failed = 0;

function assert(condition: boolean, name: string): void {
  if (condition) {
    console.log(`  ✅ ${name}`);
    passed++;
  } else {
    console.log(`  ❌ ${name}`);
    failed++;
  }
}

function getDOB(age: number): string {
  const d = new Date();
  d.setFullYear(d.getFullYear() - age);
  d.setMonth(d.getMonth() - 1); // ensure birthday has passed
  return d.toISOString().split("T")[0];
}

/** Build a complete UserProfile with defaults */
function makeProfile(overrides: Partial<UserProfile>): UserProfile {
  return {
    gender: "male",
    date_of_birth: getDOB(30),
    marital_status: "single",
    household_role: "member",
    living_status: null,
    area_type: "rural",
    domicile_tn: true,
    years_in_tn: 25,
    caste_category: "general",
    minority_community: false,
    differently_abled: false,
    disability_percentage: null,
    annual_family_income: 150000,
    bpl_card_holder: false,
    ration_card_type: "white",
    bank_account: true,
    aadhaar: true,
    family_size: 4,
    number_of_dependents: 2,
    number_of_earning_members: 1,
    govt_employee_in_family: false,
    pensioner_in_family: false,
    income_taxpayer_in_family: false,
    receiving_benefit: false,
    epfo_esic_nps: false,
    employment_status: "private",
    occupation: "other",
    employment_exchange_reg: false,
    education_level: "12th",
    current_class_or_year: null,
    institution_type: null,
    mark_10th: 75,
    mark_12th: 70,
    vocational_training: false,
    own_house: true,
    own_land: false,
    land_size: null,
    electricity_connection: true,
    electricity_consumption: 2000,
    own_vehicle: false,
    four_wheeler: false,
    commercial_vehicle: false,
    toilet_at_home: true,
    shg_member: false,
    ex_serviceman: false,
    pregnant_or_lactating: false,
    chronic_illness: "none",
    health_insurance: false,
    bonded_labour: false,
    caste_certificate: false,
    farmer_registry: false,
    business_registration: false,
    number_of_children: 0,
    girl_child: false,
    farming_type: null,
    kisan_credit_card: false,
    irrigation_facility: false,
    ...overrides,
  };
}

// Kalaignar Magalir Urimai rules
const KALAIGNAR_RULES: EligibilityRules = {
  operator: "AND",
  rules: [
    { field: "gender", operator: "equals", value: "female" },
    { field: "age", operator: "greater_than_or_equal", value: 21 },
    { field: "annual_family_income", operator: "less_than", value: 250000 },
    { field: "electricity_consumption", operator: "less_than", value: 3600 },
    { field: "domicile_tn", operator: "is_true" },
    { field: "income_taxpayer_in_family", operator: "is_false" },
    { field: "govt_employee_in_family", operator: "is_false" },
    { field: "four_wheeler", operator: "is_false" },
    { field: "pensioner_in_family", operator: "is_false" },
    {
      operator: "OR",
      rules: [
        { field: "household_role", operator: "equals", value: "head" },
        { field: "living_status", operator: "in", value: ["widow", "single_woman", "divorced", "deserted", "trans_woman"] },
      ],
    },
  ],
};

// PM-KISAN rules
const PMKISAN_RULES: EligibilityRules = {
  operator: "AND",
  rules: [
    { field: "occupation", operator: "equals", value: "farmer" },
    { field: "own_land", operator: "is_true" },
    { field: "domicile_tn", operator: "is_true" },
    { field: "aadhaar", operator: "is_true" },
    { field: "bank_account", operator: "is_true" },
    { field: "income_taxpayer_in_family", operator: "is_false" },
    { field: "govt_employee_in_family", operator: "is_false" },
    { field: "pensioner_in_family", operator: "is_false" },
  ],
};

// Merit Scholarship rules
const MERIT_RULES: EligibilityRules = {
  operator: "AND",
  rules: [
    { field: "employment_status", operator: "equals", value: "student" },
    { field: "domicile_tn", operator: "is_true" },
    { field: "institution_type", operator: "equals", value: "govt" },
    { field: "mark_10th", operator: "greater_than_or_equal", value: 90 },
  ],
};

// Old Age Pension rules
const OLD_AGE_PENSION_RULES: EligibilityRules = {
  operator: "AND",
  rules: [
    { field: "age", operator: "greater_than_or_equal", value: 60 },
    { field: "domicile_tn", operator: "is_true" },
    { field: "annual_family_income", operator: "less_than_or_equal", value: 72000 },
    { field: "bpl_card_holder", operator: "is_true" },
  ],
};

// ---------------------------------------------------------------------------
// RUN TESTS
// ---------------------------------------------------------------------------

function runTests(): void {
  console.log("============================================================");
  console.log("  Namma Thittam — Eligibility Engine Tests");
  console.log("============================================================\n");

  // --- calculateAge ---
  console.log("📋 calculateAge");
  assert(calculateAge(getDOB(25)) === 25, "Age 25 calculated correctly");
  assert(calculateAge(getDOB(0)) === 0, "Age 0 (newborn)");
  assert(calculateAge(getDOB(65)) === 65, "Age 65");

  // --- evaluateFieldRule ---
  console.log("\n📋 evaluateFieldRule — operators");
  const profile = makeProfile({});

  assert(
    evaluateFieldRule({ field: "gender", operator: "equals", value: "male" }, profile) === true,
    "equals: male === male"
  );
  assert(
    evaluateFieldRule({ field: "gender", operator: "not_equals", value: "female" }, profile) === true,
    "not_equals: male !== female"
  );
  assert(
    evaluateFieldRule({ field: "annual_family_income", operator: "greater_than", value: 100000 }, profile) === true,
    "greater_than: 150000 > 100000"
  );
  assert(
    evaluateFieldRule({ field: "annual_family_income", operator: "less_than", value: 200000 }, profile) === true,
    "less_than: 150000 < 200000"
  );
  assert(
    evaluateFieldRule({ field: "annual_family_income", operator: "greater_than_or_equal", value: 150000 }, profile) === true,
    "gte: 150000 >= 150000"
  );
  assert(
    evaluateFieldRule({ field: "annual_family_income", operator: "less_than_or_equal", value: 150000 }, profile) === true,
    "lte: 150000 <= 150000"
  );
  assert(
    evaluateFieldRule({ field: "caste_category", operator: "in", value: ["general", "obc"] }, profile) === true,
    "in: general in [general, obc]"
  );
  assert(
    evaluateFieldRule({ field: "caste_category", operator: "not_in", value: ["sc", "st"] }, profile) === true,
    "not_in: general not in [sc, st]"
  );
  assert(
    evaluateFieldRule({ field: "domicile_tn", operator: "is_true" }, profile) === true,
    "is_true: domicile_tn is true"
  );
  assert(
    evaluateFieldRule({ field: "govt_employee_in_family", operator: "is_false" }, profile) === true,
    "is_false: govt_employee is false"
  );
  assert(
    evaluateFieldRule({ field: "nonexistent_field", operator: "equals", value: "x" }, profile) === false,
    "Unknown field returns false"
  );

  // --- Test 1: Kalaignar — eligible female ---
  console.log("\n📋 Test 1: Kalaignar Magalir — eligible female");
  const eligibleFemale = makeProfile({
    gender: "female",
    date_of_birth: getDOB(25),
    annual_family_income: 200000,
    electricity_consumption: 3000,
    household_role: "head",
    four_wheeler: false,
    govt_employee_in_family: false,
    income_taxpayer_in_family: false,
    pensioner_in_family: false,
  });
  assert(checkEligibility(eligibleFemale, KALAIGNAR_RULES) === true, "Eligible ✅");

  // --- Test 2: Kalaignar — male user ---
  console.log("\n📋 Test 2: Kalaignar — male user");
  const maleUser = makeProfile({ gender: "male", date_of_birth: getDOB(25) });
  assert(checkEligibility(maleUser, KALAIGNAR_RULES) === false, "Not eligible (male) ❌");

  // --- Test 3: Kalaignar — female, income too high ---
  console.log("\n📋 Test 3: Kalaignar — income too high");
  const highIncome = makeProfile({
    gender: "female",
    date_of_birth: getDOB(25),
    annual_family_income: 300000,
    household_role: "head",
  });
  assert(checkEligibility(highIncome, KALAIGNAR_RULES) === false, "Not eligible (income > 250K) ❌");

  // --- Test 4: PM-KISAN — eligible farmer ---
  console.log("\n📋 Test 4: PM-KISAN — eligible farmer");
  const farmer = makeProfile({
    occupation: "farmer",
    own_land: true,
    aadhaar: true,
    bank_account: true,
    income_taxpayer_in_family: false,
    govt_employee_in_family: false,
    pensioner_in_family: false,
  });
  assert(checkEligibility(farmer, PMKISAN_RULES) === true, "Farmer eligible ✅");

  // --- Test 5: Merit Scholarship — marks 95% ---
  console.log("\n📋 Test 5: Merit Scholarship — marks 95%");
  const topStudent = makeProfile({
    employment_status: "student",
    institution_type: "govt",
    mark_10th: 95,
  });
  assert(checkEligibility(topStudent, MERIT_RULES) === true, "Top student eligible ✅");

  // --- Test 6: Merit Scholarship — marks 60% ---
  console.log("\n📋 Test 6: Merit Scholarship — marks 60%");
  const avgStudent = makeProfile({
    employment_status: "student",
    institution_type: "govt",
    mark_10th: 60,
  });
  assert(checkEligibility(avgStudent, MERIT_RULES) === false, "Avg student not eligible ❌");

  // --- Test 7: Old Age Pension — age 65 ---
  console.log("\n📋 Test 7: Old Age Pension — age 65");
  const elderly = makeProfile({
    date_of_birth: getDOB(65),
    annual_family_income: 50000,
    bpl_card_holder: true,
  });
  assert(checkEligibility(elderly, OLD_AGE_PENSION_RULES) === true, "Elderly eligible ✅");

  // --- Test 8: Old Age Pension — age 45 ---
  console.log("\n📋 Test 8: Old Age Pension — age 45");
  const middleAge = makeProfile({
    date_of_birth: getDOB(45),
    annual_family_income: 50000,
    bpl_card_holder: true,
  });
  assert(checkEligibility(middleAge, OLD_AGE_PENSION_RULES) === false, "Age 45 not eligible ❌");

  // --- Test 9: Eligibility percentage ---
  console.log("\n📋 Test 9: Eligibility percentage");
  const partialFemale = makeProfile({
    gender: "female",
    date_of_birth: getDOB(25),
    annual_family_income: 300000, // fails income < 250000
    electricity_consumption: 3000,
    household_role: "head",
    four_wheeler: false,
    govt_employee_in_family: false,
    income_taxpayer_in_family: false,
    pensioner_in_family: false,
  });
  const result = calculateEligibilityPercentage(partialFemale, KALAIGNAR_RULES);
  assert(result.percentage > 0 && result.percentage < 100, `Percentage: ${result.percentage}%`);
  assert(result.not_met.some((s) => s.includes("Income")), "Income in not_met list");
  assert(result.met.length > 0, `Met ${result.met.length} criteria`);

  // --- Test 10: Profile update trigger (unit test — no DB) ---
  console.log("\n📋 Test 10: Newly eligible detection");
  const oldP = makeProfile({ date_of_birth: getDOB(20) }); // age 20
  const newP = makeProfile({ date_of_birth: getDOB(21) }); // age 21
  const ageRule: EligibilityRules = {
    operator: "AND",
    rules: [
      { field: "age", operator: "greater_than_or_equal", value: 21 },
      { field: "domicile_tn", operator: "is_true" },
    ],
  };
  assert(checkEligibility(oldP, ageRule) === false, "Old profile: not eligible (age 20)");
  assert(checkEligibility(newP, ageRule) === true, "New profile: eligible (age 21)");

  // --- Test 11: OR group ---
  console.log("\n📋 Test 11: OR group logic");
  const orRule: EligibilityRules = {
    operator: "AND",
    rules: [
      {
        operator: "OR",
        rules: [
          { field: "gender", operator: "equals", value: "female" },
          { field: "caste_category", operator: "in", value: ["sc", "st"] },
        ],
      },
    ],
  };
  const scMale = makeProfile({ gender: "male", caste_category: "sc" });
  assert(checkEligibility(scMale, orRule) === true, "SC male passes OR (caste match)");
  const genMale = makeProfile({ gender: "male", caste_category: "general" });
  assert(checkEligibility(genMale, orRule) === false, "General male fails OR");

  // --- Test 12: Empty rules ---
  console.log("\n📋 Test 12: Edge cases");
  const emptyRules: EligibilityRules = { operator: "AND", rules: [] };
  assert(checkEligibility(makeProfile({}), emptyRules) === true, "Empty rules → eligible");

  // --- Test 13: is_false with null ---
  const nullProfile = makeProfile({ living_status: null });
  assert(
    evaluateFieldRule({ field: "living_status", operator: "is_false" }, nullProfile) === true,
    "is_false with null → true"
  );

  // --- Test 14: Deeply nested rules ---
  console.log("\n📋 Test 14: Deeply nested AND > OR > AND");
  const deepRule: EligibilityRules = {
    operator: "AND",
    rules: [
      { field: "domicile_tn", operator: "is_true" },
      {
        operator: "OR",
        rules: [
          {
            operator: "AND",
            rules: [
              { field: "gender", operator: "equals", value: "female" },
              { field: "age", operator: "greater_than_or_equal", value: 18 },
            ],
          },
          {
            operator: "AND",
            rules: [
              { field: "differently_abled", operator: "is_true" },
              { field: "disability_percentage", operator: "greater_than_or_equal", value: 40 },
            ],
          },
        ],
      },
    ],
  };
  const adultFemale = makeProfile({ gender: "female", date_of_birth: getDOB(25) });
  assert(checkEligibility(adultFemale, deepRule) === true, "Adult female passes deep nesting");
  const disabledMale = makeProfile({
    gender: "male",
    differently_abled: true,
    disability_percentage: 50,
  });
  assert(checkEligibility(disabledMale, deepRule) === true, "Disabled male passes deep nesting");
  const youngMale = makeProfile({ gender: "male", date_of_birth: getDOB(15), differently_abled: false });
  assert(checkEligibility(youngMale, deepRule) === false, "Young male fails deep nesting");

  // --- Test 15-17: Batch check ---
  console.log("\n📋 Test 15-17: Batch check");
  const users = Array.from({ length: 200 }, (_, i) => ({
    ...makeProfile({
      date_of_birth: getDOB(60 + (i % 20)),
      annual_family_income: i % 3 === 0 ? 50000 : 100000,
      bpl_card_holder: i % 2 === 0,
    }),
    id: `user-${i}`,
  }));
  const eligible = checkUsersForScheme(users, OLD_AGE_PENSION_RULES);
  assert(eligible.length > 0, `Batch: ${eligible.length}/200 eligible`);
  assert(eligible.every((id) => id.startsWith("user-")), "All IDs valid");

  // --- Test 18: Percentage 100% ---
  console.log("\n📋 Test 18: 100% eligibility");
  const fullMatch = makeProfile({
    date_of_birth: getDOB(65),
    annual_family_income: 50000,
    bpl_card_holder: true,
  });
  const r100 = calculateEligibilityPercentage(fullMatch, OLD_AGE_PENSION_RULES);
  assert(r100.percentage === 100, `100% eligible (got ${r100.percentage}%)`);
  assert(r100.not_met.length === 0, "No unmet criteria");

  // --- Test 19: Percentage 0% ---
  console.log("\n📋 Test 19: 0% eligibility");
  const noMatch = makeProfile({
    date_of_birth: getDOB(20),
    annual_family_income: 500000,
    bpl_card_holder: false,
    domicile_tn: false,
  });
  const r0 = calculateEligibilityPercentage(noMatch, OLD_AGE_PENSION_RULES);
  assert(r0.percentage === 0, `0% eligible (got ${r0.percentage}%)`);

  // --- Test 20: Tamil descriptions ---
  console.log("\n📋 Test 20: Tamil descriptions");
  const rDesc = calculateEligibilityPercentage(partialFemale, KALAIGNAR_RULES);
  assert(rDesc.met_ta.length > 0, `Tamil met descriptions exist (${rDesc.met_ta.length})`);
  assert(rDesc.not_met_ta.length > 0, `Tamil not_met descriptions exist (${rDesc.not_met_ta.length})`);

  // --- Test 21: Widow via OR group ---
  console.log("\n📋 Test 21: Widow eligible via OR group");
  const widow = makeProfile({
    gender: "female",
    date_of_birth: getDOB(35),
    annual_family_income: 200000,
    electricity_consumption: 2000,
    household_role: "member",
    living_status: "widow",
    four_wheeler: false,
    govt_employee_in_family: false,
    income_taxpayer_in_family: false,
    pensioner_in_family: false,
  });
  assert(checkEligibility(widow, KALAIGNAR_RULES) === true, "Widow eligible via OR ✅");

  // --- Test 22: Under-age female ---
  console.log("\n📋 Test 22: Under-age female");
  const youngFemale = makeProfile({
    gender: "female",
    date_of_birth: getDOB(18),
    household_role: "head",
    annual_family_income: 100000,
    electricity_consumption: 1000,
  });
  assert(checkEligibility(youngFemale, KALAIGNAR_RULES) === false, "Age 18 < 21 ❌");

  // --- Test 23: Farmer without land ---
  console.log("\n📋 Test 23: Farmer without land");
  const landless = makeProfile({ occupation: "farmer", own_land: false });
  assert(checkEligibility(landless, PMKISAN_RULES) === false, "Landless farmer ❌");

  // --- Test 24: Differently abled pension ---
  console.log("\n📋 Test 24: Differently abled pension");
  const daPension: EligibilityRules = {
    operator: "AND",
    rules: [
      { field: "differently_abled", operator: "is_true" },
      { field: "disability_percentage", operator: "greater_than_or_equal", value: 40 },
      { field: "domicile_tn", operator: "is_true" },
      { field: "age", operator: "greater_than_or_equal", value: 18 },
      { field: "annual_family_income", operator: "less_than_or_equal", value: 120000 },
    ],
  };
  const daUser = makeProfile({
    differently_abled: true,
    disability_percentage: 60,
    date_of_birth: getDOB(30),
    annual_family_income: 80000,
  });
  assert(checkEligibility(daUser, daPension) === true, "DA pension eligible ✅");

  // --- Test 25: Transgender user ---
  console.log("\n📋 Test 25: Transgender user — free bus");
  const transRule: EligibilityRules = {
    operator: "AND",
    rules: [
      {
        operator: "OR",
        rules: [
          { field: "gender", operator: "equals", value: "female" },
          { field: "gender", operator: "equals", value: "transgender" },
        ],
      },
      { field: "domicile_tn", operator: "is_true" },
    ],
  };
  const transUser = makeProfile({ gender: "transgender" });
  assert(checkEligibility(transUser, transRule) === true, "Transgender eligible ✅");

  // =========================================================================
  // PERFORMANCE BENCHMARKS (Step 12)
  // =========================================================================
  console.log("\n============================================================");
  console.log("  ⚡ Performance Benchmarks");
  console.log("============================================================\n");

  // Single scheme check
  const t1 = performance.now();
  for (let i = 0; i < 1000; i++) {
    checkEligibility(eligibleFemale, KALAIGNAR_RULES);
  }
  const singleMs = (performance.now() - t1) / 1000;
  console.log(`  Single scheme check: ${singleMs.toFixed(4)}ms (target: <1ms) ${singleMs < 1 ? "✅" : "❌"}`);

  // 300 schemes for one user
  const fakeRules = Array.from({ length: 300 }, () => KALAIGNAR_RULES);
  const t2 = performance.now();
  for (const r of fakeRules) {
    checkEligibility(eligibleFemale, r);
  }
  const bulkMs = performance.now() - t2;
  console.log(`  300 schemes × 1 user: ${bulkMs.toFixed(2)}ms (target: <100ms) ${bulkMs < 100 ? "✅" : "❌"}`);

  // 1000 users batch
  const bigUsers = Array.from({ length: 1000 }, (_, i) => ({
    ...makeProfile({ date_of_birth: getDOB(20 + (i % 50)) }),
    id: `u-${i}`,
  }));
  const t3 = performance.now();
  checkUsersForScheme(bigUsers, KALAIGNAR_RULES);
  const batchMs = performance.now() - t3;
  console.log(`  1000 users batch: ${batchMs.toFixed(2)}ms (target: <5000ms) ${batchMs < 5000 ? "✅" : "❌"}`);

  // =========================================================================
  // SUMMARY
  // =========================================================================
  console.log("\n============================================================");
  console.log(`  Results: ${passed} passed, ${failed} failed`);
  console.log("============================================================");

  if (failed > 0) process.exit(1);
}

runTests();
