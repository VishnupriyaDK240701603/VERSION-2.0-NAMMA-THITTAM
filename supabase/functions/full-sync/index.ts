/**
 * Namma Thittam — Full Sync Edge Function
 *
 * Copies ALL data from Govt DB → App DB:
 *   1. scheme_categories (upsert)
 *   2. schemes (upsert)
 *   3. scheme_documents (upsert)
 *   4. Records sync in sync_log
 *
 * Run manually once after initial deployment.
 *
 * Deploy: supabase functions deploy full-sync --project-ref <ref>
 * Invoke: curl -X POST <function-url> -H "Authorization: Bearer <key>"
 */

import { createClient, SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";

// --- DB Config ---
const GOVT_URL = Deno.env.get("GOVT_SUPABASE_URL") ?? "https://ibqkkfurqrtimurflvzq.supabase.co";
const GOVT_KEY = Deno.env.get("GOVT_SUPABASE_SERVICE_KEY") ?? "";
const APP_URL = Deno.env.get("APP_SUPABASE_URL") ?? "https://lfotfboxifwytpgvmbvr.supabase.co";
const APP_KEY = Deno.env.get("APP_SUPABASE_SERVICE_KEY") ?? "";

const BATCH_SIZE = 50;

function createDbClient(url: string, key: string): SupabaseClient {
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

async function syncCategories(govtDb: SupabaseClient, appDb: SupabaseClient): Promise<number> {
  console.log("📂 Syncing categories...");
  const { data: categories, error } = await govtDb
    .from("scheme_categories")
    .select("*");

  if (error || !categories) {
    throw new Error(`Failed to fetch categories: ${error?.message}`);
  }

  const { error: upsertErr } = await appDb
    .from("scheme_categories")
    .upsert(categories, { onConflict: "id" });

  if (upsertErr) {
    throw new Error(`Failed to upsert categories: ${upsertErr.message}`);
  }

  console.log(`  ✅ ${categories.length} categories synced`);
  return categories.length;
}

async function syncSchemes(govtDb: SupabaseClient, appDb: SupabaseClient): Promise<number> {
  console.log("📋 Syncing schemes...");

  // Count total
  const { count } = await govtDb
    .from("schemes")
    .select("*", { count: "exact", head: true });

  const total = count ?? 0;
  let synced = 0;

  for (let offset = 0; offset < total; offset += BATCH_SIZE) {
    const { data: batch, error } = await govtDb
      .from("schemes")
      .select("*")
      .range(offset, offset + BATCH_SIZE - 1)
      .order("created_at", { ascending: true });

    if (error || !batch) {
      console.error(`  ⚠️ Batch at offset ${offset} failed: ${error?.message}`);
      continue;
    }

    const { error: upsertErr } = await appDb
      .from("schemes")
      .upsert(batch, { onConflict: "id" });

    if (upsertErr) {
      console.error(`  ⚠️ Upsert batch ${offset} failed: ${upsertErr.message}`);
      continue;
    }

    synced += batch.length;
    console.log(`  📦 Batch ${Math.floor(offset / BATCH_SIZE) + 1}: ${batch.length} schemes`);
  }

  console.log(`  ✅ ${synced}/${total} schemes synced`);
  return synced;
}

async function syncDocuments(govtDb: SupabaseClient, appDb: SupabaseClient): Promise<number> {
  console.log("📄 Syncing documents...");

  const { count } = await govtDb
    .from("scheme_documents")
    .select("*", { count: "exact", head: true });

  const total = count ?? 0;
  let synced = 0;

  for (let offset = 0; offset < total; offset += BATCH_SIZE) {
    const { data: batch, error } = await govtDb
      .from("scheme_documents")
      .select("*")
      .range(offset, offset + BATCH_SIZE - 1);

    if (error || !batch) {
      console.error(`  ⚠️ Docs batch at offset ${offset} failed: ${error?.message}`);
      continue;
    }

    const { error: upsertErr } = await appDb
      .from("scheme_documents")
      .upsert(batch, { onConflict: "id" });

    if (upsertErr) {
      console.error(`  ⚠️ Docs upsert batch ${offset} failed: ${upsertErr.message}`);
      continue;
    }

    synced += batch.length;
    console.log(`  📦 Docs batch ${Math.floor(offset / BATCH_SIZE) + 1}: ${batch.length} documents`);
  }

  console.log(`  ✅ ${synced}/${total} documents synced`);
  return synced;
}

Deno.serve(async (req: Request) => {
  try {
    // Verify auth
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    console.log("🚀 Starting full sync...");
    const startTime = new Date();

    const govtDb = createDbClient(GOVT_URL, GOVT_KEY);
    const appDb = createDbClient(APP_URL, APP_KEY);

    // Sync in order: categories → schemes → documents
    const catCount = await syncCategories(govtDb, appDb);
    const schemeCount = await syncSchemes(govtDb, appDb);
    const docCount = await syncDocuments(govtDb, appDb);

    const endTime = new Date();

    // Record sync log in App DB
    const { error: logErr } = await appDb.from("sync_log").insert({
      sync_started_at: startTime.toISOString(),
      sync_completed_at: endTime.toISOString(),
      status: "success",
      schemes_added: schemeCount,
      schemes_updated: 0,
      schemes_deactivated: 0,
      error_message: null,
    });

    if (logErr) {
      console.error("⚠️ Failed to write sync log:", logErr.message);
    }

    const result = {
      success: true,
      duration_ms: endTime.getTime() - startTime.getTime(),
      categories_synced: catCount,
      schemes_synced: schemeCount,
      documents_synced: docCount,
    };

    console.log("✅ Full sync complete!", result);

    return new Response(JSON.stringify(result), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    console.error("❌ Full sync failed:", errorMsg);

    return new Response(JSON.stringify({ success: false, error: errorMsg }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
});
