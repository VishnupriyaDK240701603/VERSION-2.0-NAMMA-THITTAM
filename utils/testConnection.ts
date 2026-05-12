/**
 * Test DB Connection
 *
 * Quick diagnostic utility to verify that both Supabase clients
 * can reach their respective databases.
 *
 * Usage: Import and call `testConnections()` from any screen or
 *        the app entry point during development.
 */

import { govtDb } from "../lib/supabase/govtDb";
import { appDb } from "../lib/supabase/appDb";

interface ConnectionResult {
  govtDb: { status: "success" | "failed"; message: string };
  appDb: { status: "success" | "failed"; message: string };
}

/**
 * Tests connectivity to both Govt DB and App DB by attempting
 * to fetch a single row from a known table in each.
 */
export async function testConnections(): Promise<ConnectionResult> {
  const result: ConnectionResult = {
    govtDb: { status: "failed", message: "" },
    appDb: { status: "failed", message: "" },
  };

  // -----------------------------------------------------------------------
  // Test Govt DB — fetch one row from scheme_categories
  // -----------------------------------------------------------------------
  try {
    console.log("🔄 Testing Govt DB connection...");
    const { data, error } = await govtDb
      .from("scheme_categories")
      .select("id, name_en")
      .limit(1);

    if (error) {
      result.govtDb = { status: "failed", message: `Govt DB error: ${error.message}` };
      console.error("❌ Govt DB:", error.message);
    } else {
      result.govtDb = {
        status: "success",
        message: `Govt DB connected! Rows returned: ${data?.length ?? 0}`,
      };
      console.log("✅ Govt DB:", result.govtDb.message);
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    result.govtDb = { status: "failed", message: `Govt DB exception: ${msg}` };
    console.error("❌ Govt DB exception:", msg);
  }

  // -----------------------------------------------------------------------
  // Test App DB — fetch one row from users
  // -----------------------------------------------------------------------
  try {
    console.log("🔄 Testing App DB connection...");
    const { data, error } = await appDb
      .from("users")
      .select("id, username")
      .limit(1);

    if (error) {
      result.appDb = { status: "failed", message: `App DB error: ${error.message}` };
      console.error("❌ App DB:", error.message);
    } else {
      result.appDb = {
        status: "success",
        message: `App DB connected! Rows returned: ${data?.length ?? 0}`,
      };
      console.log("✅ App DB:", result.appDb.message);
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    result.appDb = { status: "failed", message: `App DB exception: ${msg}` };
    console.error("❌ App DB exception:", msg);
  }

  // -----------------------------------------------------------------------
  // Summary
  // -----------------------------------------------------------------------
  console.log("\n📊 Connection Test Summary:");
  console.log(`   Govt DB: ${result.govtDb.status === "success" ? "✅" : "❌"} ${result.govtDb.message}`);
  console.log(`   App  DB: ${result.appDb.status === "success" ? "✅" : "❌"} ${result.appDb.message}`);

  return result;
}

export default testConnections;
