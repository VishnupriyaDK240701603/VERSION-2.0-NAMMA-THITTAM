/**
 * Chatbot module barrel export
 */
export { streamChatResponse, getChatResponse } from "./groqClient";
export type { ChatMessage } from "./groqClient";
export { generateEmbedding } from "./embeddings";
export { retrieveRelevantSchemes } from "./retrieval";
export { buildSystemPrompt } from "./systemPrompt";
export { speakChunk, speakFull, stopSpeaking, setVoiceLang, setVoiceMuted, isVoiceMuted } from "./voiceOutput";
export { sendMessage } from "./chatService";
