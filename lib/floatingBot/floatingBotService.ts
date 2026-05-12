/**
 * Floating Bot Chat Service — Reuses Groq from Phase 10
 * with form-filling specific system prompt.
 */

import { streamChatResponse, type ChatMessage } from "../chatbot/groqClient";
import { buildFloatingBotPrompt } from "./floatingBotPrompt";
import { speakChunk, stopSpeaking, setVoiceLang } from "../chatbot/voiceOutput";
import type { PageContent } from "./pageScanner";
import type { Scheme } from "../../types/database";

export type { ChatMessage };

export async function sendFloatingBotMessage(
  userMessage: string,
  chatHistory: ChatMessage[],
  scheme: Scheme,
  userProfile: Record<string, unknown>,
  pageContent: PageContent,
  language: "tamil" | "english",
  onChunk: (chunk: string) => void,
  onComplete: (fullText: string) => void
): Promise<string> {
  stopSpeaking();
  setVoiceLang(language);

  const systemPrompt = buildFloatingBotPrompt(scheme, userProfile, pageContent, language);

  const messages: ChatMessage[] = [
    { role: "system", content: systemPrompt },
    ...chatHistory.slice(-8),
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
}
