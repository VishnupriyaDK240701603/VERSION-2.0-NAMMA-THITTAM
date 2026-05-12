/**
 * useVoice Hook
 *
 * Provides voice read-out capability using expo-speech.
 * Reads text in Tamil or English based on current language.
 * Auto-reads screen titles on mount and field labels on focus.
 */

import { useCallback, useEffect, useRef } from "react";
import * as Speech from "expo-speech";
import { useLanguage } from "./useLanguage";

interface UseVoiceOptions {
  /** Text to read when the screen loads */
  screenTitle?: { en: string; ta: string };
  /** Whether auto-read is enabled */
  autoRead?: boolean;
}

export function useVoice(options?: UseVoiceOptions) {
  const { lang } = useLanguage();
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
      Speech.stop();
    };
  }, []);

  // Auto-read screen title on mount / language change
  useEffect(() => {
    if (options?.autoRead !== false && options?.screenTitle) {
      const text = options.screenTitle[lang];
      // Small delay to avoid speaking while navigation animation plays
      const timer = setTimeout(() => {
        if (isMounted.current) {
          speak(text);
        }
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [options?.screenTitle, lang]);

  /** Speak text in the current language */
  const speak = useCallback(
    (text: string) => {
      Speech.stop();
      Speech.speak(text, {
        language: lang === "ta" ? "ta-IN" : "en-IN",
        rate: 0.9,
        pitch: 1.0,
      });
    },
    [lang]
  );

  /** Read a bilingual string in the current language */
  const readBiStr = useCallback(
    (biStr: { en: string; ta: string }) => {
      speak(biStr[lang]);
    },
    [lang, speak]
  );

  /** Read a field label — call this onFocus of any input */
  const readLabel = useCallback(
    (biStr: { en: string; ta: string }) => {
      readBiStr(biStr);
    },
    [readBiStr]
  );

  /** Read an error message */
  const readError = useCallback(
    (biStr: { en: string; ta: string }) => {
      readBiStr(biStr);
    },
    [readBiStr]
  );

  /** Stop any current speech */
  const stop = useCallback(() => {
    Speech.stop();
  }, []);

  return { speak, readBiStr, readLabel, readError, stop };
}

export default useVoice;
