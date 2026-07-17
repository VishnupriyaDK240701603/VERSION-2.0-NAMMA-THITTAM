/**
 * Groq LLM Client — Production-grade inference
 * Model: llama-3.3-70b-versatile (best for Tamil + English)
 *
 * Features:
 * - AbortController timeout (15s)
 * - Automatic retry on transient errors (429, 5xx)
 * - Word-level simulated streaming for natural typing effect
 * - Proper error categorization and user-friendly messages
 */

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = "llama-3.3-70b-versatile";
const REQUEST_TIMEOUT_MS = 25_000;
const MAX_RETRIES = 2;
const RETRY_DELAY_MS = 1500;
const MAX_TOKENS = 800;
const TEMPERATURE = 0.15; // Low for factual accuracy, >0 for natural tone

export interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

type GroqResponsePayload = {
  choices?: Array<{
    message?: {
      content?: unknown;
    };
  }>;
};

/**
 * Delay helper for retry backoff.
 */
function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Determine if an HTTP status code is retryable.
 */
function isRetryableStatus(status: number): boolean {
  return status === 429 || status >= 500;
}

/**
 * Fetch with timeout using AbortController.
 */
async function fetchWithTimeout(
  url: string,
  options: RequestInit,
  timeoutMs: number
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    return response;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Core API call with retry logic.
 */
async function callGroqAPI(messages: ChatMessage[]): Promise<string> {
  const apiKey = process.env.EXPO_PUBLIC_GROQ_API_KEY;
  if (!apiKey) {
    throw new GroqError("API key not configured. Check .env file.", "config");
  }

  const body = JSON.stringify({
    model: MODEL,
    messages,
    stream: false,
    max_tokens: MAX_TOKENS,
    temperature: TEMPERATURE,
  });

  const headers = {
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json",
  };

  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const response = await fetchWithTimeout(
        GROQ_API_URL,
        { method: "POST", headers, body },
        REQUEST_TIMEOUT_MS
      );

      if (response.ok) {
        const data = (await response.json()) as GroqResponsePayload;
        const content = data.choices?.[0]?.message?.content;
        if (typeof content !== "string" || !content.trim()) {
          throw new GroqError("Empty response from model.", "empty");
        }
        return content.trim();
      }

      // Retryable error
      if (isRetryableStatus(response.status) && attempt < MAX_RETRIES) {
        const errText = await response.text().catch(() => "");
        console.warn(
          `[groq] Retryable error ${response.status} (attempt ${attempt + 1}/${MAX_RETRIES + 1}):`,
          errText.substring(0, 200)
        );
        await delay(RETRY_DELAY_MS * (attempt + 1));
        continue;
      }

      // Non-retryable or exhausted retries
      if (response.status === 429) {
        throw new GroqError("Rate limited. Please wait a moment.", "rate_limit");
      }
      if (response.status === 401 || response.status === 403) {
        throw new GroqError(
          "Authentication failed. Check your Groq API key and access.",
          "forbidden"
        );
      }
      const errText = await response.text().catch(() => "");
      console.error("[groq] API error:", response.status, errText.substring(0, 300));
      throw new GroqError(`API error (${response.status})`, "api");
    } catch (err) {
      if (err instanceof GroqError) throw err;

      // Abort / timeout
      if (err instanceof Error && err.name === "AbortError") {
        throw new GroqError("Request timed out. Please try again.", "timeout");
      }

      // Network error — retry if possible
      lastError = err as Error;
      if (attempt < MAX_RETRIES) {
        console.warn(`[groq] Network error, retrying (${attempt + 1}):`, (err as Error).message);
        await delay(RETRY_DELAY_MS * (attempt + 1));
        continue;
      }
    }
  }

  console.error("[groq] All retries exhausted:", lastError?.message);
  throw new GroqError("Network error. Check your internet connection.", "network");
}

/**
 * Custom error class for Groq failures.
 */
export class GroqError extends Error {
  type: "config" | "rate_limit" | "timeout" | "network" | "api" | "forbidden" | "empty";

  constructor(message: string, type: GroqError["type"]) {
    super(message);
    this.name = "GroqError";
    this.type = type;
  }
}

/**
 * Get a user-friendly error message in the appropriate language.
 */
export function getErrorMessage(err: unknown, language: "tamil" | "english"): string {
  if (err instanceof GroqError) {
    const messages: Record<GroqError["type"], { ta: string; en: string }> = {
      config: {
        ta: "அமைப்பு பிழை. நிர்வாகியை தொடர்பு கொள்ளவும்.",
        en: "Configuration error. Please contact support.",
      },
      rate_limit: {
        ta: "சற்று நேரம் கழித்து மீண்டும் கேளுங்கள்.",
        en: "Please wait a moment and try again.",
      },
      timeout: {
        ta: "பதில் தாமதமாகிறது. மீண்டும் முயற்சிக்கவும்.",
        en: "Response timed out. Please try again.",
      },
      network: {
        ta: "இணைய இணைப்பை சரிபாருங்கள். மீண்டும் முயற்சிக்கவும்.",
        en: "Check your internet connection and try again.",
      },
      api: {
        ta: "பிழை ஏற்பட்டது. மீண்டும் முயற்சிக்கவும்.",
        en: "An error occurred. Please try again.",
      },
      forbidden: {
        ta: "அங்கீகாரம் தோல்வியடைந்தது. Groq API விசையைப் மற்றும் அணுகலை சரிபார்க்கவும்.",
        en: "Authentication failed. Check your Groq API key and access.",
      },
      empty: {
        ta: "பதில் கிடைக்கவில்லை. மீண்டும் கேளுங்கள்.",
        en: "No response received. Please ask again.",
      },
    };
    return language === "tamil" ? messages[err.type].ta : messages[err.type].en;
  }
  return language === "tamil"
    ? "பிழை ஏற்பட்டது. மீண்டும் முயற்சிக்கவும்."
    : "An error occurred. Please try again.";
}

/**
 * Get chat response from Groq API with simulated word-level streaming.
 * Delivers a natural typing effect in the UI.
 */
export async function streamChatResponse(
  messages: ChatMessage[],
  onChunk: (chunk: string) => void,
  onComplete: (fullText: string) => void
): Promise<string> {
  try {
    const fullText = await callGroqAPI(messages);

    // Simulate word-level streaming for natural typing effect
    const words = fullText.split(/(\s+)/); // Keep whitespace as separate tokens
    let accumulated = "";

    for (let i = 0; i < words.length; i++) {
      accumulated += words[i];
      onChunk(words[i]);

      // Small delay every few words for natural feel (non-blocking)
      if (i % 4 === 3 && i < words.length - 1) {
        await new Promise((r) => setTimeout(r, 15));
      }
    }

    onComplete(fullText);
    return fullText;
  } catch (err) {
    // Let the caller handle GroqError — re-throw
    throw err;
  }
}

/**
 * Non-streaming fallback for simple queries (used by floating bot etc.).
 */
export async function getChatResponse(messages: ChatMessage[]): Promise<string> {
  return callGroqAPI(messages);
}
