/**
 * Generate and store embeddings for all schemes
 * Run once: npx tsx supabase/seed/store_embeddings.ts
 */
import { createClient } from "@supabase/supabase-js";
import * as dotenv from "dotenv";
dotenv.config();

const appDb = createClient(
  process.env.EXPO_PUBLIC_APP_SUPABASE_URL!,
  process.env.EXPO_PUBLIC_APP_SUPABASE_ANON_KEY!
);

const HF_MODEL = "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2";
const HF_URL = `https://router.huggingface.co/hf-inference/models/${HF_MODEL}/pipeline/feature-extraction`;
const HF_KEY = process.env.EXPO_PUBLIC_HF_API_KEY!;

async function generateEmbedding(text: string): Promise<number[] | null> {
  try {
    const res = await fetch(HF_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${HF_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ inputs: text.substring(0, 512) }),
    });
    if (!res.ok) { console.error("HF error:", res.status); return null; }
    const data = await res.json();
    return Array.isArray(data[0]) ? data[0] : data;
  } catch (err) { console.error("Embedding failed:", err); return null; }
}

function sleep(ms: number) { return new Promise((r) => setTimeout(r, ms)); }

async function main() {
  console.log("🧠 Generating scheme embeddings...");

  const { data: schemes, error } = await appDb
    .from("schemes")
    .select("id, name_en, name_ta, description_en, benefits_en, department")
    .eq("is_active", true);

  if (error || !schemes) { console.error("Failed to fetch schemes:", error); return; }
  console.log(`  📊 ${schemes.length} schemes to process`);

  let success = 0;
  for (const s of schemes) {
    const text = [s.name_en, s.name_ta, s.description_en, s.benefits_en, s.department]
      .filter(Boolean).join(" ");

    const embedding = await generateEmbedding(text);
    if (!embedding) { console.log(`  ⚠️ Skip: ${s.name_en}`); continue; }

    const { error: upErr } = await appDb
      .from("schemes")
      .update({ embedding } as any)
      .eq("id", s.id);

    if (upErr) { console.error(`  ❌ ${s.name_en}:`, upErr.message); }
    else { success++; console.log(`  ✅ ${success}/${schemes.length}: ${s.name_en}`); }

    await sleep(150); // HF rate limit
  }
  console.log(`\n✅ Done! ${success}/${schemes.length} embeddings stored.`);
}

main().catch(console.error);
