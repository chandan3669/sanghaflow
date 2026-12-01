"use client";

import { ClipboardList, Layers, TrendingUp } from "lucide-react";
import { UI_TEXT, type Lang } from "@/lib/i18n";

export type ActiveTab = "plan" | "pools" | "mandi";

interface BottomNavProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  lang: Lang;
  pendingCount: number;
}

export function BottomNav({
  activeTab,
  onSelectTab,
  lang,
  pendingCount,
}: BottomNavProps) {
  const t = UI_TEXT[lang];

  const items: { id: ActiveTab; label: string; icon: typeof ClipboardList; badge?: number }[] = [
    { id: "plan", label: t.tabPlan, icon: ClipboardList, badge: pendingCount > 0 ? pendingCount : undefined },
    { id: "pools", label: t.tabPools, icon: Layers },
    { id: "mandi", label: t.tabMandi, icon: TrendingUp },
  ];

  return (
    <nav
      aria-label="Primary Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 border-t-2 border-[#E5DFD3] bg-[#FFFDF8] shadow-[0_-4px_20px_rgba(28,25,23,0.08)] md:static md:border-b md:border-t-0 md:bg-transparent md:shadow-none"
    >
      <div className="mx-auto grid max-w-4xl grid-cols-3 gap-1.5 px-2 py-2 md:px-4 md:py-3">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`relative flex min-h-[56px] flex-col items-center justify-center gap-1 rounded-xl px-2 py-2 text-xs font-bold transition active:scale-[0.98] md:flex-row md:gap-2 md:text-sm ${
                isActive
                  ? "bg-emerald-800 text-white shadow-sm"
                  : "bg-stone-100 text-stone-800 hover:bg-stone-200"
              }`}
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span className="truncate">{item.label}</span>
              {item.badge !== undefined && (
                <span className="absolute right-2 top-1.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-amber-500 px-1.5 text-[11px] font-extrabold text-stone-950 md:static">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
