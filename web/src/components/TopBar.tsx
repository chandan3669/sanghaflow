"use client";

import { Capacitor } from "@capacitor/core";
import { Landmark, LogOut, Smartphone, Wifi, WifiOff } from "lucide-react";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { UI_TEXT, type Lang } from "@/lib/i18n";
import { useLang } from "@/lib/LanguageContext";

interface TopBarProps {
  lang: Lang;
  onToggleLang: () => void;
  isOnline: boolean;
  simulateOffline: boolean;
  onToggleSimulateOffline: () => void;
  onOpenGetApp: () => void;
  onOpenSchemes?: () => void;
  userLabel?: string;
  userSubtitle?: string;
  isDemoMode?: boolean;
  onSignOut?: () => void;
}

function subscribeNoop() {
  return () => undefined;
}

function getIsNativeClient() {
  return Capacitor.isNativePlatform();
}

function getIsNativeServer() {
  return false;
}

export function TopBar({
  lang,
  onToggleLang,
  isOnline,
  simulateOffline,
  onToggleSimulateOffline,
  onOpenGetApp,
  onOpenSchemes,
  userLabel,
  userSubtitle,
  isDemoMode,
  onSignOut,
}: TopBarProps) {
  const { setLang } = useLang();
  const t = UI_TEXT[lang];
  const effectiveOnline = isOnline && !simulateOffline;
  const isNative = useSyncExternalStore(
    subscribeNoop,
    getIsNativeClient,
    getIsNativeServer
  );

  return (
    <header className="sticky top-0 z-30 border-b border-[#e7e2d0] bg-[#FFFDEE]/95 pt-[env(safe-area-inset-top)] backdrop-blur-sm">
      <div className="flex w-full flex-wrap items-center justify-between gap-2.5 px-4 py-2.5 sm:px-6">
        {/* Left: Brand Emblem */}
        <Link
          href="/"
          aria-label="SanghaFlow Home"
          className="flex items-center gap-2.5"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/art/logo.png"
            alt="SanghaFlow"
            width={132}
            height={80}
            className="h-11 w-auto object-contain sm:h-12"
          />
          <div className="hidden sm:block">
            <h1 className="font-serif text-lg font-bold leading-tight text-[#1c1d1f]">
              {t.appName}
            </h1>
            <p className="text-[11px] font-medium text-[#444b4d]">{t.appSubtitle}</p>
          </div>
        </Link>

        {/* Right: Sync Pill, SHG Badge, Offline Sim, Schemes, Lang Toggle & Sign Out */}
        <div className="flex flex-wrap items-center gap-2">
          <div
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
              effectiveOnline
                ? "border border-emerald-200 bg-emerald-50 text-[#059669]"
                : "bg-[#011039] text-white"
            }`}
            aria-live="polite"
          >
            {effectiveOnline ? (
              <Wifi className="h-3.5 w-3.5 text-[#059669]" />
            ) : (
              <WifiOff className="h-3.5 w-3.5 text-amber-300" />
            )}
            <span>{effectiveOnline ? t.online : t.offline}</span>
          </div>

          <button
            type="button"
            onClick={onToggleSimulateOffline}
            aria-pressed={simulateOffline}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-[4px] border px-3 py-1.5 text-xs font-bold transition active:scale-[0.98] ${
              simulateOffline
                ? "border-[#993300] bg-[#993300] text-white"
                : "border-[#e7e2d0] bg-white text-[#444b4d] hover:border-[#993300] hover:text-[#993300]"
            }`}
          >
            <WifiOff className="h-3.5 w-3.5" />
            <span className="hidden md:inline">
              {simulateOffline ? t.simulatingOffline : t.simulateOffline}
            </span>
            <span className="md:hidden">
              {simulateOffline
                ? lang === "or"
                  ? "ଅଫ୍: ON"
                  : lang === "hi"
                    ? "ऑफ़: ON"
                    : "Sim: OFF"
                : lang === "or"
                  ? "ଅଫଲାଇନ୍"
                  : lang === "hi"
                    ? "ऑफ़लाइन"
                    : "Offline Sim"}
            </span>
          </button>

          {onOpenSchemes && (
            <button
              type="button"
              onClick={onOpenSchemes}
              className="hidden min-h-[44px] items-center gap-1.5 rounded-[4px] border border-[#e7e2d0] bg-white px-3 py-1.5 text-xs font-bold text-[#993300] transition hover:border-[#993300] hover:bg-amber-50/50 sm:inline-flex"
            >
              <Landmark className="h-3.5 w-3.5" />
              <span>{t.tabSchemes}</span>
            </button>
          )}

          {!isNative && (
            <button
              type="button"
              onClick={onOpenGetApp}
              className="hidden min-h-[44px] items-center gap-1.5 rounded-[4px] border border-[#e7e2d0] bg-white px-3 py-1.5 text-xs font-bold text-[#011039] transition hover:border-[#011039] lg:inline-flex"
            >
              <Smartphone className="h-3.5 w-3.5" />
              <span>{t.getApp}</span>
            </button>
          )}

          {/* EN / ଓଡ଼ିଆ / हिन्दी Switcher */}
          <div
            role="group"
            aria-label="Select language: English, Odia, or Hindi"
            className="inline-flex min-h-[44px] items-center rounded-[4px] border border-[#dcd5c0] bg-white p-0.5 text-xs font-bold tracking-wide text-[#1c1d1f]"
          >
            {(
              [
                { code: "en", label: "EN" },
                { code: "or", label: "ଓଡ଼ିଆ" },
                { code: "hi", label: "हिन्दी" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => {
                  setLang(opt.code);
                  if (opt.code !== lang && !setLang) onToggleLang();
                }}
                aria-pressed={lang === opt.code}
                className={`min-h-[36px] rounded-[3px] px-2.5 py-1 transition ${
                  lang === opt.code
                    ? "bg-[#993300] text-white shadow-xs"
                    : "text-[#444b4d] hover:text-[#993300]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* SHG Identity Badge + Sign Out */}
          {userLabel && onSignOut && (
            <div className="flex items-center gap-1.5">
              <div
                title={`${userLabel}${userSubtitle ? ` — ${userSubtitle}` : ""}`}
                className={`hidden max-w-[175px] truncate rounded-[4px] border px-2.5 py-1.5 text-left text-[11px] leading-tight sm:block ${
                  isDemoMode
                    ? "border-amber-300 bg-amber-50/70 text-[#993300]"
                    : "border-[#e7e2d0] bg-white text-[#1c1d1f]"
                }`}
              >
                <div className="truncate font-bold">{userLabel}</div>
                {userSubtitle && (
                  <div className="truncate text-[10px] font-medium text-[#444b4d]">
                    {userSubtitle}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={onSignOut}
                title={
                  lang === "or"
                    ? "ସାଇନ୍ ଆଉଟ୍"
                    : isDemoMode
                      ? "Exit Demo"
                      : "Sign Out"
                }
                aria-label={
                  lang === "or"
                    ? "ସାଇନ୍ ଆଉଟ୍"
                    : isDemoMode
                      ? "Exit Demo"
                      : "Sign Out"
                }
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[4px] border border-[#e7e2d0] bg-white px-3 py-1.5 text-xs font-bold text-[#444b4d] transition hover:border-[#993300] hover:text-[#993300] active:scale-[0.98]"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden md:inline">
                  {lang === "or"
                    ? "ସାଇନ୍ ଆଉଟ୍"
                    : isDemoMode
                      ? "Exit Demo"
                      : "Sign Out"}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
