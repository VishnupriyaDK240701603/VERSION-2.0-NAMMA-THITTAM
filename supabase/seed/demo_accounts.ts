/**
 * Demo Accounts Seed — 3 demo profiles for prototype demo
 * Run: npx tsx supabase/seed/demo_accounts.ts
 */
import { createClient } from "@supabase/supabase-js";
import * as dotenv from "dotenv";
dotenv.config();

const appDb = createClient(
  process.env.EXPO_PUBLIC_APP_SUPABASE_URL!,
  process.env.EXPO_PUBLIC_APP_SUPABASE_ANON_KEY!
);

const DEMO_ACCOUNTS = [
  {
    username: "demo_farmer",
    password: "Demo@123",
    full_name: "விவசாயி ராஜு",
    date_of_birth: "1981-03-15",
    gender: "male",
    occupation: "farmer",
    caste_category: "sc",
    annual_family_income: 120000,
    district: "Madurai",
    area_type: "rural",
    education_level: "10th_pass",
    own_land: true,
    land_size: 3,
    land_type: "dryland",
    ration_card_type: "green",
    aadhaar: true,
    bank_account: true,
    differently_abled: false,
    marital_status: "married",
    number_of_dependents: 4,
    family_size: 6,
    domicile_tn: true,
    employment_status: "self_employed",
    farming_type: "crop",
    kisan_credit_card: true,
    irrigation_facility: false,
    bpl_card_holder: true,
  },
  {
    username: "demo_student",
    password: "Demo@123",
    full_name: "மாணவி பிரியா",
    date_of_birth: "2007-06-20",
    gender: "female",
    occupation: "other",
    caste_category: "bc",
    annual_family_income: 80000,
    district: "Chennai",
    area_type: "urban",
    education_level: "11th_studying",
    institution_type: "govt",
    mark_10th: 85,
    stream: "science",
    ration_card_type: "green",
    aadhaar: true,
    bank_account: true,
    differently_abled: false,
    marital_status: "single",
    number_of_dependents: 0,
    family_size: 4,
    domicile_tn: true,
    employment_status: "student",
    girl_child: true,
    bpl_card_holder: false,
  },
  {
    username: "demo_elder",
    password: "Demo@123",
    full_name: "முதியவர் லட்சுமி",
    date_of_birth: "1958-11-05",
    gender: "female",
    occupation: "other",
    caste_category: "mbc",
    annual_family_income: 60000,
    district: "Thanjavur",
    area_type: "rural",
    education_level: "no_education",
    ration_card_type: "green",
    aadhaar: true,
    bank_account: true,
    differently_abled: false,
    marital_status: "widow",
    living_status: "widow",
    number_of_dependents: 0,
    family_size: 1,
    domicile_tn: true,
    employment_status: "unemployed",
    bpl_card_holder: true,
  },
];

async function seedDemoAccounts() {
  console.log("👥 Creating demo accounts...\n");

  for (const account of DEMO_ACCOUNTS) {
    const { data: existing } = await appDb
      .from("users")
      .select("id")
      .eq("username", account.username)
      .maybeSingle();

    if (existing) {
      console.log(`  ⏭️  ${account.username} already exists`);
      continue;
    }

    const { error } = await appDb.from("users").insert(account as any);
    if (error) {
      console.error(`  ❌ ${account.username}: ${error.message}`);
    } else {
      console.log(`  ✅ ${account.full_name} (${account.username})`);
    }
  }

  console.log("\n✅ Demo accounts ready!");
  console.log("   demo_farmer / Demo@123");
  console.log("   demo_student / Demo@123");
  console.log("   demo_elder / Demo@123");
}

seedDemoAccounts().catch(console.error);
