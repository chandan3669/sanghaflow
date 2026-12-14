"use client";

import { Capacitor } from "@capacitor/core";
import { Download, ExternalLink, Smartphone, X } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { UI_TEXT, type Lang } from "@/lib/i18n";

export const APK_DOWNLOAD_URL =
  "https://github.com/chandan3669/sanghaflow/releases/latest/download/SanghaFlow.apk";
export const GITHUB_REPO_URL = "https://github.com/chandan3669/sanghaflow";

interface AppDownloadModalProps {
  lang: Lang;
  isOpen: boolean;
  onClose: () => void;
}

export function AppDownloadModal({
  lang,
  isOpen,
  onClose,
}: AppDownloadModalProps) {
  if (typeof window !== "undefined" && Capacitor.isNativePlatform()) {
    return null;
  }

  if (!isOpen) return null;

  const t = UI_TEXT[lang];

  const installSteps =
    lang === "hi"
      ? "फ़ोन कैमरे से स्कैन करें → डाउनलोड दबाएँ → Unknown Sources से इंस्टॉल की अनुमति दें"
      : lang === "or"
        ? "ଫୋନ୍ କ୍ୟାମେରାରେ ସ୍କାନ୍ କରନ୍ତୁ → ଡାଉନଲୋଡ୍ ଦବାନ୍ତୁ → Unknown Sources ଅନୁମତି ଦିଅନ୍ତୁ"
        : "Scan with phone camera → Tap Download → Allow Install from Unknown Sources";

  const directBtnLabel =
    lang === "hi"
      ? "सीधे APK डाउनलोड करें (v1.0 • ~4.4 MB)"
      : lang === "or"
        ? "ସିଧାସଳଖ APK ଡାଉନଲୋଡ୍ (v1.0 • ~4.4 MB)"
        : "Download APK Directly (v1.0 • ~4.4 MB)";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="apk-modal-title"
    >
      <div className="relative w-full max-w-md rounded-3xl border-2 border-[#E5DFD3] bg-[#FFFDF8] p-5 text-[#1C1917] shadow-2xl sm:p-6">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3.5 top-3.5 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#D6CFC2] bg-stone-100 text-stone-800 hover:bg-stone-200 active:scale-95"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3 pr-10">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-800 text-amber-100 shadow-sm">
            <Smartphone className="h-6 w-6" />
          </div>
          <div>
            <h2
              id="apk-modal-title"
              className="text-lg font-extrabold leading-snug text-stone-900 sm:text-xl"
            >
              {t.apkModalTitle}
            </h2>
          </div>
        </div>

        <p className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm font-bold text-emerald-950">
          {t.apkModalSubtext}
        </p>

        {/* Scannable QR Code */}
        <div className="mt-4 flex flex-col items-center rounded-2xl border border-[#E5DFD3] bg-white p-4">
          <QRCodeSVG
            value={APK_DOWNLOAD_URL}
            size={168}
            bgColor="#FFFFFF"
            fgColor="#1C1917"
            level="M"
          />
          <p className="mt-2.5 text-center text-xs font-bold text-stone-700">
            {t.apkScanHint}
          </p>
          <p className="mt-1.5 rounded-lg bg-[#FFFDEE] px-3 py-1.5 text-center text-[11px] font-semibold leading-relaxed text-stone-600 border border-[#EAE4D7]">
            {installSteps}
          </p>
        </div>

        {/* Actions */}
        <div className="mt-5 space-y-2.5">
          <a
            href={APK_DOWNLOAD_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-emerald-800 px-5 text-sm font-extrabold text-white shadow-md transition hover:bg-emerald-900 active:scale-[0.99]"
          >
            <Download className="h-5 w-5" />
            <span>{directBtnLabel}</span>
          </a>

          <div className="grid grid-cols-2 gap-2.5">
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border border-[#D6CFC2] bg-stone-100 px-3 text-xs font-extrabold text-stone-800 hover:bg-stone-200"
            >
              <ExternalLink className="h-4 w-4" />
              <span>{t.apkViewGithub}</span>
            </a>

            <button
              type="button"
              onClick={onClose}
              className="flex min-h-[48px] items-center justify-center rounded-xl border border-[#D6CFC2] bg-white px-3 text-xs font-extrabold text-stone-800 hover:bg-stone-100"
            >
              {t.apkCloseBtn}
            </button>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-center gap-2 border-t border-[#EAE4D7] pt-3 text-xs font-bold text-stone-600">
          <span>Built by</span>
          <span className="font-black tracking-wide text-stone-900">TEAM ALDRO</span>
          <span>•</span>
          <span>ICDCIT 2027</span>
        </div>
      </div>
    </div>
  );
}
