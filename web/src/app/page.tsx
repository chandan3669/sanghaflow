"use client";

import { Capacitor } from "@capacitor/core";
import { ExternalLink } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AppDownloadModal } from "@/components/AppDownloadModal";
import { BottomNav, type ActiveTab } from "@/components/BottomNav";
import { BulkPoolView } from "@/components/BulkPoolView";
import { MandiForecastView } from "@/components/MandiForecastView";
import { ShgPlannerView } from "@/components/ShgPlannerView";
import { TopBar } from "@/components/TopBar";
import {
  fetchLocationsMeta,
  fetchProducts,
  fetchSHGs,
  syncBatch,
} from "@/lib/api";
import { UI_TEXT, type Lang } from "@/lib/i18n";
import {
  cacheCatalog,
  enqueueOfflinePlan,
  getPendingOfflinePlans,
  readCachedCatalog,
  removePendingOfflinePlans,
} from "@/lib/offlineDb";
import type {
  LocationsMeta,
  PendingOfflinePlan,
  Product,
  SHG,
} from "@/lib/types";

function subscribeOnlineStatus(callback: () => void) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

function getOnlineSnapshot() {
  return typeof navigator !== "undefined" ? navigator.onLine : true;
}

function getServerOnlineSnapshot() {
  return true;
}

export default function HomePage() {
  const [lang, setLang] = useState<Lang>("en");
  const [activeTab, setActiveTab] = useState<ActiveTab>("plan");

  const isOnline = useSyncExternalStore(
    subscribeOnlineStatus,
    getOnlineSnapshot,
    getServerOnlineSnapshot
  );
  const [simulateOffline, setSimulateOffline] = useState<boolean>(false);

  const [shgs, setShgs] = useState<SHG[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [locations, setLocations] = useState<LocationsMeta | null>(null);
  const [pendingPlans, setPendingPlans] = useState<PendingOfflinePlan[]>([]);

  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [poolRefreshTrigger, setPoolRefreshTrigger] = useState<number>(0);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [isAppModalOpen, setIsAppModalOpen] = useState<boolean>(false);

  const effectiveOnline = isOnline && !simulateOffline;
  const syncingRef = useRef(false);

  // Show Android App download modal on first web visit (never inside native Android app)
  useEffect(() => {
    if (typeof window === "undefined" || Capacitor.isNativePlatform()) return;
    const dismissed = window.localStorage.getItem("sanghaflow_apk_modal_dismissed");
    if (!dismissed) {
      const timer = setTimeout(() => setIsAppModalOpen(true), 400);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleCloseAppModal = useCallback(() => {
    setIsAppModalOpen(false);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("sanghaflow_apk_modal_dismissed", "1");
    }
  }, []);

  // Load pending offline plans from IndexedDB
  const refreshPendingQueue = useCallback(async () => {
    try {
      const items = await getPendingOfflinePlans();
      setPendingPlans(items);
    } catch {
      // IndexedDB unavailable in restricted contexts
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    getPendingOfflinePlans()
      .then((items) => {
        if (!cancelled) setPendingPlans(items);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  // Load catalog (SHGs, Products, Locations) with IndexedDB cache fallback
  useEffect(() => {
    let cancelled = false;

    async function loadCatalog() {
      try {
        const cached = await readCachedCatalog();
        if (!cancelled) {
          if (cached.shgs) setShgs(cached.shgs);
          if (cached.products) setProducts(cached.products);
          if (cached.locations) setLocations(cached.locations);
        }
      } catch {
        // ignore cache read error
      }

      if (!effectiveOnline) return;

      try {
        const [shgsRes, productsRes, locationsRes] = await Promise.all([
          fetchSHGs(),
          fetchProducts(),
          fetchLocationsMeta(),
        ]);
        if (cancelled) return;
        setShgs(shgsRes);
        setProducts(productsRes);
        setLocations(locationsRes);
        setCatalogError(null);
        await cacheCatalog({
          shgs: shgsRes,
          products: productsRes,
          locations: locationsRes,
        }).catch(() => undefined);
      } catch (err) {
        if (!cancelled) {
          setCatalogError(
            err instanceof Error
              ? err.message
              : "Could not reach SanghaFlow backend"
          );
        }
      }
    }

    loadCatalog();
    return () => {
      cancelled = true;
    };
  }, [effectiveOnline]);

  const handleSyncNow = useCallback(async () => {
    if (!effectiveOnline || syncingRef.current) return;
    const queued = await getPendingOfflinePlans().catch(() => []);
    if (queued.length === 0) return;

    syncingRef.current = true;
    setIsSyncing(true);
    try {
      const payload = queued.map((item) => ({
        client_sync_id: item.client_sync_id,
        shg_id: item.shg_id,
        product_id: item.product_id,
        target_qty_kg: item.target_qty_kg,
        target_week: item.target_week,
      }));
      const res = await syncBatch(payload);
      const completedIds = res.results
        .filter((r) => r.status === "synced" || r.status === "duplicate")
        .map((r) => r.client_sync_id);

      if (completedIds.length > 0) {
        await removePendingOfflinePlans(completedIds);
        await refreshPendingQueue();
        setPoolRefreshTrigger((prev) => prev + 1);
      }
    } finally {
      syncingRef.current = false;
      setIsSyncing(false);
    }
  }, [effectiveOnline, refreshPendingQueue]);

  // Auto-sync when connectivity is restored
  useEffect(() => {
    if (!effectiveOnline || pendingPlans.length === 0) return;
    const timer = setTimeout(() => {
      void handleSyncNow();
    }, 0);
    return () => clearTimeout(timer);
  }, [effectiveOnline, pendingPlans.length, handleSyncNow]);

  const handleEnqueueOffline = useCallback(
    async (plan: PendingOfflinePlan) => {
      await enqueueOfflinePlan(plan);
      await refreshPendingQueue();
    },
    [refreshPendingQueue]
  );

  const handlePlanSubmittedOnline = useCallback(async () => {
    setPoolRefreshTrigger((prev) => prev + 1);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F2EB] text-[#1C1917]">
      <TopBar
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === "en" ? "or" : "en"))}
        isOnline={isOnline}
        simulateOffline={simulateOffline}
        onToggleSimulateOffline={() => setSimulateOffline((prev) => !prev)}
        onOpenGetApp={() => setIsAppModalOpen(true)}
      />

      <div className="hidden md:block">
        <BottomNav
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          lang={lang}
          pendingCount={pendingPlans.length}
        />
      </div>

      <main className="mx-auto w-full max-w-4xl flex-1 px-3 py-4 pb-24 sm:px-4 md:py-5 md:pb-10">
        {catalogError && shgs.length === 0 && (
          <div className="mb-4 rounded-2xl border-2 border-rose-300 bg-rose-50 p-4 text-sm font-bold text-rose-900">
            Backend connection issue: {catalogError}. Make sure FastAPI is running at{" "}
            <code className="font-mono">
              {process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000"}
            </code>
            .
          </div>
        )}

        {activeTab === "plan" && (
          <ShgPlannerView
            lang={lang}
            shgs={shgs}
            products={products}
            effectiveOnline={effectiveOnline}
            pendingPlans={pendingPlans}
            isSyncing={isSyncing}
            onEnqueueOffline={handleEnqueueOffline}
            onSyncNow={handleSyncNow}
            onPlanSubmittedOnline={handlePlanSubmittedOnline}
          />
        )}

        {activeTab === "pools" && (
          <BulkPoolView
            lang={lang}
            effectiveOnline={effectiveOnline}
            refreshTrigger={poolRefreshTrigger}
          />
        )}

        {activeTab === "mandi" && (
          <MandiForecastView
            lang={lang}
            locations={locations}
            effectiveOnline={effectiveOnline}
          />
        )}

        {/* Team ALDRO Brand Footer Card */}
        <footer className="mt-8 rounded-2xl border border-[#E5DFD3] bg-[#FFFDF8] p-4 shadow-sm sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3.5">
              <Image
                src="/team-aldro-logo.jpg"
                alt="Team ALDRO Logo"
                width={56}
                height={56}
                className="h-14 w-14 shrink-0 rounded-xl border border-[#E5DFD3] object-cover shadow-xs"
              />
              <div>
                <div className="text-sm font-black tracking-wider text-stone-900">
                  {UI_TEXT[lang].aldroTitle}
                </div>
                <div className="text-xs font-bold text-emerald-800">
                  {UI_TEXT[lang].aldroPillars}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1 text-[11px] font-extrabold text-emerald-900">
                {UI_TEXT[lang].aldroBadge}
              </span>
              <a
                href="https://github.com/chandan3669/sanghaflow"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-[#D6CFC2] bg-stone-100 px-3 py-1 text-[11px] font-extrabold text-stone-800 hover:bg-stone-200"
              >
                <ExternalLink className="h-3 w-3" />
                <span>GitHub</span>
              </a>
            </div>
          </div>

          <p className="mt-3 text-xs font-medium leading-relaxed text-stone-600">
            {UI_TEXT[lang].aldroIntro}
          </p>
        </footer>
      </main>

      <div className="md:hidden">
        <BottomNav
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          lang={lang}
          pendingCount={pendingPlans.length}
        />
      </div>

      <AppDownloadModal
        lang={lang}
        isOpen={isAppModalOpen}
        onClose={handleCloseAppModal}
      />
    </div>
  );
}
