/**
 * HuggingFace Embeddings — Free multilingual model
 * Model: paraphrase-multilingual-MiniLM-L12-v2
 * Supports Tamil + English. 384 dimensions.
 */

const HF_MODEL = "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2";
const HF_URL = `https://router.huggingface.co/hf-inference/models/${HF_MODEL}/pipeline/feature-extraction`;

/**
 * Generate a 384-dim embedding vector for text.
 * Works with Tamil and English.
 */
export async function generateEmbedding(text: string): Promise<number[] | null> {
  const apiKey = process.env.EXPO_PUBLIC_HF_API_KEY;
  if (!apiKey) {
    console.error("[embeddings] HF API key not configured");
    return null;
  }

  try {
    const response = await fetch(HF_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ inputs: text.substring(0, 512) }),
    });

    if (!response.ok) {
      console.error("[embeddings] HF error:", response.status);
      return null;
    }

    const result = await response.json();
    // HF returns nested array for single input
    if (Array.isArray(result) && Array.isArray(result[0])) {
      return result[0] as number[];
    }
    return result as number[];
  } catch (err) {
    console.error("[embeddings] Failed:", err);
    return null;
  }
}
