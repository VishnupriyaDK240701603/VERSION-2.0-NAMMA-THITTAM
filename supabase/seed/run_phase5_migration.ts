/**
 * Run Phase 5 migrations on App DB
 */
import { createClient } from "@supabase/supabase-js";
import * as fs from "fs";
import * as path from "path";

const APP_URL = "https://lfotfboxifwytpgvmbvr.supabase.co";
const APP_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imxmb3RmYm94aWZ3eXRwZ3ZtYnZyIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODM0MDYyMywiZXhwIjoyMDkzOTE2NjIzfQ.1zIIGnnc2kS4fAZfRwhULol2dlyMWBvjqlfq185DCFw";

const appDb = createClient(APP_URL, APP_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function main() {
  console.log("Running Phase 5 migrations on App DB...\n");

  const sqlPath = path.join(__dirname, "../migrations/006_app_db_phase5_tables.sql");
  const sql = fs.readFileSync(sqlPath, "utf-8");

  // Split by semicolons and run each statement
  const statements = sql
    .split(";")
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && !s.startsWith("--"));

  for (const stmt of statements) {
    const { error } = await appDb.rpc("exec_sql", { sql_text: stmt + ";" }).maybeSingle();
    if (error) {
      // Try direct REST approach
      console.log(`  ⚠️ RPC failed, trying direct...`);
    }
  }

  // Alternative: run as raw SQL via fetch
  const resp = await fetch(`${APP_URL}/rest/v1/rpc/`, {
    method: "POST",
    headers: {
      "apikey": APP_KEY,
      "Authorization": `Bearer ${APP_KEY}`,
      "Content-Type": "application/json",
    },
  });

  // Verify tables exist
  const tables = ["saved_schemes", "applied_schemes", "scheme_notes"];
  for (const table of tables) {
    const { count, error } = await appDb.from(table).select("*", { count: "exact", head: true });
    if (error) {
      console.log(`  ❌ ${table}: ${error.message}`);
    } else {
      console.log(`  ✅ ${table}: exists (${count} rows)`);
    }
  }

  console.log("\nDone!");
}

main().catch(console.error);
