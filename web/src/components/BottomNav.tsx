"use client";

import {
  CalendarHeart,
  ClipboardList,
  Landmark,
  TrendingUp,
  Truck,
} from "lucide-react";
import { UI_TEXT, type Lang } from "@/lib/i18n";

export type ActiveTab = "plan" | "mandi" | "schemes" | "transport" | "melas";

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

  const items: {
    id: ActiveTab;
    label: string;
    icon: typeof ClipboardList;
    badge?: number;
  }[] = [
    {
      id: "plan",
      label: t.tabPlan,
      icon: ClipboardList,
      badge: pendingCount > 0 ? pendingCount : undefined,
    },
    { id: "mandi", label: t.tabMandi, icon: TrendingUp },
    { id: "schemes", label: t.tabSchemes, icon: Landmark },
    { id: "transport", label: t.tabTransport, icon: Truck },
    { id: "melas", label: t.tabMelas, icon: CalendarHeart },
  ];

  return (
    <nav
      aria-label="Primary Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#e7e2d0] bg-[#FFFDEE]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm shadow-[0_-8px_24px_-12px_rgba(28,29,31,0.12)]"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-5 gap-1 px-1.5 py-2">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`relative flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-[6px] px-1 py-1.5 text-[10px] font-bold leading-snug transition active:scale-[0.98] ${
                isActive
                  ? "bg-[#993300] text-white shadow-sm"
                  : "border border-[#e7e2d0] bg-white text-[#444b4d] hover:border-[#993300] hover:text-[#993300]"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="line-clamp-1 text-center">{item.label}</span>
              {item.badge !== undefined && (
                <span
                  className={`absolute right-1 top-1 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 font-mono text-[9px] font-extrabold ${
                    isActive
                      ? "bg-white text-[#993300]"
                      : "bg-[#059669] text-white"
                  }`}
                >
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
