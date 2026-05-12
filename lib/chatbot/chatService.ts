/**
 * Chat Service - database-grounded chat flow.
 * Orchestrates: retrieval -> deterministic database answer -> voice.
 */

import type { ChatMessage } from "./groqClient";
import { retrieveRelevantSchemes } from "./retrieval";
import { buildDatabaseAnswer } from "./dbAnswer";
import { speakChunk, stopSpeaking, setVoiceLang } from "./voiceOutput";
import type { UserProfile } from "../eligibility/engine";
import { appDb } from "../supabase/appDb";
import type { SchemeDocument } from "../../types/database";

export type { ChatMessage };

/**
 * Send a message and return a database-backed response.
 * Facts are generated only from app database fields.
 */
export async function sendMessage(
  userMessage: string,
  _chatHistory: ChatMessage[],
  userProfile: UserProfile,
  language: "tamil" | "english",
  onChunk: (chunk: string) => void,
  onComplete: (fullText: string) => void
): Promise<string> {
  stopSpeaking();
  setVoiceLang(language);

  const relevantSchemes = await retrieveRelevantSchemes(userMessage, userProfile);
  const schemeIds = relevantSchemes.map((scheme) => scheme.id);

  const { data: documents } =
    schemeIds.length > 0
      ? await appDb.from("scheme_documents").select("*").in("scheme_id", schemeIds)
      : { data: [] as SchemeDocument[] };

  const docsByScheme = new Map<string, SchemeDocument[]>();
  ((documents ?? []) as SchemeDocument[]).forEach((doc) => {
    docsByScheme.set(doc.scheme_id, [...(docsByScheme.get(doc.scheme_id) ?? []), doc]);
  });

  const schemesWithDocuments = relevantSchemes.map((scheme) => ({
    ...scheme,
    documents: docsByScheme.get(scheme.id) ?? [],
  }));

  const answer = buildDatabaseAnswer(userMessage, schemesWithDocuments, userProfile, language);

  onChunk(answer);
  speakChunk(answer);
  onComplete(answer);
  return answer;
}
