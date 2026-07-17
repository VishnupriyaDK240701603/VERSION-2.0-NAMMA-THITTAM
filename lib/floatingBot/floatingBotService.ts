/**
 * Floating Bot Chat Service — Reuses Groq Client
 * Uses the exact same robust implementation as the main chat bot,
 * but with a form-filling specific system prompt.
 */

import { streamChatResponse, getErrorMessage, type ChatMessage, GroqError } from "../chatbot/groqClient";
import { buildFloatingBotPrompt } from "./floatingBotPrompt";
import { speakChunk, stopSpeaking, setVoiceLang } from "../chatbot/voiceOutput";
import type { PageContent } from "./pageScanner";
import type { Scheme, SchemeDocument } from "../../types/database";

export type { ChatMessage };

export async function sendFloatingBotMessage(
  userMessage: string,
  chatHistory: ChatMessage[],
  scheme: Scheme & { documents?: SchemeDocument[] },
  userProfile: Record<string, unknown>,
  pageContent: PageContent,
  language: "tamil" | "english",
  onChunk: (chunk: string) => void,
  onComplete: (fullText: string) => void
): Promise<string> {
  stopSpeaking();
  setVoiceLang(language);

  try {
    const systemPrompt = buildFloatingBotPrompt(scheme, userProfile, pageContent, language);

    const messages: ChatMessage[] = [
      { role: "system", content: systemPrompt },
      ...chatHistory.slice(-10), // Keep last 10 messages for context
      { role: "user", content: userMessage },
    ];

    let sentenceBuffer = "";
    const fullText = await streamChatResponse(
      messages,
      (chunk) => {
        onChunk(chunk);
        sentenceBuffer += chunk;
        if (/[.!?।\n]/.test(chunk) || sentenceBuffer.length > 60) {
          speakChunk(sentenceBuffer);
          sentenceBuffer = "";
        }
      },
      (full) => {
        if (sentenceBuffer.trim()) speakChunk(sentenceBuffer);
        sentenceBuffer = "";
        onComplete(full);
      }
    );

    return fullText;
  } catch (err) {
    const errorMsg = getErrorMessage(err, language);
    onChunk(errorMsg);
    speakChunk(errorMsg);
    onComplete(errorMsg);
    
    if (err instanceof GroqError) throw err;
    throw new Error(errorMsg);
  }
}
