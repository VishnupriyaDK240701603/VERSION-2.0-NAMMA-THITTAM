/**
 * Namma Thittam — Seed Runner
 * 
 * Generates SQL INSERT statements for all schemes and runs them
 * against the Govt DB via Supabase REST API.
 * 
 * Usage: npx tsx supabase/seed/run_seed.ts
 */

import { SchemeData } from "./types";
import { AGRICULTURE_SCHEMES } from "./schemes_agriculture";
import { EDUCATION_SCHEMES } from "./schemes_education";
import { HEALTH_SCHEMES } from "./schemes_health";
import { WOMEN_WELFARE_SCHEMES } from "./schemes_women_welfare";
import { SOCIAL_WELFARE_SCHEMES } from "./schemes_social_welfare";
import { HOUSING_SCHEMES } from "./schemes_housing";
import { EMPLOYMENT_SCHEMES } from "./schemes_employment";
import { DIFFERENTLY_ABLED_SCHEMES } from "./schemes_differently_abled";
import { ADDITIONAL_SCHEMES } from "./schemes_additional";
import { NEW_ADDITIONS_SCHEMES } from "./schemes_new_additions";
import { createClient } from "@supabase/supabase-js";
import * as crypto from "crypto";
import * as fs from "fs";
import * as path from "path";

// --- Config ---
const GOVT_URL = "https://lfotfboxifwytpgvmbvr.supabase.co";
const GOVT_SERVICE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imxmb3RmYm94aWZ3eXRwZ3ZtYnZyIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODM0MDYyMywiZXhwIjoyMDkzOTE2NjIzfQ.1zIIGnnc2kS4fAZfRwhULol2dlyMWBvjqlfq185DCFw";

const govtDb = createClient(GOVT_URL, GOVT_SERVICE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

// All schemes combined
const ALL_SCHEMES: SchemeData[] = [
  ...AGRICULTURE_SCHEMES,
  ...EDUCATION_SCHEMES,
  ...HEALTH_SCHEMES,
  ...WOMEN_WELFARE_SCHEMES,
  ...SOCIAL_WELFARE_SCHEMES,
  ...HOUSING_SCHEMES,
  ...EMPLOYMENT_SCHEMES,
  ...DIFFERENTLY_ABLED_SCHEMES,
  ...ADDITIONAL_SCHEMES,
  ...NEW_ADDITIONS_SCHEMES,
];

async function ensureCategories(): Promise<Map<string, string>> {
  console.log("\n📂 Ensuring categories exist...");

  const categories = [
    { name_en: "Agriculture", name_ta: "விவசாயம்", icon: "agriculture" },
    { name_en: "Health", name_ta: "சுகாதாரம்", icon: "health" },
    { name_en: "Education", name_ta: "கல்வி", icon: "education" },
    { name_en: "Women Welfare", name_ta: "பெண்கள் நலன்", icon: "women" },
    { name_en: "Social Welfare", name_ta: "சமூக நலன்", icon: "social" },
    { name_en: "Housing", name_ta: "வீட்டுவசதி", icon: "housing" },
    { name_en: "Employment", name_ta: "வேலைவாய்ப்பு", icon: "employment" },
    { name_en: "Differently Abled", name_ta: "மாற்றுத்திறனாளி", icon: "differently_abled" },
  ];

  const categoryMap = new Map<string, string>();

  for (const cat of categories) {
    // Try to find existing
    const { data: existing } = await govtDb
      .from("scheme_categories")
      .select("id")
      .eq("name_en", cat.name_en)
      .single();

    if (existing) {
      categoryMap.set(cat.name_en, existing.id);
      console.log(`  ✅ ${cat.name_en} → ${existing.id}`);
    } else {
      const { data: inserted, error } = await govtDb
        .from("scheme_categories")
        .insert({ id: crypto.randomUUID(), name_en: cat.name_en, name_ta: cat.name_ta, icon: cat.icon, is_active: true })
        .select("id")
        .single();

      if (error) {
        console.error(`  ❌ Failed to insert ${cat.name_en}:`, error.message);
      } else if (inserted) {
        categoryMap.set(cat.name_en, inserted.id);
        console.log(`  ✅ ${cat.name_en} → ${inserted.id} (created)`);
      }
    }
  }

  return categoryMap;
}

async function insertSchemes(categoryMap: Map<string, string>): Promise<void> {
  console.log(`\n📋 Inserting ${ALL_SCHEMES.length} schemes...\n`);

  let success = 0;
  let skipped = 0;
  let failed = 0;

  for (let i = 0; i < ALL_SCHEMES.length; i++) {
    const scheme = ALL_SCHEMES[i];
    const categoryId = categoryMap.get(scheme.category);

    if (!categoryId) {
      console.error(`  ❌ [${i + 1}] No category for "${scheme.category}" — skipping ${scheme.name_en}`);
      failed++;
      continue;
    }

    // Check if scheme already exists
    const { data: existing } = await govtDb
      .from("schemes")
      .select("id")
      .eq("name_en", scheme.name_en)
      .single();

    if (existing) {
      console.log(`  🔄  [${i + 1}/${ALL_SCHEMES.length}] ${scheme.name_en} (updating apply_url)`);
      await govtDb.from("schemes").update({ apply_url: scheme.apply_url }).eq("id", existing.id);
      skipped++;

      // Still ensure documents exist
      await insertDocuments(existing.id, scheme);
      continue;
    }

    // Insert scheme
    const { data: inserted, error } = await govtDb
      .from("schemes")
      .insert({
        id: crypto.randomUUID(),
        category_id: categoryId,
        name_en: scheme.name_en,
        name_ta: scheme.name_ta,
        description_en: scheme.description_en,
        description_ta: scheme.description_ta,
        benefits_en: scheme.benefits_en,
        benefits_ta: scheme.benefits_ta,
        eligibility_rules: scheme.eligibility_rules,
        apply_url: scheme.apply_url,
        helpline_number: scheme.helpline_number,
        deadline: scheme.deadline,
        is_active: true,
        launched_by: scheme.launched_by,
        department: scheme.department,
      })
      .select("id")
      .single();

    if (error) {
      console.error(`  ❌ [${i + 1}/${ALL_SCHEMES.length}] ${scheme.name_en}: ${error.message}`);
      failed++;
      continue;
    }

    if (inserted) {
      await insertDocuments(inserted.id, scheme);
      console.log(`  ✅ [${i + 1}/${ALL_SCHEMES.length}] ${scheme.name_en} (${scheme.documents.length} docs)`);
      success++;
    }
  }

  console.log(`\n📊 Results: ${success} inserted, ${skipped} skipped, ${failed} failed`);
}

async function insertDocuments(schemeId: string, scheme: SchemeData): Promise<void> {
  for (const doc of scheme.documents) {
    // Check if document already exists
    const { data: existing } = await govtDb
      .from("scheme_documents")
      .select("id")
      .eq("scheme_id", schemeId)
      .eq("document_name_en", doc.document_name_en)
      .single();

    if (existing) continue;

    const { error } = await govtDb.from("scheme_documents").insert({
      id: crypto.randomUUID(),
      scheme_id: schemeId,
      document_name_en: doc.document_name_en,
      document_name_ta: doc.document_name_ta,
      is_mandatory: doc.is_mandatory,
      notes_en: doc.notes_en,
      notes_ta: doc.notes_ta,
    });

    if (error) {
      console.error(`    ⚠️  Doc "${doc.document_name_en}": ${error.message}`);
    }
  }
}

function generateSQLFile(categoryMap: Map<string, string>): void {
  const lines: string[] = [
    "-- ============================================================================",
    "-- Namma Thittam — GOVT DB — All Schemes INSERT SQL",
    "-- Auto-generated by run_seed.ts",
    `-- Generated: ${new Date().toISOString()}`,
    `-- Total Schemes: ${ALL_SCHEMES.length}`,
    "-- ============================================================================",
    "",
  ];

  for (const scheme of ALL_SCHEMES) {
    const esc = (s: string | null) => s ? `'${s.replace(/'/g, "''")}'` : "null";
    const rules = JSON.stringify(scheme.eligibility_rules).replace(/'/g, "''");

    lines.push(`-- ${scheme.name_en}`);
    lines.push(`INSERT INTO schemes (category_id, name_en, name_ta, description_en, description_ta, benefits_en, benefits_ta, eligibility_rules, apply_url, helpline_number, deadline, is_active, launched_by, department) VALUES (`);
    lines.push(`  (SELECT id FROM scheme_categories WHERE name_en = ${esc(scheme.category)}),`);
    lines.push(`  ${esc(scheme.name_en)}, ${esc(scheme.name_ta)},`);
    lines.push(`  ${esc(scheme.description_en)}, ${esc(scheme.description_ta)},`);
    lines.push(`  ${esc(scheme.benefits_en)}, ${esc(scheme.benefits_ta)},`);
    lines.push(`  '${rules}'::jsonb,`);
    lines.push(`  ${esc(scheme.apply_url)}, ${esc(scheme.helpline_number)}, null, true,`);
    lines.push(`  ${esc(scheme.launched_by)}, ${esc(scheme.department)}`);
    lines.push(`) ON CONFLICT DO NOTHING;`);
    lines.push("");

    for (const doc of scheme.documents) {
      lines.push(`INSERT INTO scheme_documents (scheme_id, document_name_en, document_name_ta, is_mandatory, notes_en, notes_ta) VALUES (`);
      lines.push(`  (SELECT id FROM schemes WHERE name_en = ${esc(scheme.name_en)}),`);
      lines.push(`  ${esc(doc.document_name_en)}, ${esc(doc.document_name_ta)}, ${doc.is_mandatory}, ${esc(doc.notes_en)}, ${esc(doc.notes_ta)}`);
      lines.push(`) ON CONFLICT DO NOTHING;`);
    }
    lines.push("");
  }

  const outPath = path.join(__dirname, "..", "migrations", "004_govt_db_all_schemes.sql");
  fs.writeFileSync(outPath, lines.join("\n"), "utf-8");
  console.log(`\n📄 SQL file written to: ${outPath}`);
}

async function main() {
  console.log("============================================================");
  console.log("  Namma Thittam — Scheme Seed Runner");
  console.log(`  Total schemes: ${ALL_SCHEMES.length}`);
  console.log("============================================================");

  // Count by category
  const counts = new Map<string, number>();
  for (const s of ALL_SCHEMES) {
    counts.set(s.category, (counts.get(s.category) || 0) + 1);
  }
  console.log("\nScheme counts by category:");
  for (const [cat, count] of counts) {
    console.log(`  ${cat}: ${count}`);
  }

  // Step 1: Ensure categories
  const categoryMap = await ensureCategories();

  // Step 2: Generate SQL file for reference
  generateSQLFile(categoryMap);

  // Step 3: Insert schemes via API
  await insertSchemes(categoryMap);

  console.log("\n✅ Seed complete!");
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
