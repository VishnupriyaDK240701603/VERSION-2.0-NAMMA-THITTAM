/**
 * HuggingFace Embeddings — Free multilingual model
 * Model: paraphrase-multilingual-MiniLM-L12-v2
 * Supports Tamil + English. 384 dimensions.
 */

const HF_MODEL = "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2";
const HF_URL = `https://router.huggingface.co/hf-inference/models/${HF_MODEL}/pipeline/feature-extraction`;
const REQUEST_TIMEOUT_MS = 10_000;

let warnedMissingKey = false;
let warnedForbidden = false;
let embeddingsDisabled = false;

async function fetchWithTimeout(url: string, options: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Generate a 384-dim embedding vector for text.
 * Works with Tamil and English.
 */
export async function generateEmbedding(text: string): Promise<number[] | null> {
  if (embeddingsDisabled) return null;

  const apiKey = process.env.EXPO_PUBLIC_HF_API_KEY;
  if (!apiKey) {
    if (!warnedMissingKey) {
      console.warn("[embeddings] HF API key not configured; using keyword retrieval only");
      warnedMissingKey = true;
    }
    return null;
  }

  try {
    const response = await fetchWithTimeout(HF_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ inputs: text.substring(0, 512) }),
    });

    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        embeddingsDisabled = true;
        if (!warnedForbidden) {
          console.warn(
            `[embeddings] HF returned ${response.status}; semantic search disabled for this session. Keyword retrieval will continue. Check EXPO_PUBLIC_HF_API_KEY and Hugging Face inference access.`
          );
          warnedForbidden = true;
        }
        return null;
      }

      console.warn(`[embeddings] HF error ${response.status}; using keyword retrieval`);
      return null;
    }

    const result = await response.json();
    // HF returns nested array for single input
    if (Array.isArray(result) && Array.isArray(result[0]) && typeof result[0][0] === "number") {
      return result[0] as number[];
    }
    if (Array.isArray(result) && typeof result[0] === "number") {
      return result as number[];
    }
    console.warn("[embeddings] Unexpected HF response shape");
    return null;
  } catch (err) {
    console.error("[embeddings] Failed:", err);
    return null;
  }
}
