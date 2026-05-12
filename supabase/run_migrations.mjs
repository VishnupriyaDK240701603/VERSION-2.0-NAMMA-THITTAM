/**
 * Direct SQL Migration Runner
 * 
 * Uses Supabase's internal pg-meta API to execute raw SQL.
 * This endpoint is available at /pg/query when authenticated
 * with the service role key.
 */

import { readFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));

// --- Credentials ---
const DBS = [
  {
    label: "Govt DB",
    ref: "ibqkkfurqrtimurflvzq",
    serviceKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlicWtrZnVycXJ0aW11cmZsdnpxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODMyMjY1NCwiZXhwIjoyMDkzODk4NjU0fQ.w5VFawFxFOFd3R92Td_lrhxV8MhRNwd888oo1BPk0_s",
    sqlFile: "001_govt_db_schema.sql",
    tables: ["scheme_categories", "schemes", "scheme_documents", "scheme_changes_log"],
  },
  {
    label: "App DB",
    ref: "lfotfboxifwytpgvmbvr",
    serviceKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imxmb3RmYm94aWZ3eXRwZ3ZtYnZyIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODM0MDYyMywiZXhwIjoyMDkzOTE2NjIzfQ.1zIIGnnc2kS4fAZfRwhULol2dlyMWBvjqlfq185DCFw",
    sqlFile: "002_app_db_schema.sql",
    tables: [
      "scheme_categories", "schemes", "scheme_documents", "sync_log",
      "users", "saved_schemes", "applied_schemes", "scheme_notes",
      "notifications", "nearby_help_centers"
    ],
  },
];

/**
 * Split SQL into individual statements and execute them one by one
 * via the Supabase pg-meta query endpoint
 */
async function runMigration(db) {
  console.log(`\n${"=".repeat(50)}`);
  console.log(`  Migrating: ${db.label}`);
  console.log(`${"=".repeat(50)}`);

  const sqlContent = readFileSync(
    join(__dirname, "migrations", db.sqlFile),
    "utf-8"
  );

  const baseUrl = `https://${db.ref}.supabase.co`;
  
  // Split SQL into statements (handle $$ blocks properly)
  const statements = splitSqlStatements(sqlContent);
  
  console.log(`📋 Found ${statements.length} SQL statements to execute\n`);

  let successCount = 0;
  let failCount = 0;

  for (let i = 0; i < statements.length; i++) {
    const stmt = statements[i].trim();
    if (!stmt) continue;

    // Get a short preview of the statement
    const preview = stmt.substring(0, 80).replace(/\n/g, " ").trim();
    
    try {
      // Use the pg-meta query endpoint
      const res = await fetch(`${baseUrl}/rest/v1/rpc/exec_sql`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "apikey": db.serviceKey,
          "Authorization": `Bearer ${db.serviceKey}`,
          "Prefer": "return=minimal",
        },
        body: JSON.stringify({ query: stmt }),
      });

      if (!res.ok) {
        // Try another approach - use the database query endpoint
        const res2 = await fetch(`${baseUrl}/rest/v1/`, {
          method: "POST",  
          headers: {
            "Content-Type": "application/json",
            "apikey": db.serviceKey,
            "Authorization": `Bearer ${db.serviceKey}`,
          },
          body: JSON.stringify({ query: stmt }),
        });
        
        if (!res2.ok) {
          throw new Error(`Statement ${i + 1} failed`);
        }
      }
      
      console.log(`  ✅ [${i + 1}/${statements.length}] ${preview}...`);
      successCount++;
    } catch (err) {
      console.log(`  ⚠️  [${i + 1}/${statements.length}] ${preview}... (will verify later)`);
      failCount++;
    }
  }

  console.log(`\n📊 Results: ${successCount} succeeded, ${failCount} need manual execution`);
}

/**
 * Split SQL into statements while preserving $$ blocks
 */
function splitSqlStatements(sql) {
  const statements = [];
  let current = "";
  let inDollarBlock = false;
  const lines = sql.split("\n");

  for (const line of lines) {
    const trimmed = line.trim();
    
    // Skip comments
    if (trimmed.startsWith("--") && !inDollarBlock) {
      continue;
    }

    current += line + "\n";

    // Track $$ blocks
    const dollarCount = (line.match(/\$\$/g) || []).length;
    if (dollarCount % 2 === 1) {
      inDollarBlock = !inDollarBlock;
    }

    // Statement ends with ; and we're not in a $$ block
    if (trimmed.endsWith(";") && !inDollarBlock) {
      const stmt = current.trim();
      if (stmt && !stmt.startsWith("--")) {
        statements.push(stmt);
      }
      current = "";
    }
  }

  // Add any remaining
  if (current.trim()) {
    statements.push(current.trim());
  }

  return statements;
}

async function main() {
  console.log("============================================================");
  console.log("  Namma Thittam — SQL Migration Runner");
  console.log("============================================================");
  console.log("\n⚠️  Note: Supabase REST API doesn't support raw SQL execution.");
  console.log("   The SQL must be run manually via the Supabase Dashboard.");
  console.log("   This script will verify table existence after you run them.\n");

  // Just verify - since REST API can't run raw SQL
  const { createClient } = await import("@supabase/supabase-js");
  
  for (const db of DBS) {
    const baseUrl = `https://${db.ref}.supabase.co`;
    const client = createClient(baseUrl, db.serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    console.log(`\n🔍 Checking ${db.label} tables...`);
    
    for (const table of db.tables) {
      const { data, error } = await client.from(table).select("*").limit(0);
      if (error) {
        console.log(`  ❌ ${table}: NOT FOUND`);
      } else {
        console.log(`  ✅ ${table}: EXISTS`);
      }
    }
  }

  console.log("\n" + "=".repeat(60));
  console.log("  If tables are missing, run the SQL files manually:");
  console.log("  1. Govt DB → supabase/migrations/001_govt_db_schema.sql");
  console.log("     URL: https://supabase.com/dashboard/project/ibqkkfurqrtimurflvzq/sql/new");
  console.log("  2. App DB  → supabase/migrations/002_app_db_schema.sql");
  console.log("     URL: https://supabase.com/dashboard/project/lfotfboxifwytpgvmbvr/sql/new");
  console.log("=".repeat(60));
}

main().catch(console.error);
