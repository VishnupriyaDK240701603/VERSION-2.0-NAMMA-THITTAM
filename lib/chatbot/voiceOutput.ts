/**
 * Voice Output — Streaming TTS using expo-speech
 * Queues chunks for near-zero latency voice playback.
 */

import * as Speech from "expo-speech";

let speechQueue: string[] = [];
let isSpeaking = false;
let currentLang: "ta-IN" | "en-IN" = "ta-IN";
let muted = false;

/** Set the voice language */
export function setVoiceLang(lang: "tamil" | "english"): void {
  currentLang = lang === "tamil" ? "ta-IN" : "en-IN";
}

/** Mute/unmute voice output */
export function setVoiceMuted(m: boolean): void {
  muted = m;
  if (m) stopSpeaking();
}

export function isVoiceMuted(): boolean {
  return muted;
}

/** Queue a streaming chunk for speech */
export function speakChunk(chunk: string): void {
  if (muted) return;
  // Accumulate until we have a sentence-ending punctuation or enough text
  speechQueue.push(chunk);
  if (!isSpeaking) processQueue();
}

function processQueue(): void {
  if (speechQueue.length === 0) {
    isSpeaking = false;
    return;
  }

  // Join accumulated chunks and look for sentence boundaries
  const combined = speechQueue.join("");
  speechQueue = [];

  if (!combined.trim()) {
    isSpeaking = false;
    return;
  }

  isSpeaking = true;
  Speech.speak(combined, {
    language: currentLang,
    rate: 0.9,
    pitch: 1.0,
    onDone: () => processQueue(),
    onError: () => {
      isSpeaking = false;
      processQueue();
    },
  });
}

/** Speak a complete text string */
export function speakFull(text: string): void {
  if (muted) return;
  stopSpeaking();
  Speech.speak(text, {
    language: currentLang,
    rate: 0.9,
    pitch: 1.0,
  });
}

/** Stop all speech immediately */
export function stopSpeaking(): void {
  Speech.stop();
  speechQueue = [];
  isSpeaking = false;
}
