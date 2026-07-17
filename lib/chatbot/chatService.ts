/**
 * Chat Service - DB-grounded hybrid chat flow.
 *
 * The chatbot prefers deterministic database answers for production accuracy.
 * The LLM path is optional and must be explicitly enabled with
 * EXPO_PUBLIC_CHATBOT_USE_LLM=true.
 */

import { buildDatabaseAnswer } from "./dbAnswer";
import { streamChatResponse, getErrorMessage, type ChatMessage, GroqError } from "./groqClient";
import { retrieveRelevantSchemes } from "./retrieval";
import { buildSystemPrompt } from "./systemPrompt";
import { speakChunk, stopSpeaking, setVoiceLang } from "./voiceOutput";
import type { UserProfile } from "../eligibility/engine";
import { appDb } from "../supabase/appDb";
import type { SchemeDocument } from "../../types/database";

export type { ChatMessage };

const MAX_HISTORY_MESSAGES = 12;
const USE_LLM_RESPONSES = process.env.EXPO_PUBLIC_CHATBOT_USE_LLM === "true";

async function fetchDocumentsByScheme(schemeIds: string[]): Promise<Map<string, SchemeDocument[]>> {
  if (schemeIds.length === 0) return new Map();

  const { data, error } = await appDb
    .from("scheme_documents")
    .select("*")
    .in("scheme_id", schemeIds);

  if (error) {
    console.warn("[chatbot] Failed to fetch scheme documents:", error.message);
    return new Map();
  }

  const docsByScheme = new Map<string, SchemeDocument[]>();
  ((data ?? []) as SchemeDocument[]).forEach((doc) => {
    docsByScheme.set(doc.scheme_id, [...(docsByScheme.get(doc.scheme_id) ?? []), doc]);
  });

  return docsByScheme;
}

function emitFallbackAnswer(
  text: string,
  onChunk: (chunk: string) => void,
  onComplete: (fullText: string) => void
): string {
  onChunk(text);
  speakChunk(text);
  onComplete(text);
  return text;
}

/**
 * Send a message and return a hybrid LLM + database response.
 */
export async function sendMessage(
  userMessage: string,
  chatHistory: ChatMessage[],
  userProfile: UserProfile,
  language: "tamil" | "english",
  onChunk: (chunk: string) => void,
  onComplete: (fullText: string) => void
): Promise<string> {
  stopSpeaking();
  setVoiceLang(language);

  try {
    // Build search context using sliding window of recent user queries
    // This helps maintain context for follow-up questions (e.g., "housing" -> "for women")
    const recentUserMsgs = chatHistory
      .filter((message) => message.role === "user")
      .slice(-2)
      .map((m) => m.content);
    const searchContext = [...recentUserMsgs, userMessage].join(" ");
    const relevantSchemes = await retrieveRelevantSchemes(searchContext, userProfile);
    const docsByScheme = await fetchDocumentsByScheme(relevantSchemes.map((scheme) => scheme.id));

    const schemesWithDocuments = relevantSchemes.map((scheme) => ({
      ...scheme,
      documents: docsByScheme.get(scheme.id) ?? [],
    }));

    const databaseAnswer = buildDatabaseAnswer(
      userMessage,
      schemesWithDocuments,
      userProfile,
      language
    );

    const messages: ChatMessage[] = [
      { role: "system", content: buildSystemPrompt(userProfile, schemesWithDocuments, language) },
      ...chatHistory.slice(-MAX_HISTORY_MESSAGES),
      { role: "user", content: userMessage },
    ];

    if (!USE_LLM_RESPONSES) {
      return emitFallbackAnswer(databaseAnswer, onChunk, onComplete);
    }

    let sentenceBuffer = "";
    try {
      return await streamChatResponse(
        messages,
        (chunk) => {
          onChunk(chunk);
          sentenceBuffer += chunk;

          if (/[.!?\n]/.test(chunk) || sentenceBuffer.length > 60) {
            speakChunk(sentenceBuffer);
            sentenceBuffer = "";
          }
        },
        (fullText) => {
          if (sentenceBuffer.trim()) speakChunk(sentenceBuffer);
          sentenceBuffer = "";
          onComplete(fullText);
        }
      );
    } catch (err) {
      if (err instanceof GroqError && (err.type === "config" || err.type === "forbidden")) {
        throw err;
      }

      console.warn("[chatbot] LLM unavailable, serving database answer:", err);
      const fallbackText = databaseAnswer.trim() || getErrorMessage(err, language);
      return emitFallbackAnswer(fallbackText, onChunk, onComplete);
    }
  } catch (err) {
    const errorMsg = getErrorMessage(err, language);
    emitFallbackAnswer(errorMsg, onChunk, onComplete);

    if (err instanceof GroqError) {
      throw err;
    }
    throw new Error(errorMsg);
  }
}
