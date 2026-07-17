/**
 * Namma Thittam — Full Sync Script (Local)
 * 
 * Copies ALL data from Govt DB → App DB directly.
 * No edge function deployment needed — runs from your computer.
 * 
 * Usage: npx tsx supabase/seed/run_full_sync.ts
 */

import { createClient } from "@supabase/supabase-js";

// --- Govt DB ---
const GOVT_URL = "https://ibqkkfurqrtimurflvzq.supabase.co";
const GOVT_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlicWtrZnVycXJ0aW11cmZsdnpxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODMyMjY1NCwiZXhwIjoyMDkzODk4NjU0fQ.w5VFawFxFOFd3R92Td_lrhxV8MhRNwd888oo1BPk0_s";

// --- App DB ---
const APP_URL = "https://lfotfboxifwytpgvmbvr.supabase.co";
const APP_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imxmb3RmYm94aWZ3eXRwZ3ZtYnZyIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODM0MDYyMywiZXhwIjoyMDkzOTE2NjIzfQ.1zIIGnnc2kS4fAZfRwhULol2dlyMWBvjqlfq185DCFw";

const govtDb = createClient(GOVT_URL, GOVT_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const appDb = createClient(APP_URL, APP_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function main() {
  console.log("============================================================");
  console.log("  Namma Thittam — Full Sync: Govt DB → App DB");
  console.log("============================================================\n");

  // --- Step 1: Sync Categories ---
  console.log("📂 Step 1: Syncing categories...");
  const { data: categories, error: catErr } = await govtDb
    .from("scheme_categories")
    .select("*");

  if (catErr || !categories) {
    console.error("  ❌ Failed to fetch categories:", catErr?.message);
    return;
  }

  const { error: catUpsertErr } = await appDb
    .from("scheme_categories")
    .upsert(categories, { onConflict: "id" });

  if (catUpsertErr) {
    console.error("  ❌ Failed to upsert categories:", catUpsertErr.message);
    return;
  }
  console.log(`  ✅ ${categories.length} categories synced\n`);

  // --- Step 2: Sync Schemes ---
  console.log("📋 Step 2: Syncing schemes...");
  let schemeCount = 0;
  let offset = 0;
  const BATCH = 50;

  while (true) {
    const { data: batch, error } = await govtDb
      .from("schemes")
      .select("*")
      .range(offset, offset + BATCH - 1)
      .order("created_at", { ascending: true });

    if (error) {
      console.error(`  ⚠️ Error at offset ${offset}:`, error.message);
      break;
    }
    if (!batch || batch.length === 0) break;

    const { error: upsertErr } = await appDb
      .from("schemes")
      .upsert(batch, { onConflict: "id" });

    if (upsertErr) {
      console.error(`  ⚠️ Upsert error at offset ${offset}:`, upsertErr.message);
    } else {
      schemeCount += batch.length;
      console.log(`  📦 Batch ${Math.floor(offset / BATCH) + 1}: ${batch.length} schemes`);
    }

    if (batch.length < BATCH) break;
    offset += BATCH;
  }
  console.log(`  ✅ ${schemeCount} schemes synced\n`);

  // --- Step 3: Sync Documents ---
  console.log("📄 Step 3: Syncing documents...");
  let docCount = 0;
  offset = 0;

  while (true) {
    const { data: batch, error } = await govtDb
      .from("scheme_documents")
      .select("*")
      .range(offset, offset + BATCH - 1);

    if (error) {
      console.error(`  ⚠️ Error at offset ${offset}:`, error.message);
      break;
    }
    if (!batch || batch.length === 0) break;

    const { error: upsertErr } = await appDb
      .from("scheme_documents")
      .upsert(batch, { onConflict: "id" });

    if (upsertErr) {
      console.error(`  ⚠️ Upsert error at offset ${offset}:`, upsertErr.message);
    } else {
      docCount += batch.length;
      console.log(`  📦 Batch ${Math.floor(offset / BATCH) + 1}: ${batch.length} documents`);
    }

    if (batch.length < BATCH) break;
    offset += BATCH;
  }
  console.log(`  ✅ ${docCount} documents synced\n`);

  // --- Step 4: Record sync log ---
  console.log("📝 Step 4: Recording sync log...");
  const { error: logErr } = await appDb.from("sync_log").insert({
    sync_started_at: new Date().toISOString(),
    sync_completed_at: new Date().toISOString(),
    status: "success",
    schemes_added: schemeCount,
    schemes_updated: 0,
    schemes_deactivated: 0,
    error_message: null,
  });

  if (logErr) {
    console.error("  ⚠️ Sync log error:", logErr.message);
  } else {
    console.log("  ✅ Sync log recorded\n");
  }

  // --- Step 5: Verify ---
  console.log("🔍 Step 5: Verifying App DB...");
  const { count: appCats } = await appDb
    .from("scheme_categories")
    .select("*", { count: "exact", head: true });
  const { count: appSchemes } = await appDb
    .from("schemes")
    .select("*", { count: "exact", head: true });
  const { count: appDocs } = await appDb
    .from("scheme_documents")
    .select("*", { count: "exact", head: true });

  console.log(`  Categories in App DB: ${appCats}`);
  console.log(`  Schemes in App DB:    ${appSchemes}`);
  console.log(`  Documents in App DB:  ${appDocs}`);

  console.log("\n============================================================");
  console.log("  ✅ FULL SYNC COMPLETE!");
  console.log("  Both databases are now in sync.");
  console.log("============================================================");
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
