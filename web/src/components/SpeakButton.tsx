"use client";

import { Square, Volume2 } from "lucide-react";
import { useId, useState, useSyncExternalStore } from "react";
import { useLang } from "@/lib/LanguageContext";
import {
  getActiveSpeechId,
  speakVoice,
  stopSpeaking,
  subscribeSpeechState,
  type VoiceLang,
} from "@/lib/voiceEngine";

interface SpeakButtonProps {
  text?: string;
  textOr?: string;
  textHi?: string;
  textEn?: string;
  forcedLang?: VoiceLang;
  label?: string;
  compact?: boolean;
  hideLangPill?: boolean;
  className?: string;
}

function getServerSpeechSnapshot(): string | null {
  return null;
}

export function SpeakButton({
  text,
  textOr,
  textHi,
  textEn,
  forcedLang,
  label,
  compact = false,
  hideLangPill = false,
  className = "",
}: SpeakButtonProps) {
  const buttonId = useId();
  const { lang } = useLang();
  const [overrideAudioLang, setOverrideAudioLang] = useState<VoiceLang | null>(
    null
  );

  const activeId = useSyncExternalStore(
    subscribeSpeechState,
    getActiveSpeechId,
    getServerSpeechSnapshot
  );

  const effectiveAudioLang: VoiceLang =
    forcedLang ?? overrideAudioLang ?? (lang === "hi" ? "hi" : "or");

  const resolvedText = (() => {
    if (effectiveAudioLang === "hi") {
      return textHi ?? text ?? textOr ?? textEn ?? "";
    }
    if (effectiveAudioLang === "en") {
      return textEn ?? text ?? textHi ?? textOr ?? "";
    }
    return textOr ?? text ?? textHi ?? textEn ?? "";
  })();

  const defaultLabel =
    effectiveAudioLang === "hi"
      ? compact
        ? "सुनें"
        : "हिन्दी में सुनें"
      : compact
        ? "ଶୁଣନ୍ତୁ"
        : "ଓଡ଼ିଆରେ ଶୁଣନ୍ତୁ";

  const displayLabel = label ?? defaultLabel;
  const isSpeaking = activeId === buttonId;
  const showDualPill = !hideLangPill && Boolean(textOr && textHi);

  const handleToggle = () => {
    if (isSpeaking) {
      stopSpeaking();
      return;
    }

    speakVoice(resolvedText, effectiveAudioLang, { id: buttonId });
  };

  const handleSwitchAudioLang = (next: VoiceLang) => {
    setOverrideAudioLang(next);
    if (isSpeaking) {
      stopSpeaking();
      const nextText =
        next === "hi"
          ? textHi ?? text ?? textOr ?? ""
          : textOr ?? text ?? textHi ?? "";
      if (nextText.trim()) {
        speakVoice(nextText, next, { id: buttonId });
      }
    }
  };

  return (
    <div className={`inline-flex items-center gap-1 ${className}`}>
      {showDualPill && (
        <div
          role="group"
          aria-label="Audio language"
          className="inline-flex items-center rounded-full border border-[#dcd5c0] bg-white p-0.5 text-[10px] font-bold"
        >
          <button
            type="button"
            onClick={() => handleSwitchAudioLang("or")}
            aria-pressed={effectiveAudioLang === "or"}
            className={`rounded-full px-1.5 py-0.5 transition ${
              effectiveAudioLang === "or"
                ? "bg-[#011039] text-white"
                : "text-[#444b4d] hover:text-[#993300]"
            }`}
          >
            ଓଡ଼ିଆ
          </button>
          <button
            type="button"
            onClick={() => handleSwitchAudioLang("hi")}
            aria-pressed={effectiveAudioLang === "hi"}
            className={`rounded-full px-1.5 py-0.5 transition ${
              effectiveAudioLang === "hi"
                ? "bg-[#011039] text-white"
                : "text-[#444b4d] hover:text-[#993300]"
            }`}
          >
            हिं
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={handleToggle}
        disabled={!resolvedText.trim()}
        aria-label={
          isSpeaking
            ? `Stop speaking: ${displayLabel}`
            : `Listen in ${effectiveAudioLang === "hi" ? "Hindi" : "Odia"}: ${displayLabel}`
        }
        aria-pressed={isSpeaking}
        className={`group relative inline-flex items-center justify-center gap-1.5 rounded-full border font-bold transition active:scale-[0.97] disabled:opacity-60 ${
          compact
            ? "min-h-[36px] px-3 py-1 text-[11px]"
            : "min-h-[44px] px-4 py-2 text-xs"
        } ${
          isSpeaking
            ? "border-[#059669] bg-[#059669] text-white shadow-sm"
            : "border-[#dcd5c0] bg-[#FFFDEE] text-[#011039] hover:border-[#993300] hover:bg-amber-50/70"
        }`}
      >
        {isSpeaking ? (
          <>
            <span className="flex h-3.5 items-end gap-[2px]" aria-hidden="true">
              <span className="h-2 w-[2.5px] animate-bounce rounded-full bg-white [animation-delay:0ms]" />
              <span className="h-3.5 w-[2.5px] animate-bounce rounded-full bg-white [animation-delay:150ms]" />
              <span className="h-2.5 w-[2.5px] animate-bounce rounded-full bg-white [animation-delay:300ms]" />
            </span>
            <span>
              {effectiveAudioLang === "hi"
                ? compact
                  ? "रुकें"
                  : "रोकें"
                : compact
                  ? "ବନ୍ଦ"
                  : "ବନ୍ଦ କରନ୍ତୁ"}
            </span>
            <Square className="h-3 w-3 fill-current" aria-hidden="true" />
          </>
        ) : (
          <>
            <Volume2
              className={`${compact ? "h-3.5 w-3.5" : "h-4 w-4"} text-[#993300] transition-transform group-hover:scale-110`}
              aria-hidden="true"
            />
            <span>{displayLabel}</span>
          </>
        )}
      </button>
    </div>
  );
}
