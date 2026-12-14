"use client";

import type { Lang } from "./i18n";

export type VoiceLang = Lang;

export interface VoiceContextSnapshot {
  shgName: string;
  district: string;
  selectedProductName?: string;
  selectedProductNameHi?: string;
  targetQtyKg?: number;
  marginStatus?: string;
  totalCostInr?: number;
  revenueInr?: number;
  netProfitInr?: number;
  netMarginPct?: number;
  wholesaleUpliftInr?: number;
  activePoolsSummary?: string[];
  activePoolsSummaryHi?: string[];
  mandiAdvice?: string;
  mandiAdviceHi?: string;
  matchedSchemes?: string[];
  matchedSchemesHi?: string[];
  upcomingMelas?: string[];
  upcomingMelasHi?: string[];
  transportSummary?: string;
  transportSummaryHi?: string;
}

let voiceContext: VoiceContextSnapshot = {
  shgName: "Maa Tarini SHG",
  district: "Khordha",
};

export function publishVoiceContext(partial: Partial<VoiceContextSnapshot>): void {
  voiceContext = { ...voiceContext, ...partial };
}

export function getVoiceContext(): VoiceContextSnapshot {
  return voiceContext;
}

// ---------------------------------------------------------------------------
// Web Speech API TTS Engine (Odia or-IN, Hindi hi-IN, English en-IN)
// ---------------------------------------------------------------------------

type SpeechListener = (activeId: string | null) => void;

const speechListeners = new Set<SpeechListener>();
let activeSpeechId: string | null = null;
let activeUtterance: SpeechSynthesisUtterance | null = null;

function notifySpeechListeners() {
  for (const listener of speechListeners) {
    listener(activeSpeechId);
  }
}

export function subscribeSpeechState(listener: SpeechListener): () => void {
  speechListeners.add(listener);
  return () => {
    speechListeners.delete(listener);
  };
}

export function getActiveSpeechId(): string | null {
  return activeSpeechId;
}

export function isSpeechSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    typeof SpeechSynthesisUtterance !== "undefined"
  );
}

function selectVoiceForLang(
  voices: SpeechSynthesisVoice[],
  targetLang: Lang
): { voice: SpeechSynthesisVoice | null; langCode: string } {
  const defaultCode =
    targetLang === "hi" ? "hi-IN" : targetLang === "en" ? "en-IN" : "or-IN";

  if (!voices || voices.length === 0) {
    return { voice: null, langCode: defaultCode };
  }

  const byLang = (prefix: string) =>
    voices.find((v) => v.lang.toLowerCase().startsWith(prefix.toLowerCase()));

  if (targetLang === "hi") {
    const preferredHindi =
      voices.find(
        (v) =>
          v.lang.toLowerCase().startsWith("hi") &&
          /google|swara|heera|kalpana|madhur|microsoft/i.test(v.name)
      ) ||
      byLang("hi-IN") ||
      byLang("hi") ||
      voices.find((v) => /hindi|हिन्दी/i.test(v.name));
    if (preferredHindi) {
      return {
        voice: preferredHindi,
        langCode: preferredHindi.lang || "hi-IN",
      };
    }
    const enInFallback = byLang("en-IN") || byLang("en");
    return {
      voice: enInFallback ?? voices[0],
      langCode: enInFallback?.lang || "hi-IN",
    };
  }

  if (targetLang === "en") {
    const enVoice =
      byLang("en-IN") ||
      voices.find((v) => /india/i.test(v.name)) ||
      byLang("en");
    return {
      voice: enVoice ?? voices[0],
      langCode: enVoice?.lang || "en-IN",
    };
  }

  // targetLang === "or": prioritize Odia (or-IN), fallback to hi-IN -> en-IN
  const odiaVoice =
    byLang("or-IN") ||
    byLang("or") ||
    voices.find((v) => /odia|oriya/i.test(v.name));
  if (odiaVoice) return { voice: odiaVoice, langCode: odiaVoice.lang || "or-IN" };

  const hindiVoice =
    byLang("hi-IN") ||
    byLang("hi") ||
    voices.find((v) => /hindi/i.test(v.name));
  if (hindiVoice) return { voice: hindiVoice, langCode: hindiVoice.lang || "hi-IN" };

  const indianEnglishVoice =
    byLang("en-IN") ||
    voices.find((v) => /india/i.test(v.name)) ||
    byLang("en");
  if (indianEnglishVoice) {
    return {
      voice: indianEnglishVoice,
      langCode: indianEnglishVoice.lang || "en-IN",
    };
  }

  return { voice: voices[0], langCode: voices[0].lang || "or-IN" };
}

export function stopSpeaking(): void {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore cancel errors on some Android WebViews
    }
  }
  activeUtterance = null;
  if (activeSpeechId !== null) {
    activeSpeechId = null;
    notifySpeechListeners();
  }
}

export interface SpeakVoiceOptions {
  id?: string;
  rate?: number;
  pitch?: number;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: () => void;
}

export function speakVoice(
  text: string,
  lang: Lang = "or",
  options: SpeakVoiceOptions = {}
): void {
  const cleanText = text.replace(/[*#_`]/g, "").trim();
  if (!cleanText || !isSpeechSupported()) {
    options.onEnd?.();
    return;
  }

  const speechId = options.id ?? `speech-${Date.now()}`;
  stopSpeaking();

  const defaultRate = lang === "hi" ? 0.94 : lang === "en" ? 0.95 : 0.92;
  const defaultPitch = lang === "hi" ? 1.02 : lang === "en" ? 1.0 : 1.05;

  const startWithVoices = (voices: SpeechSynthesisVoice[]) => {
    try {
      const { voice, langCode } = selectVoiceForLang(voices, lang);
      const utterance = new SpeechSynthesisUtterance(cleanText);
      if (voice) utterance.voice = voice;
      utterance.lang = langCode;
      utterance.rate = options.rate ?? defaultRate;
      utterance.pitch = options.pitch ?? defaultPitch;

      activeUtterance = utterance;
      activeSpeechId = speechId;
      notifySpeechListeners();
      options.onStart?.();

      utterance.onend = () => {
        if (activeUtterance === utterance) {
          activeUtterance = null;
          activeSpeechId = null;
          notifySpeechListeners();
        }
        options.onEnd?.();
      };

      utterance.onerror = () => {
        if (activeUtterance === utterance) {
          activeUtterance = null;
          activeSpeechId = null;
          notifySpeechListeners();
        }
        options.onError?.();
      };

      window.speechSynthesis.speak(utterance);
    } catch {
      activeUtterance = null;
      activeSpeechId = null;
      notifySpeechListeners();
      options.onError?.();
    }
  };

  const initialVoices = window.speechSynthesis.getVoices();
  if (initialVoices.length > 0) {
    startWithVoices(initialVoices);
    return;
  }

  let started = false;
  const finish = () => {
    if (started) return;
    started = true;
    window.speechSynthesis.removeEventListener("voiceschanged", onVoices);
    startWithVoices(window.speechSynthesis.getVoices());
  };
  const onVoices = () => finish();
  window.speechSynthesis.addEventListener("voiceschanged", onVoices);
  setTimeout(finish, 250);
}

export function speakOdia(
  text: string,
  options: SpeakVoiceOptions = {}
): void {
  speakVoice(text, "or", options);
}
