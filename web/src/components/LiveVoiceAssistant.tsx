"use client";

import { Capacitor } from "@capacitor/core";
import { Mic, MicOff, Send, Sparkles, Volume2, X } from "lucide-react";

async function getNativeSpeechRecognition() {
  const mod = await import("@capacitor-community/speech-recognition");
  return mod.SpeechRecognition;
}
import { useCallback, useEffect, useRef, useState } from "react";
import { SpeakButton } from "@/components/SpeakButton";
import { useAuth } from "@/lib/auth";
import { useEcosystemStore } from "@/lib/ecosystemStore";
import type { Lang } from "@/lib/i18n";
import { useLang } from "@/lib/LanguageContext";
import {
  getLiveSystemSnapshot,
  type LiveSystemSnapshot,
} from "@/lib/liveSystemContext";
import {
  askLocalVoiceBrain,
  detectVoiceNavigationTab,
} from "@/lib/localVoiceBrain";
import { speakVoice, stopSpeaking } from "@/lib/voiceEngine";

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

function detectScriptLang(text: string): Lang | null {
  if (/[\u0900-\u097F]/.test(text)) return "hi";
  if (/[\u0B00-\u0B7F]/.test(text)) return "or";
  return null;
}

interface AssistantMessage {
  id: string;
  role: "user" | "model";
  text: string;
  voiceLang: Lang;
}

const GREETING_BY_LANG: Record<Lang, string> = {
  or: "ନମସ୍କାର ଦିଦି! ମୁଁ ଆପଣଙ୍କ ସଂଘଫ୍ଲୋ ଲୋକାଲ୍ AI ସହାୟକ। ଆଜିର ଲାଭ, କଞ୍ଚାମାଲ (BOM), ବଲ୍କ ପୁଲ୍, ମଣ୍ଡି ଦର, ସରକାରୀ ଯୋଜନା କିମ୍ବା ଗାଡ଼ି ଟ୍ରାକିଂ ବିଷୟରେ ପଚାରନ୍ତୁ।",
  hi: "नमस्ते दीदी! मैं आपकी संघफ़्लो लोकल AI सहायक हूँ। आप आज के मुनाफ़े, किसी भी उत्पाद का हिसाब, कच्चे माल, बल्क पूल, मंडी भाव, सरकारी योजनाओं या गाड़ी ट्रैकिंग के बारे में पूछ सकती हैं।",
  en: "Hello! I am your offline-first SanghaFlow AI co-pilot. Ask me about Margin Guard profit, product what-if costs, BOM materials, bulk pools, Mandi AI forecasts, Govt schemes, live transport, or melas.",
};

const QUICK_PROMPTS: Record<Lang, string[]> = {
  or: [
    "ମୋର ଆଜିର ଲାଭ କେତେ?",
    "ବଲ୍କ ପୁଲ୍ ରେ କେତେ ସଞ୍ଚୟ?",
    "ଗାଡ଼ି ଓ ପରିବହନ ସ୍ଥିତି?",
    "ମୋ ପାଇଁ କେଉଁ ସରକାରୀ ଯୋଜନା?",
  ],
  hi: [
    "आज मेरा मुनाफ़ा कितना है?",
    "रागी लड्डू में कितना मुनाफा होगा?",
    "बल्क पूल में कितनी बचत है?",
    "गाड़ी और ट्रांसपोर्ट की स्थिति?",
  ],
  en: [
    "What is my profit today?",
    "Ragi laddu profit",
    "Show bulk pool savings",
    "Check live transport vehicles",
  ],
};

function getSttCode(lang: Lang): string {
  if (lang === "hi") return "hi-IN";
  if (lang === "en") return "en-IN";
  return "or-IN";
}

export function LiveVoiceAssistant() {
  const { lang: appLang } = useLang();
  const { role, displayName, profile } = useAuth();
  const { state: ecoState } = useEcosystemStore();

  const [isOpen, setIsOpen] = useState(false);
  const [voiceLangOverride, setVoiceLangOverride] = useState<Lang | null>(null);
  const voiceLang: Lang = voiceLangOverride ?? appLang;

  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: "greeting-1",
      role: "model",
      text: GREETING_BY_LANG[appLang],
      voiceLang: appLang,
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [interimText, setInterimText] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [isSpeakingReply, setIsSpeakingReply] = useState(false);
  const [continuousMode, setContinuousMode] = useState(true);
  const [micStatusNote, setMicStatusNote] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const isOpenRef = useRef(isOpen);
  const continuousRef = useRef(continuousMode);
  const voiceLangRef = useRef<Lang>(voiceLang);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const ecoLiveRef = useRef<{
    role: string;
    displayName: string;
    district: string;
    vehicles: LiveSystemSnapshot["vehicles"];
    transportRequests: LiveSystemSnapshot["transportRequests"];
    vendorOrders: LiveSystemSnapshot["vendorOrders"];
    melas: LiveSystemSnapshot["melas"];
  } | null>(null);

  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);

  useEffect(() => {
    continuousRef.current = continuousMode;
  }, [continuousMode]);

  useEffect(() => {
    voiceLangRef.current = voiceLang;
  }, [voiceLang]);

  useEffect(() => {
    const shgName = profile.shg_name || displayName || "Maa Tarini SHG";
    ecoLiveRef.current = {
      role,
      displayName: displayName || shgName,
      district: profile.district || "Khordha",
      vehicles: ecoState.vehicles.map((v) => ({
        id: v.id,
        vehicleType: v.vehicle_type,
        vehicleNumber: v.vehicle_number,
        baseDistrict: v.base_district,
        ratePerTrip: v.rate_per_trip,
        status: v.status,
        currentLocation: v.current_location,
        eta: v.eta,
        routeProgress: v.route_progress,
      })),
      transportRequests: ecoState.transportRequests.map((tr) => ({
        id: tr.id,
        requesterName: tr.requester_name,
        pickupLocation: tr.pickup_location,
        dropLocation: tr.drop_location,
        cargoDetails: tr.cargo_details,
        weightKg: tr.weight_kg,
        status: tr.status,
        assignedVehicleId: tr.assigned_vehicle_id ?? undefined,
        checkpoints: tr.checkpoints,
      })),
      vendorOrders: ecoState.vendorOrders.map((o) => ({
        id: o.id,
        vendorShop: o.vendor_shop,
        productName: o.product_name,
        requestedQty: o.requested_qty,
        totalAmount: o.vendor_total,
        status: o.status,
        assignedShg: o.assigned_shg,
        assignedVehicleId: o.assigned_vehicle_id ?? undefined,
      })),
      melas: ecoState.melas
        .filter((m) => m.active)
        .map((m) => ({
          id: m.id,
          titleEn: m.title_en,
          titleOr: m.title_or,
          location: m.location,
          dateRange: m.date_range,
          stallFee: m.stall_fee,
          registeredShgsCount: m.registered_shgs.length,
          hasApplied: m.registered_shgs.includes(shgName),
        })),
    };
  }, [
    role,
    displayName,
    profile.shg_name,
    profile.district,
    ecoState.vehicles,
    ecoState.transportRequests,
    ecoState.vendorOrders,
    ecoState.melas,
  ]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isThinking]);

  const stopListening = useCallback(() => {
    if (typeof window !== "undefined" && Capacitor.isNativePlatform()) {
      void getNativeSpeechRecognition()
        .then((sr) => sr.stop())
        .catch(() => undefined);
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        // Ignore abort errors
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
    setInterimText("");
  }, []);

  const startListeningRef = useRef<() => void>(() => {});

  const handleUserQuery = useCallback(async (rawText: string) => {
    const query = rawText.trim();
    if (!query) return;

    const detected = detectScriptLang(query);
    let activeLang = voiceLangRef.current;
    if (detected && detected !== activeLang) {
      activeLang = detected;
      voiceLangRef.current = detected;
      setVoiceLangOverride(detected);
    }

    stopSpeaking();
    setMicStatusNote(null);

    const navTab = detectVoiceNavigationTab(query);
    if (navTab && typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("sanghaflow:navigate-tab", { detail: { tab: navTab } })
      );
    }

    const baseSnapshot = getLiveSystemSnapshot();
    const liveEco = ecoLiveRef.current;
    const freshSnapshot: LiveSystemSnapshot = liveEco
      ? {
          ...baseSnapshot,
          role: liveEco.role,
          userName: liveEco.displayName,
          district: liveEco.district,
          vehicles:
            liveEco.vehicles.length > 0 ? liveEco.vehicles : baseSnapshot.vehicles,
          transportRequests:
            liveEco.transportRequests.length > 0
              ? liveEco.transportRequests
              : baseSnapshot.transportRequests,
          vendorOrders:
            liveEco.vendorOrders.length > 0
              ? liveEco.vendorOrders
              : baseSnapshot.vendorOrders,
          melas: liveEco.melas.length > 0 ? liveEco.melas : baseSnapshot.melas,
        }
      : baseSnapshot;

    const userMsg: AssistantMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: query,
      voiceLang: activeLang,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setIsThinking(true);

    const { reply } = await askLocalVoiceBrain(query, activeLang, freshSnapshot);
    setIsThinking(false);

    const botMsg: AssistantMessage = {
      id: `m-${Date.now()}`,
      role: "model",
      text: reply,
      voiceLang: activeLang,
    };
    setMessages((prev) => [...prev, botMsg]);

    speakVoice(reply, activeLang, {
      id: `mausi-live-${botMsg.id}`,
      onStart: () => setIsSpeakingReply(true),
      onEnd: () => {
        setIsSpeakingReply(false);
        if (isOpenRef.current && continuousRef.current) {
          setTimeout(() => {
            if (isOpenRef.current && continuousRef.current) {
              startListeningRef.current();
            }
          }, 350);
        }
      },
      onError: () => setIsSpeakingReply(false),
    });
  }, []);

  const startNativeListening = useCallback(
    async (activeLang: Lang) => {
      stopSpeaking();
      stopListening();
      setMicStatusNote(null);

      try {
        const nativeSr = await getNativeSpeechRecognition();
        const perm = await nativeSr.checkPermissions();
        if (perm.speechRecognition !== "granted") {
          const req = await nativeSr.requestPermissions();
          if (req.speechRecognition !== "granted") {
            setMicStatusNote(
              activeLang === "hi"
                ? "माइक की अनुमति बंद है — नीचे टाइप करें या कोई सवाल चुनें।"
                : activeLang === "en"
                  ? "Mic permission denied — type below or tap a quick question."
                  : "ମାଇକ୍ ଅନୁମତି ବନ୍ଦ ଅଛି — ତଳେ ଟାଇପ୍ କରନ୍ତୁ କିମ୍ବା ପ୍ରଶ୍ନ ବାଛନ୍ତୁ।"
            );
            return;
          }
        }

        const primaryLang = getSttCode(activeLang);
        const promptText =
          activeLang === "hi"
            ? "दीदी, बोलिए..."
            : activeLang === "or"
              ? "ଦିଦି, କୁହନ୍ତୁ..."
              : "Speak now...";

        setIsListening(true);
        let result: { matches?: string[] } | null = null;
        try {
          result = await nativeSr.start({
            language: primaryLang,
            maxResults: 1,
            prompt: promptText,
            partialResults: false,
            popup: false,
          });
        } catch {
          // If or-IN is unavailable on OEM Android, retry seamlessly with hi-IN
          if (primaryLang === "or-IN") {
            result = await nativeSr.start({
              language: "hi-IN",
              maxResults: 1,
              prompt: promptText,
              partialResults: false,
              popup: false,
            });
          } else {
            throw new Error("native-stt-failed");
          }
        }

        setIsListening(false);
        const spoken = result?.matches?.[0]?.trim();
        if (spoken) {
          void handleUserQuery(spoken);
        } else {
          setMicStatusNote(
            activeLang === "hi"
              ? "कुछ सुनाई नहीं दिया — नीचे टाइप करें या फिर से बोलें।"
              : activeLang === "en"
                ? "No speech heard — type below or tap a quick question."
                : "କିଛି ଶୁଣାଗଲା ନାହିଁ — ତଳେ ଟାଇପ୍ କରନ୍ତୁ କିମ୍ବା ପୁଣି କୁହନ୍ତୁ।"
          );
        }
      } catch {
        setIsListening(false);
        setMicStatusNote(
          activeLang === "hi"
            ? "वॉइस इनपुट उपलब्ध नहीं है — नीचे टाइप करें या सवाल चुनें।"
            : activeLang === "en"
              ? "Voice input unavailable — type below or tap a quick question."
              : "ଭଏସ୍ ମାଇକ୍ ଉପଲବ୍ଧ ନାହିଁ — ତଳେ ଟାଇପ୍ କରନ୍ତୁ କିମ୍ବା ପ୍ରଶ୍ନ ବାଛନ୍ତୁ।"
        );
      }
    },
    [stopListening, handleUserQuery]
  );

  const startListening = useCallback(() => {
    const activeLang = voiceLangRef.current;

    if (typeof window !== "undefined" && Capacitor.isNativePlatform()) {
      void startNativeListening(activeLang);
      return;
    }

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setMicStatusNote(
        activeLang === "hi"
          ? "इस ब्राउज़र में वॉइस माइक समर्थित नहीं है — नीचे टाइप करें या सवाल चुनें।"
          : activeLang === "en"
            ? "Voice mic is not supported here — type below or tap a quick question."
            : "ଏହି ବ୍ରାଉଜର୍ ରେ ଭଏସ୍ ମାଇକ୍ ସମର୍ଥିତ ନୁହେଁ — ତଳେ ଟାଇପ୍ କରନ୍ତୁ କିମ୍ବା ପ୍ରଶ୍ନ ବାଛନ୍ତୁ।"
      );
      return;
    }

    stopSpeaking();
    stopListening();
    setMicStatusNote(null);

    try {
      const rec = new Ctor();
      rec.lang = getSttCode(activeLang);
      rec.interimResults = true;
      rec.continuous = false;
      rec.maxAlternatives = 1;

      let finalTranscript = "";

      rec.onstart = () => {
        setIsListening(true);
        setInterimText("");
      };

      rec.onresult = (event) => {
        let interim = "";
        for (let i = 0; i < event.results.length; i += 1) {
          const result = event.results[i];
          const text = result[0]?.transcript ?? "";
          if (result.isFinal) {
            finalTranscript += text;
          } else {
            interim += text;
          }
        }
        setInterimText(interim || finalTranscript);
      };

      rec.onerror = (event) => {
        setIsListening(false);
        setInterimText("");
        if (
          event.error === "not-allowed" ||
          event.error === "service-not-allowed"
        ) {
          setMicStatusNote(
            activeLang === "hi"
              ? "माइक की अनुमति बंद है — नीचे टाइप करके पूछें।"
              : activeLang === "en"
                ? "Mic permission blocked — please type your question below."
                : "ମାଇକ୍ ଅନୁମତି ବନ୍ଦ ଅଛି — ତଳେ ଟାଇପ୍ କରି ପଚାରନ୍ତୁ।"
          );
        } else if (event.error === "no-speech") {
          setMicStatusNote(
            activeLang === "hi"
              ? "कुछ सुनाई नहीं दिया, फिर से माइक दबाकर बोलें।"
              : activeLang === "en"
                ? "No speech heard — tap the mic to try again."
                : "କିଛି ଶୁଣାଗଲା ନାହିଁ, ପୁଣି ମାଇକ୍ ଦବାଇ କୁହନ୍ତୁ।"
          );
        }
      };

      rec.onend = () => {
        setIsListening(false);
        setInterimText("");
        recognitionRef.current = null;
        const spoken = finalTranscript.trim();
        if (spoken) {
          void handleUserQuery(spoken);
        }
      };

      recognitionRef.current = rec;
      rec.start();
    } catch {
      setIsListening(false);
      setMicStatusNote(
        activeLang === "hi"
          ? "माइक शुरू नहीं हो सका — नीचे टाइप करके पूछें।"
          : activeLang === "en"
            ? "Could not start mic — please type below."
            : "ମାଇକ୍ ଆରମ୍ଭ ହୋଇପାରିଲା ନାହିଁ — ତଳେ ଟାଇପ୍ କରି ପଚାରନ୍ତୁ।"
      );
    }
  }, [stopListening, handleUserQuery, startNativeListening]);

  useEffect(() => {
    startListeningRef.current = startListening;
  }, [startListening]);

  const handleClose = useCallback(() => {
    setIsOpen(false);
    stopListening();
    stopSpeaking();
    setIsSpeakingReply(false);
  }, [stopListening]);

  // Close drawer cleanly on Android/browser back button when open
  useEffect(() => {
    if (!isOpen || typeof window === "undefined") return;
    window.history.pushState({ mausiVoiceOpen: true }, "");
    const onPopState = () => {
      if (isOpenRef.current) {
        handleClose();
      }
    };
    window.addEventListener("popstate", onPopState);
    return () => {
      window.removeEventListener("popstate", onPopState);
    };
  }, [isOpen, handleClose]);

  const handleSwitchVoiceLang = (next: Lang) => {
    stopListening();
    stopSpeaking();
    setIsSpeakingReply(false);
    setMicStatusNote(null);
    voiceLangRef.current = next;
    setVoiceLangOverride(next);
    setMessages((prev) => [
      ...prev,
      {
        id: `greet-switch-${Date.now()}`,
        role: "model",
        text: GREETING_BY_LANG[next],
        voiceLang: next,
      },
    ]);
  };

  const handleSendText = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isThinking) return;
    stopListening();
    void handleUserQuery(inputText);
  };

  const statusPillLabel =
    voiceLang === "hi"
      ? "लोकल AI • लाइव डेटा"
      : voiceLang === "or"
        ? "ଲୋକାଲ୍ AI • ଲାଇଭ୍ ଡାଟା"
        : "Offline-First Local AI • Live Data";

  return (
    <>
      {/* Floating "ମାଉସୀ / दीदी AI Voice" Button */}
      {!isOpen && (
        <div className="fixed bottom-20 right-4 z-40 md:bottom-6 md:right-6">
          <div className="relative flex items-center justify-center">
            <span
              className="pointer-events-none absolute -inset-1.5 animate-ping rounded-full bg-[#993300]/30"
              aria-hidden="true"
            />
            <span
              className="pointer-events-none absolute -inset-1 rounded-full bg-gradient-to-r from-[#993300] via-[#059669] to-[#993300] opacity-75 blur-[3px]"
              aria-hidden="true"
            />
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              aria-label="Open Mausi / Didi Odia, Hindi, and English Local AI Voice Assistant"
              className="relative flex min-h-[52px] items-center gap-2.5 rounded-full border border-[#e7e2d0]/30 bg-[#011039] px-4 py-2.5 text-left text-white shadow-xl transition hover:scale-[1.03] active:scale-[0.97]"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#993300] to-[#059669] text-white shadow-inner">
                <Mic className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="pr-1">
                <span className="block text-xs font-extrabold tracking-wide text-[#FFFDEE]">
                  ମାଉସୀ / दीदी AI
                </span>
                <span className="block text-[10px] font-semibold text-emerald-300">
                  Odia • हिन्दी • EN
                </span>
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Conversational Voice Drawer */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="SanghaFlow Offline-First Trilingual Voice Assistant"
          className="fixed inset-x-3 bottom-20 z-50 mx-auto flex h-[min(620px,82vh)] max-w-md flex-col overflow-hidden rounded-2xl border border-[#dcd5c0] bg-[#FFFDEE] pb-[env(safe-area-inset-bottom)] shadow-2xl md:inset-x-auto md:bottom-6 md:right-6 md:w-[410px]"
        >
          {/* Header */}
          <div className="flex shrink-0 items-center justify-between gap-3 overflow-hidden bg-[#011039] px-4 py-3.5 text-white">
            <div className="flex min-w-0 items-center gap-3">
              <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#993300] to-[#059669] shadow-sm">
                <Sparkles className="h-4 w-4 text-white" aria-hidden="true" />
                {(isListening || isSpeakingReply) && (
                  <span className="pointer-events-none absolute inset-0 animate-ping rounded-full border-2 border-emerald-400/70" />
                )}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-serif text-base font-bold leading-tight text-[#FFFDEE]">
                    {voiceLang === "hi"
                      ? "दीदी AI"
                      : voiceLang === "en"
                        ? "SanghaFlow AI"
                        : "ମାଉସୀ AI"}
                  </h2>
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/20 px-2 py-0.5 font-mono text-[9px] font-bold leading-none text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    {statusPillLabel}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-[11px] text-slate-300">
                  {voiceLang === "hi"
                    ? "संघफ़्लो दीदी स्मार्ट सहायक"
                    : voiceLang === "en"
                      ? "Offline-First 4-Portal Co-pilot"
                      : "ସଂଘଫ୍ଲୋ ମାଉସୀ ସ୍ମାର୍ଟ ସହାୟକ"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleClose}
              aria-label="Close Voice Assistant"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-300 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Trilingual Toggle (ଓଡ଼ିଆ | हिन्दी | EN) + Auto-Listen */}
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[#e7e2d0] bg-white px-4 py-2.5 text-[11px]">
            <div
              role="group"
              aria-label="Voice Assistant Language"
              className="inline-flex items-center rounded-full border border-[#dcd5c0] bg-[#FFFDEE] p-0.5"
            >
              {(
                [
                  { code: "or", label: "ଓଡ଼ିଆ" },
                  { code: "hi", label: "हिन्दी" },
                  { code: "en", label: "EN" },
                ] as const
              ).map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => handleSwitchVoiceLang(item.code)}
                  aria-pressed={voiceLang === item.code}
                  className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                    voiceLang === item.code
                      ? "bg-[#993300] text-white shadow-xs"
                      : "text-[#444b4d] hover:text-[#011039]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <label className="inline-flex cursor-pointer items-center gap-1.5 font-bold text-[#011039]">
              <input
                type="checkbox"
                checked={continuousMode}
                onChange={(e) => setContinuousMode(e.target.checked)}
                className="h-3.5 w-3.5 accent-[#059669]"
              />
              <span>Auto-Listen</span>
            </label>
          </div>

          {/* Conversation Messages */}
          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-3.5 [scrollbar-color:#dcd5c0_transparent] [scrollbar-width:thin]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-xs ${
                    msg.role === "user"
                      ? "rounded-br-sm bg-[#011039] text-white"
                      : "rounded-bl-sm border border-[#e7e2d0] bg-white text-[#1c1d1f]"
                  }`}
                >
                  <p>{msg.text}</p>
                  {msg.role === "model" && (
                    <div className="mt-2 flex items-center justify-between gap-2 border-t border-[#f0ece0] pt-1.5">
                      <span className="font-mono text-[9px] font-semibold text-[#444b4d]">
                        {msg.voiceLang === "hi"
                          ? "Local Hindi AI"
                          : msg.voiceLang === "en"
                            ? "Local English AI"
                            : "Local Odia AI"}
                      </span>
                      <SpeakButton
                        textOr={msg.voiceLang === "or" ? msg.text : undefined}
                        textHi={msg.voiceLang === "hi" ? msg.text : undefined}
                        textEn={msg.voiceLang === "en" ? msg.text : undefined}
                        forcedLang={msg.voiceLang}
                        text={msg.text}
                        hideLangPill
                        label={
                          msg.voiceLang === "hi"
                            ? "सुनें"
                            : msg.voiceLang === "en"
                              ? "Listen"
                              : "ଶୁଣନ୍ତୁ"
                        }
                        compact
                      />
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isListening && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-[#059669]">
                <span className="h-2.5 w-2.5 animate-ping rounded-full bg-[#059669]" />
                <span>
                  {interimText
                    ? interimText
                    : voiceLang === "hi"
                      ? "सुन रही हूँ... हिन्दी में बोलें (Listening...)"
                      : voiceLang === "en"
                        ? "Listening... speak in English"
                        : "ଶୁଣୁଛି... ଓଡ଼ିଆରେ କୁହନ୍ତୁ (Listening...)"}
                </span>
              </div>
            )}

            {isThinking && (
              <div className="flex items-center gap-2 rounded-xl border border-[#e7e2d0] bg-white px-3 py-2 text-xs font-semibold text-[#993300]">
                <Volume2 className="h-4 w-4 animate-pulse" />
                <span>
                  {voiceLang === "hi"
                    ? "दीदी AI जानकारी देख रही हैं..."
                    : voiceLang === "en"
                      ? "Checking live workspace data..."
                      : "ମାଉସୀ AI ତଥ୍ୟ ଦେଖୁଛନ୍ତି..."}
                </span>
              </div>
            )}

            {micStatusNote && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-semibold text-[#993300]">
                {micStatusNote}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick-Tap Prompts (Clean wrapped pills, no horizontal scrollbar) */}
          <div className="flex shrink-0 flex-wrap gap-1.5 border-t border-[#f0ece0] bg-white/75 px-3.5 py-2.5">
            {QUICK_PROMPTS[voiceLang].map((q) => (
              <button
                key={q}
                type="button"
                disabled={isThinking}
                onClick={() => void handleUserQuery(q)}
                className="rounded-full border border-[#dcd5c0] bg-[#FFFDEE] px-2.5 py-1 text-[11px] font-semibold text-[#011039] transition hover:border-[#993300] hover:bg-amber-50 disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Bottom Mic + Text Input Bar */}
          <form
            onSubmit={handleSendText}
            className="flex shrink-0 items-center gap-2 border-t border-[#e7e2d0] bg-white px-3.5 py-3"
          >
            <button
              type="button"
              onClick={isListening ? stopListening : startListening}
              aria-label={
                isListening
                  ? "Stop listening"
                  : `Start speaking in ${voiceLang === "hi" ? "Hindi" : voiceLang === "en" ? "English" : "Odia"}`
              }
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white shadow-sm transition active:scale-95 ${
                isListening
                  ? "animate-pulse bg-[#993300]"
                  : "bg-[#011039] hover:bg-[#993300]"
              }`}
            >
              {isListening ? (
                <MicOff className="h-5 w-5" />
              ) : (
                <Mic className="h-5 w-5" />
              )}
            </button>

            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                voiceLang === "hi"
                  ? "हिन्दी, ओडिया या अंग्रेज़ी में लिखें..."
                  : voiceLang === "en"
                    ? "Ask in English, Hindi, or Odia..."
                    : "ଓଡ଼ିଆ, ହିନ୍ଦୀ କିମ୍ବା ଇଂରାଜୀରେ ଲେଖନ୍ତୁ..."
              }
              className="min-h-[42px] flex-1 rounded-full border border-[#dcd5c0] bg-[#FFFDEE] px-4 text-xs text-[#1c1d1f] outline-none focus:border-[#993300]"
            />

            <button
              type="submit"
              disabled={!inputText.trim() || isThinking}
              aria-label="Send message"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#059669] text-white shadow-xs transition hover:bg-emerald-700 disabled:bg-[#dcd5c0] disabled:text-white"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
