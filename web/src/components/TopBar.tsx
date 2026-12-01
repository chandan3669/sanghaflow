"use client";

import { Capacitor } from "@capacitor/core";
import { Languages, Smartphone, Sprout, Wifi, WifiOff } from "lucide-react";
import { UI_TEXT, type Lang } from "@/lib/i18n";

interface TopBarProps {
  lang: Lang;
  onToggleLang: () => void;
  isOnline: boolean;
  simulateOffline: boolean;
  onToggleSimulateOffline: () => void;
  onOpenGetApp: () => void;
}

export function TopBar({
  lang,
  onToggleLang,
  isOnline,
  simulateOffline,
  onToggleSimulateOffline,
  onOpenGetApp,
}: TopBarProps) {
  const t = UI_TEXT[lang];
  const effectiveOnline = isOnline && !simulateOffline;
  const isNative = typeof window !== "undefined" && Capacitor.isNativePlatform();

  return (
    <header className="sticky top-0 z-30 border-b border-[#E5DFD3] bg-[#FFFDF8]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2 px-4 py-3">
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-800 text-amber-100 shadow-sm">
            <Sprout className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold leading-tight tracking-tight text-stone-900 sm:text-xl">
              {t.appName}
            </h1>
            <p className="text-xs font-medium text-stone-600">{t.appSubtitle}</p>
          </div>
        </div>

        {/* Controls: Status Pill + Simulate Offline + Language Switch */}
        <div className="flex items-center gap-2">
          <div
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold ${
              effectiveOnline
                ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                : "border-amber-400 bg-amber-100 text-amber-950"
            }`}
            aria-live="polite"
          >
            {effectiveOnline ? (
              <Wifi className="h-4 w-4 text-emerald-700" />
            ) : (
              <WifiOff className="h-4 w-4 text-amber-800" />
            )}
            <span>{effectiveOnline ? t.online : t.offline}</span>
          </div>

          <button
            type="button"
            onClick={onToggleSimulateOffline}
            aria-pressed={simulateOffline}
            className={`inline-flex min-h-[48px] items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition active:scale-[0.98] ${
              simulateOffline
                ? "border-amber-600 bg-amber-600 text-white shadow-sm"
                : "border-[#D6CFC2] bg-stone-100 text-stone-800 hover:bg-stone-200"
            }`}
          >
            <WifiOff className="h-4 w-4" />
            <span className="hidden sm:inline">
              {simulateOffline ? t.simulatingOffline : t.simulateOffline}
            </span>
            <span className="sm:hidden">{simulateOffline ? "Sim: OFF" : "Sim Offline"}</span>
          </button>

          {!isNative && (
            <button
              type="button"
              onClick={onOpenGetApp}
              className="inline-flex min-h-[48px] items-center gap-1.5 rounded-xl border-2 border-emerald-700 bg-emerald-50 px-3 py-2 text-xs font-extrabold text-emerald-950 transition hover:bg-emerald-100 active:scale-[0.98]"
            >
              <Smartphone className="h-4 w-4 text-emerald-800" />
              <span>{t.getApp}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleLang}
            className="inline-flex min-h-[48px] items-center gap-1.5 rounded-xl border-2 border-emerald-800 bg-emerald-800 px-3.5 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-900 active:scale-[0.98]"
          >
            <Languages className="h-4 w-4" />
            <span>{lang === "en" ? "ଓଡ଼ିଆ" : "English"}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
