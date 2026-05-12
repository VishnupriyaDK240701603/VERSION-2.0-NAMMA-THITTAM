/**
 * Namma Thittam — Nightly Sync Edge Function
 *
 * Incremental sync from Govt DB → App DB based on change log:
 *   1. Fetch last sync time from App DB sync_log
 *   2. Query scheme_changes_log for changes since last sync
 *   3. Apply changes: created → INSERT, updated → UPDATE, deactivated → set is_active=false
 *   4. Sync related documents
 *   5. Sync categories
 *   6. Send notifications for new schemes to eligible users
 *   7. Record sync result
 *
 * Scheduled via pg_cron at 18:30 UTC daily (00:00 IST)
 */

import { createClient, SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";

// --- DB Config ---
const GOVT_URL = Deno.env.get("GOVT_SUPABASE_URL") ?? "https://ibqkkfurqrtimurflvzq.supabase.co";
const GOVT_KEY = Deno.env.get("GOVT_SUPABASE_SERVICE_KEY") ?? "";
const APP_URL = Deno.env.get("APP_SUPABASE_URL") ?? "https://lfotfboxifwytpgvmbvr.supabase.co";
const APP_KEY = Deno.env.get("APP_SUPABASE_SERVICE_KEY") ?? "";

const BATCH_SIZE = 50;
const USER_BATCH_SIZE = 100;

interface ChangeLog {
  id: string;
  scheme_id: string;
  change_type: "created" | "updated" | "deactivated";
  changed_at: string;
}

interface EligibilityRule {
  field?: string;
  operator: string;
  value?: any;
  rules?: EligibilityRule[];
}

function createDbClient(url: string, key: string): SupabaseClient {
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

/** Get last successful sync time from App DB */
async function getLastSyncTime(appDb: SupabaseClient): Promise<string> {
  const { data } = await appDb
    .from("sync_log")
    .select("sync_completed_at")
    .eq("status", "success")
    .order("sync_completed_at", { ascending: false })
    .limit(1)
    .single();

  // Default to 30 days ago if no sync found
  return data?.sync_completed_at ?? new Date(Date.now() - 30 * 86400000).toISOString();
}

/** Fetch changes from Govt DB since last sync */
async function getChanges(govtDb: SupabaseClient, since: string): Promise<ChangeLog[]> {
  const allChanges: ChangeLog[] = [];
  let offset = 0;

  while (true) {
    const { data, error } = await govtDb
      .from("scheme_changes_log")
      .select("*")
      .gt("changed_at", since)
      .order("changed_at", { ascending: true })
      .range(offset, offset + BATCH_SIZE - 1);

    if (error) {
      console.error(`⚠️ Error fetching changes: ${error.message}`);
      break;
    }
    if (!data || data.length === 0) break;

    allChanges.push(...data);
    if (data.length < BATCH_SIZE) break;
    offset += BATCH_SIZE;
  }

  return allChanges;
}

/** Process a single scheme change */
async function processChange(
  change: ChangeLog,
  govtDb: SupabaseClient,
  appDb: SupabaseClient,
  stats: { added: number; updated: number; deactivated: number }
): Promise<void> {
  switch (change.change_type) {
    case "created": {
      // Fetch full scheme from Govt DB
      const { data: scheme } = await govtDb
        .from("schemes")
        .select("*")
        .eq("id", change.scheme_id)
        .single();

      if (!scheme) return;

      const { error } = await appDb
        .from("schemes")
        .upsert(scheme, { onConflict: "id" });

      if (!error) {
        stats.added++;
        // Sync documents for this scheme
        await syncSchemeDocuments(change.scheme_id, govtDb, appDb);
      }
      break;
    }

    case "updated": {
      const { data: scheme } = await govtDb
        .from("schemes")
        .select("*")
        .eq("id", change.scheme_id)
        .single();

      if (!scheme) return;

      const { error } = await appDb
        .from("schemes")
        .upsert(scheme, { onConflict: "id" });

      if (!error) {
        stats.updated++;
        await syncSchemeDocuments(change.scheme_id, govtDb, appDb);
      }
      break;
    }

    case "deactivated": {
      const { error } = await appDb
        .from("schemes")
        .update({ is_active: false })
        .eq("id", change.scheme_id);

      if (!error) stats.deactivated++;
      break;
    }
  }
}

/** Sync documents for a specific scheme */
async function syncSchemeDocuments(
  schemeId: string,
  govtDb: SupabaseClient,
  appDb: SupabaseClient
): Promise<void> {
  const { data: docs } = await govtDb
    .from("scheme_documents")
    .select("*")
    .eq("scheme_id", schemeId);

  if (docs && docs.length > 0) {
    await appDb.from("scheme_documents").upsert(docs, { onConflict: "id" });
  }
}

/** Sync any new/updated categories */
async function syncCategories(govtDb: SupabaseClient, appDb: SupabaseClient): Promise<void> {
  const { data: categories } = await govtDb.from("scheme_categories").select("*");
  if (categories && categories.length > 0) {
    await appDb.from("scheme_categories").upsert(categories, { onConflict: "id" });
  }
}

/** Check if a user matches a single rule */
function evaluateRule(rule: EligibilityRule, user: Record<string, any>): boolean {
  // Nested group (AND/OR)
  if (rule.rules && rule.rules.length > 0) {
    const op = rule.operator?.toUpperCase();
    if (op === "OR") {
      return rule.rules.some((r) => evaluateRule(r, user));
    }
    return rule.rules.every((r) => evaluateRule(r, user));
  }

  // Leaf rule
  if (!rule.field) return true;

  const userVal = user[rule.field];
  const ruleVal = rule.value;

  // Calculate age from date_of_birth
  let fieldVal = userVal;
  if (rule.field === "age" && user.date_of_birth) {
    const dob = new Date(user.date_of_birth);
    const now = new Date();
    fieldVal = Math.floor((now.getTime() - dob.getTime()) / (365.25 * 86400000));
  }

  switch (rule.operator) {
    case "equals":
      return fieldVal === ruleVal;
    case "not_equals":
      return fieldVal !== ruleVal;
    case "greater_than":
      return typeof fieldVal === "number" && fieldVal > ruleVal;
    case "less_than":
      return typeof fieldVal === "number" && fieldVal < ruleVal;
    case "greater_than_or_equal":
      return typeof fieldVal === "number" && fieldVal >= ruleVal;
    case "less_than_or_equal":
      return typeof fieldVal === "number" && fieldVal <= ruleVal;
    case "in":
      return Array.isArray(ruleVal) && ruleVal.includes(fieldVal);
    case "not_in":
      return Array.isArray(ruleVal) && !ruleVal.includes(fieldVal);
    case "is_true":
      return fieldVal === true;
    case "is_false":
      return fieldVal === false || fieldVal === null || fieldVal === undefined;
    default:
      return true;
  }
}

/** Check if user is eligible for a scheme */
function isUserEligible(user: Record<string, any>, rules: EligibilityRule): boolean {
  return evaluateRule(rules, user);
}

/** Send notifications for new schemes to eligible users */
async function sendNewSchemeNotifications(
  newSchemeIds: string[],
  govtDb: SupabaseClient,
  appDb: SupabaseClient
): Promise<number> {
  if (newSchemeIds.length === 0) return 0;

  console.log(`🔔 Processing notifications for ${newSchemeIds.length} new schemes...`);
  let totalNotifications = 0;

  for (const schemeId of newSchemeIds) {
    // Get scheme details
    const { data: scheme } = await govtDb
      .from("schemes")
      .select("id, name_en, name_ta, eligibility_rules")
      .eq("id", schemeId)
      .single();

    if (!scheme) continue;

    // Process users in batches
    let userOffset = 0;
    while (true) {
      const { data: users } = await appDb
        .from("users")
        .select("*")
        .range(userOffset, userOffset + USER_BATCH_SIZE - 1);

      if (!users || users.length === 0) break;

      const notifications: any[] = [];

      for (const user of users) {
        if (isUserEligible(user, scheme.eligibility_rules)) {
          notifications.push({
            user_id: user.id,
            scheme_id: scheme.id,
            type: "new_scheme",
            title_en: "New scheme available for you!",
            title_ta: "உங்களுக்கு புதிய திட்டம் உள்ளது!",
            message_en: `${scheme.name_en} is now available for you`,
            message_ta: `${scheme.name_ta} இப்போது உங்களுக்குக் கிடைக்கிறது`,
            is_read: false,
          });
        }
      }

      // Insert notifications in batch
      if (notifications.length > 0) {
        const { error } = await appDb.from("notifications").insert(notifications);
        if (!error) {
          totalNotifications += notifications.length;
        }
      }

      if (users.length < USER_BATCH_SIZE) break;
      userOffset += USER_BATCH_SIZE;
    }
  }

  console.log(`  ✅ ${totalNotifications} notifications sent`);
  return totalNotifications;
}

Deno.serve(async (req: Request) => {
  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    console.log("🌙 Starting nightly sync...");
    const startTime = new Date();

    const govtDb = createDbClient(GOVT_URL, GOVT_KEY);
    const appDb = createDbClient(APP_URL, APP_KEY);

    // Step 1: Get last sync time
    const lastSync = await getLastSyncTime(appDb);
    console.log(`  📅 Last sync: ${lastSync}`);

    // Step 2: Sync categories first
    await syncCategories(govtDb, appDb);

    // Step 3: Get changes since last sync
    const changes = await getChanges(govtDb, lastSync);
    console.log(`  📊 Found ${changes.length} changes since last sync`);

    if (changes.length === 0) {
      // No changes — record success
      await appDb.from("sync_log").insert({
        sync_started_at: startTime.toISOString(),
        sync_completed_at: new Date().toISOString(),
        status: "success",
        schemes_added: 0,
        schemes_updated: 0,
        schemes_deactivated: 0,
        error_message: null,
      });

      return new Response(JSON.stringify({
        success: true,
        message: "No changes to sync",
        changes_found: 0,
      }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Step 4: Process changes in batches
    const stats = { added: 0, updated: 0, deactivated: 0 };
    const newSchemeIds: string[] = [];

    for (let i = 0; i < changes.length; i += BATCH_SIZE) {
      const batch = changes.slice(i, i + BATCH_SIZE);
      for (const change of batch) {
        try {
          await processChange(change, govtDb, appDb, stats);
          if (change.change_type === "created") {
            newSchemeIds.push(change.scheme_id);
          }
        } catch (err) {
          console.error(`  ⚠️ Error processing change ${change.id}: ${err}`);
        }
      }
    }

    // Step 5: Send notifications for new schemes
    const notifCount = await sendNewSchemeNotifications(newSchemeIds, govtDb, appDb);

    const endTime = new Date();

    // Step 6: Record sync result
    await appDb.from("sync_log").insert({
      sync_started_at: startTime.toISOString(),
      sync_completed_at: endTime.toISOString(),
      status: "success",
      schemes_added: stats.added,
      schemes_updated: stats.updated,
      schemes_deactivated: stats.deactivated,
      error_message: null,
    });

    const result = {
      success: true,
      duration_ms: endTime.getTime() - startTime.getTime(),
      changes_processed: changes.length,
      schemes_added: stats.added,
      schemes_updated: stats.updated,
      schemes_deactivated: stats.deactivated,
      notifications_sent: notifCount,
    };

    console.log("✅ Nightly sync complete!", result);

    return new Response(JSON.stringify(result), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    console.error("❌ Nightly sync failed:", errorMsg);

    // Try to log the error
    try {
      const appDb = createDbClient(APP_URL, APP_KEY);
      await appDb.from("sync_log").insert({
        sync_started_at: new Date().toISOString(),
        sync_completed_at: new Date().toISOString(),
        status: "failed",
        schemes_added: 0,
        schemes_updated: 0,
        schemes_deactivated: 0,
        error_message: errorMsg,
      });
    } catch (_) { /* silent */ }

    return new Response(JSON.stringify({ success: false, error: errorMsg }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
});
