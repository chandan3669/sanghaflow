"use client";

import { Capacitor } from "@capacitor/core";
import type { Lang } from "./i18n";

async function getNativeTTS() {
  const mod = await import("@capacitor-community/text-to-speech");
  return mod.TextToSpeech;
}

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
// Hybrid Native Android (Capacitor TTS) + Web Speech API TTS Engine
// ---------------------------------------------------------------------------

type SpeechListener = (activeId: string | null) => void;

const speechListeners = new Set<SpeechListener>();
let activeSpeechId: string | null = null;
const activeUtterances = new Set<SpeechSynthesisUtterance>();
let speechGeneration = 0;
let cachedNativeOdiaSupported: boolean | null = null;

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
  if (typeof window !== "undefined" && Capacitor.isNativePlatform()) {
    return true;
  }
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

function splitIntoSpeechChunks(text: string, maxLen = 180): string[] {
  const parts = text
    .split(/(?<=[।.?!])\s+/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length === 0) return [text];

  const chunks: string[] = [];
  let current = "";
  for (const part of parts) {
    if ((current + " " + part).trim().length <= maxLen) {
      current = (current + " " + part).trim();
    } else {
      if (current) chunks.push(current);
      current = part;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

export function stopVoice(): void {
  speechGeneration += 1;
  if (typeof window !== "undefined") {
    if (Capacitor.isNativePlatform()) {
      void getNativeTTS()
        .then((tts) => tts.stop())
        .catch(() => undefined);
    }
    if ("speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore cancel errors on some Android WebViews
      }
    }
  }
  activeUtterances.clear();
  if (activeSpeechId !== null) {
    activeSpeechId = null;
    notifySpeechListeners();
  }
}

export function stopSpeaking(): void {
  stopVoice();
}

export interface SpeakVoiceOptions {
  id?: string;
  rate?: number;
  pitch?: number;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: () => void;
}

async function resolveNativeTtsLang(targetLang: Lang): Promise<string> {
  if (targetLang === "hi") return "hi-IN";
  if (targetLang === "en") return "en-IN";

  if (cachedNativeOdiaSupported === null) {
    try {
      const tts = await getNativeTTS();
      const { languages } = await tts.getSupportedLanguages();
      cachedNativeOdiaSupported = languages.some((code) =>
        code.toLowerCase().startsWith("or")
      );
    } catch {
      cachedNativeOdiaSupported = false;
    }
  }
  return cachedNativeOdiaSupported ? "or-IN" : "hi-IN";
}

async function speakNativeAndroid(
  cleanText: string,
  lang: Lang,
  speechId: string,
  gen: number,
  options: SpeakVoiceOptions
): Promise<void> {
  try {
    const tts = await getNativeTTS();
    await tts.stop().catch(() => undefined);
    if (gen !== speechGeneration) return;

    const nativeLang = await resolveNativeTtsLang(lang);
    if (gen !== speechGeneration) return;

    activeSpeechId = speechId;
    notifySpeechListeners();
    options.onStart?.();

    await tts.speak({
      text: cleanText,
      lang: nativeLang,
      rate: options.rate ?? 0.95,
      pitch: options.pitch ?? 1.0,
      volume: 1.0,
      category: "ambient",
    });

    if (gen === speechGeneration) {
      activeSpeechId = null;
      notifySpeechListeners();
      options.onEnd?.();
    }
  } catch {
    if (gen === speechGeneration) {
      activeSpeechId = null;
      notifySpeechListeners();
      options.onError?.();
    }
  }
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
  stopVoice();
  const gen = speechGeneration;

  if (typeof window !== "undefined" && Capacitor.isNativePlatform()) {
    void speakNativeAndroid(cleanText, lang, speechId, gen, options);
    return;
  }

  const defaultRate = lang === "hi" ? 0.94 : lang === "en" ? 0.95 : 0.92;
  const defaultPitch = lang === "hi" ? 1.02 : lang === "en" ? 1.0 : 1.05;
  const chunks = splitIntoSpeechChunks(cleanText);

  const startWithVoices = (voices: SpeechSynthesisVoice[]) => {
    if (gen !== speechGeneration) return;
    const { voice, langCode } = selectVoiceForLang(voices, lang);

    activeSpeechId = speechId;
    notifySpeechListeners();
    options.onStart?.();

    const speakChunkAt = (idx: number) => {
      if (gen !== speechGeneration) return;
      if (idx >= chunks.length) {
        activeUtterances.clear();
        activeSpeechId = null;
        notifySpeechListeners();
        options.onEnd?.();
        return;
      }

      try {
        const utterance = new SpeechSynthesisUtterance(chunks[idx]);
        if (voice) utterance.voice = voice;
        utterance.lang = langCode;
        utterance.rate = options.rate ?? defaultRate;
        utterance.pitch = options.pitch ?? defaultPitch;

        activeUtterances.add(utterance);

        utterance.onend = () => {
          activeUtterances.delete(utterance);
          if (gen !== speechGeneration) return;
          speakChunkAt(idx + 1);
        };

        utterance.onerror = () => {
          activeUtterances.delete(utterance);
          if (gen !== speechGeneration) return;
          activeUtterances.clear();
          activeSpeechId = null;
          notifySpeechListeners();
          options.onError?.();
        };

        window.speechSynthesis.speak(utterance);
      } catch {
        activeUtterances.clear();
        activeSpeechId = null;
        notifySpeechListeners();
        options.onError?.();
      }
    };

    speakChunkAt(0);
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
