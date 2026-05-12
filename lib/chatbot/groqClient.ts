/**
 * Groq LLM Client — Free ultra-fast inference
 * Model: llama-3.3-70b-versatile (best for Tamil)
 *
 * Uses non-streaming API since React Native fetch doesn't support
 * ReadableStream. Simulates typing effect on the client side.
 */

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";

export interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

/**
 * Get chat response from Groq API (non-streaming).
 * Simulates streaming by chunking the response text to onChunk.
 */
export async function streamChatResponse(
  messages: ChatMessage[],
  onChunk: (chunk: string) => void,
  onComplete: (fullText: string) => void
): Promise<string> {
  const apiKey = process.env.EXPO_PUBLIC_GROQ_API_KEY;
  if (!apiKey) {
    const err = "Groq API key not configured. Check .env file.";
    console.error("[groq]", err);
    onComplete(err);
    return err;
  }

  try {
    const response = await fetch(GROQ_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        messages,
        stream: false,
        max_tokens: 350,
        temperature: 0,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      if (response.status === 429) {
        const msg = "சற்று நேரம் கழித்து மீண்டும் கேளுங்கள் (Rate limited — please wait a moment)";
        onComplete(msg);
        return msg;
      }
      console.error("[groq] API error:", response.status, errText);
      const msg = "பிழை ஏற்பட்டது. மீண்டும் முயற்சிக்கவும். (API Error)";
      onComplete(msg);
      return msg;
    }

    const data = await response.json();
    const fullText = data.choices?.[0]?.message?.content ?? "";

    if (!fullText) {
      const msg = "பதில் இல்லை. மீண்டும் கேளுங்கள்.";
      onComplete(msg);
      return msg;
    }

    // Simulate streaming by chunking the full response
    // This creates a natural typing effect in the UI
    const chunkSize = fullText.length;

    for (let i = 0; i < fullText.length; i += chunkSize) {
      const chunk = fullText.substring(i, i + chunkSize);
      onChunk(chunk);
    }

    onComplete(fullText);
    return fullText;
  } catch (err) {
    console.error("[groq] Request failed:", err);
    const msg = "இணைப்பு இல்லை. இணைய இணைப்பை சரிபாருங்கள். (Network error)";
    onComplete(msg);
    return msg;
  }
}

/**
 * Non-streaming fallback for simple queries.
 */
export async function getChatResponse(messages: ChatMessage[]): Promise<string> {
  const apiKey = process.env.EXPO_PUBLIC_GROQ_API_KEY;
  if (!apiKey) return "Groq API key not configured";

  try {
    const response = await fetch(GROQ_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        messages,
        max_tokens: 350,
        temperature: 0,
      }),
    });

    if (!response.ok) return "பிழை ஏற்பட்டது.";
    const data = await response.json();
    return data.choices?.[0]?.message?.content ?? "";
  } catch {
    return "இணைப்பு இல்லை.";
  }
}
