/**
 * useLanguage Hook
 *
 * Manages the app-wide language toggle between Tamil and English.
 * Default language is Tamil.
 */

import { createContext, useContext, useState, useCallback, ReactNode } from "react";
import type { Language } from "../constants/Strings";

interface LanguageContextType {
  lang: Language;
  toggleLanguage: () => void;
  setLanguage: (lang: Language) => void;
  t: (biStr: { en: string; ta: string }, replacements?: Record<string, string>) => string;
}

const LanguageContext = createContext<LanguageContextType | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Language>("ta");

  const toggleLanguage = useCallback(() => {
    setLang((prev) => (prev === "ta" ? "en" : "ta"));
  }, []);

  const setLanguage = useCallback((newLang: Language) => {
    setLang(newLang);
  }, []);

  /** Translate a bilingual string, optionally replacing {key} placeholders */
  const t = useCallback(
    (biStr: { en: string; ta: string }, replacements?: Record<string, string>) => {
      let text = biStr[lang];
      if (replacements) {
        for (const [key, value] of Object.entries(replacements)) {
          text = text.replace(new RegExp(`\\{${key}\\}`, "g"), value);
        }
      }
      return text;
    },
    [lang]
  );

  return (
    <LanguageContext.Provider value={{ lang, toggleLanguage, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextType {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return ctx;
}

export default useLanguage;
