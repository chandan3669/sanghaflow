"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { UI_TEXT, type Lang } from "./i18n";

const LANG_STORAGE_KEY = "sanghaflow_lang";
const LANG_SYNC_EVENT = "sanghaflow-lang-sync";

function subscribeLang(callback: () => void) {
  if (typeof window === "undefined") return () => undefined;
  window.addEventListener("storage", callback);
  window.addEventListener(LANG_SYNC_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(LANG_SYNC_EVENT, callback);
  };
}

function getLangSnapshot(): Lang {
  if (typeof window === "undefined") return "en";
  try {
    const val = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (val === "or" || val === "hi" || val === "en") return val;
    return "en";
  } catch {
    return "en";
  }
}

function getServerLangSnapshot(): Lang {
  return "en";
}

export interface LanguageContextValue {
  lang: Lang;
  setLang: (next: Lang) => void;
  toggleLang: () => void;
  t: (typeof UI_TEXT)[Lang];
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const lang = useSyncExternalStore(
    subscribeLang,
    getLangSnapshot,
    getServerLangSnapshot
  );

  const setLang = useCallback((next: Lang) => {
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(LANG_STORAGE_KEY, next);
        window.dispatchEvent(new CustomEvent(LANG_SYNC_EVENT));
      } catch {
        // ignore storage quota errors
      }
    }
  }, []);

  const toggleLang = useCallback(() => {
    const cur = getLangSnapshot();
    const next: Lang = cur === "en" ? "or" : cur === "or" ? "hi" : "en";
    setLang(next);
  }, [setLang]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      setLang,
      toggleLang,
      t: UI_TEXT[lang],
    }),
    [lang, setLang, toggleLang]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLang(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLang must be used inside <LanguageProvider>");
  }
  return ctx;
}
