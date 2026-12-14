"use client";

import { Capacitor } from "@capacitor/core";
import {
  CalendarHeart,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Landmark,
  TrendingUp,
  Truck,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { getPortalRoute, useAuth } from "@/lib/auth";
import { AppDownloadModal } from "@/components/AppDownloadModal";
import { BottomNav, type ActiveTab } from "@/components/BottomNav";
import { BulkPoolView } from "@/components/BulkPoolView";
import { LiveVoiceAssistant } from "@/components/LiveVoiceAssistant";
import { MandiForecastView } from "@/components/MandiForecastView";
import { SchemeMatcher } from "@/components/SchemeMatcher";
import {
  ShgMelasPanel,
  ShgTransportPanel,
} from "@/components/ShgEcosystemPanels";
import { ShgPlannerView } from "@/components/ShgPlannerView";
import { TopBar } from "@/components/TopBar";
import {
  fetchLocationsMeta,
  fetchProducts,
  fetchSHGs,
  syncBatch,
} from "@/lib/api";
import { UI_TEXT } from "@/lib/i18n";
import { getCanonicalConsolidatedPools, getLocalizedMaterialName } from "@/lib/catalog";
import { useEcosystemStore } from "@/lib/ecosystemStore";
import { useLang } from "@/lib/LanguageContext";
import { publishLiveSystemSnapshot } from "@/lib/liveSystemContext";
import { loadSchemes, scoreSchemeMatch } from "@/lib/schemesData";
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
  const router = useRouter();
  const {
    isAuthenticated,
    loading: authLoading,
    role,
    profile,
    isDemoMode,
    userScopeId,
    displayName,
    displaySubtitle,
    signOut,
  } = useAuth();

  const { state: ecoState } = useEcosystemStore();

  const { lang, toggleLang } = useLang();
  const [activeTab, setActiveTab] = useState<ActiveTab>("plan");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [highlightedMaterials, setHighlightedMaterials] = useState<string[]>([]);

  useEffect(() => {
    if (!authLoading) {
      if (!isAuthenticated) {
        router.replace("/login");
      } else if (role !== "shg_leader") {
        router.replace(getPortalRoute(role));
      }
    }
  }, [authLoading, isAuthenticated, role, router]);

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

  // Listen for voice-triggered tab navigation
  useEffect(() => {
    const handler = (ev: Event) => {
      const detail = (ev as CustomEvent<{ tab?: ActiveTab | "pools" }>).detail;
      if (detail?.tab) {
        setActiveTab(detail.tab === "pools" ? "plan" : detail.tab);
      }
    };
    window.addEventListener("sanghaflow:navigate-tab", handler);
    return () => window.removeEventListener("sanghaflow:navigate-tab", handler);
  }, []);

  // Continuously publish live user, network, offline queue & ecosystem state
  useEffect(() => {
    const shgName = profile.shg_name || displayName || "Maa Tarini SHG";
    const defaultPools = getCanonicalConsolidatedPools("All", "2026-11-30").pools;
    const schemes = loadSchemes()
      .filter((s) => s.active)
      .map((s) => {
        const scored = scoreSchemeMatch(s, profile);
        return {
          id: s.id,
          titleEn: s.title_en,
          titleOr: s.title_or,
          benefitEn: s.benefit_en,
          benefitOr: s.benefit_or,
          eligibilityEn: s.eligibility_en,
          eligibilityOr: s.eligibility_or,
          scorePct: scored.scorePct,
          isRecommended: scored.isRecommended,
        };
      })
      .sort((a, b) => b.scorePct - a.scorePct);

    publishLiveSystemSnapshot({
      userName: displayName || shgName,
      shgName,
      district: profile.district || "Khordha",
      role,
      memberCount: profile.member_count,
      enterpriseCategory: profile.enterprise_category,
      effectiveOnline,
      pendingOfflinePlansCount: pendingPlans.length,
      pendingOfflinePlans: pendingPlans.map((p) => ({
        shgName: p.shg_name,
        productName: p.product_name,
        targetQtyKg: p.target_qty_kg,
        targetWeek: p.target_week,
      })),
      bulkPools: defaultPools.map((p) => ({
        rawMaterialName: p.raw_material_name,
        nameOr: getLocalizedMaterialName(p.raw_material_name, "or"),
        nameHi: getLocalizedMaterialName(p.raw_material_name, "hi"),
        unit: p.unit,
        clusterBlock: p.cluster_block,
        totalQtyKg: p.total_qty_kg,
        moqKg: p.moq_kg,
        moqProgressPct: p.moq_progress_pct,
        moqReached: p.moq_reached,
        contributingShgCount: p.contributing_shg_count,
        wholesalePrice: p.wholesale_price_per_kg,
        retailPrice: p.retail_price_per_kg,
        savingsPerKg: Math.max(
          0,
          Math.round(p.retail_price_per_kg - p.wholesale_price_per_kg)
        ),
        estimatedSavingsInr: p.estimated_savings_inr,
      })),
      matchedSchemes: schemes,
      shgInventory: ecoState.shgInventory.map((inv) => ({
        shgName: inv.shg_name,
        productNameEn: inv.product_name_en,
        productNameOr: inv.product_name_or,
        availableQty: inv.available_qty,
        unit: inv.unit,
        pricePerUnit: inv.base_price_per_unit,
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
    });
  }, [
    displayName,
    profile,
    role,
    effectiveOnline,
    pendingPlans,
    ecoState.shgInventory,
    ecoState.vendorOrders,
    ecoState.vehicles,
    ecoState.transportRequests,
    ecoState.melas,
  ]);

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

  // Load pending offline plans from IndexedDB (isolated per userScopeId)
  const refreshPendingQueue = useCallback(async () => {
    try {
      const items = await getPendingOfflinePlans(userScopeId);
      setPendingPlans(items);
    } catch {
      // IndexedDB unavailable in restricted contexts
    }
  }, [userScopeId]);

  useEffect(() => {
    let cancelled = false;
    getPendingOfflinePlans(userScopeId)
      .then((items) => {
        if (!cancelled) setPendingPlans(items);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [userScopeId]);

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
    const queued = await getPendingOfflinePlans(userScopeId).catch(() => []);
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
  }, [effectiveOnline, refreshPendingQueue, userScopeId]);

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
      await enqueueOfflinePlan(plan, userScopeId);
      await refreshPendingQueue();
    },
    [refreshPendingQueue, userScopeId]
  );

  const handlePlanSubmittedOnline = useCallback(async () => {
    setPoolRefreshTrigger((prev) => prev + 1);
  }, []);

  const handleSignOut = useCallback(async () => {
    await signOut();
    router.replace("/login");
  }, [signOut, router]);

  if (authLoading || !isAuthenticated || role !== "shg_leader") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#fffdee] text-[#1c1d1f]">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-[#993300] border-t-transparent" />
          <p className="mt-3 text-xs font-bold uppercase tracking-[0.18em] text-[#993300]">
            Loading SanghaFlow...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#FFFDEE] text-[#1c1d1f]">
      <TopBar
        lang={lang}
        onToggleLang={toggleLang}
        isOnline={isOnline}
        simulateOffline={simulateOffline}
        onToggleSimulateOffline={() => setSimulateOffline((prev) => !prev)}
        onOpenGetApp={() => setIsAppModalOpen(true)}
        onOpenSchemes={() => setActiveTab("schemes")}
        userLabel={displayName}
        userSubtitle={displaySubtitle}
        isDemoMode={isDemoMode}
        onSignOut={handleSignOut}
      />

      {/* Deep Navy (#011039) Offline-First Cluster Callout Bar */}
      {(!effectiveOnline || pendingPlans.length > 0) && (
        <div className="bg-[#011039] text-white">
          <div className="flex w-full flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs sm:px-6">
            <span className="font-semibold text-amber-200">
              {!effectiveOnline
                ? lang === "or"
                  ? "ଅଫ୍‌ଲାଇନ୍ ମୋଡ୍ ସକ୍ରିୟ — ଯୋଜନାଗୁଡ଼ିକ ଫୋନରେ ସୁରକ୍ଷିତ ରହୁଛି।"
                  : "Offline-First Mode Active — Plans are safely queued in your device IndexedDB."
                : lang === "or"
                  ? `${pendingPlans.length}ଟି ଅଫ୍‌ଲାଇନ୍ ଯୋଜନା ସିଙ୍କ୍ ପାଇଁ ଅପେକ୍ଷା କରିଛି।`
                  : `${pendingPlans.length} offline plan(s) ready for idempotent cluster sync.`}
            </span>
            {effectiveOnline && pendingPlans.length > 0 && (
              <button
                type="button"
                onClick={handleSyncNow}
                disabled={isSyncing}
                className="rounded-[4px] bg-[#059669] px-3 py-1 font-bold text-white transition hover:bg-emerald-700 disabled:opacity-60"
              >
                {isSyncing ? UI_TEXT[lang].syncing : UI_TEXT[lang].syncNow}
              </button>
            )}
          </div>
        </div>
      )}

      <div className="flex w-full flex-1">
        {/* Desktop Left Sidebar Navigation (Flush Left) */}
        <aside
          aria-label="SHG Portal Navigation"
          className={`hidden shrink-0 flex-col justify-between border-r border-[#e7e2d0] bg-[#FBF8EE] transition-all duration-200 md:flex ${
            sidebarCollapsed ? "w-20" : "w-64"
          }`}
        >
          <div className="sticky top-[69px] space-y-2 p-3">
            <div className="flex items-center justify-between px-2 py-1.5">
              {!sidebarCollapsed && (
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#993300]">
                  {lang === "or" ? "SHG ମେନୁ" : "SHG WORKSPACE"}
                </span>
              )}
              <button
                type="button"
                onClick={() => setSidebarCollapsed((c) => !c)}
                aria-label="Toggle sidebar"
                className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-[#e7e2d0] bg-white text-[#444b4d] hover:border-[#993300] hover:text-[#993300]"
              >
                {sidebarCollapsed ? (
                  <ChevronRight className="h-4 w-4" />
                ) : (
                  <ChevronLeft className="h-4 w-4" />
                )}
              </button>
            </div>

            <nav className="space-y-1.5">
              {(
                [
                  {
                    id: "plan" as ActiveTab,
                    label: UI_TEXT[lang].tabPlanAndPools,
                    icon: ClipboardList,
                    badge: pendingPlans.length > 0 ? pendingPlans.length : undefined,
                  },
                  {
                    id: "mandi" as ActiveTab,
                    label: UI_TEXT[lang].tabMandi,
                    icon: TrendingUp,
                  },
                  {
                    id: "schemes" as ActiveTab,
                    label: UI_TEXT[lang].tabSchemes,
                    icon: Landmark,
                  },
                  {
                    id: "transport" as ActiveTab,
                    label: UI_TEXT[lang].tabTransport,
                    icon: Truck,
                  },
                  {
                    id: "melas" as ActiveTab,
                    label: UI_TEXT[lang].tabMelasFull,
                    icon: CalendarHeart,
                  },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    title={item.label}
                    className={`flex min-h-[48px] w-full items-center justify-between gap-2.5 rounded-[8px] px-3 py-2.5 text-left text-xs font-bold leading-relaxed transition ${
                      active
                        ? "bg-[#993300] text-white shadow-sm"
                        : "border border-[#e7e2d0] bg-white text-[#1c1d1f] hover:border-[#993300] hover:text-[#993300]"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      {!sidebarCollapsed && (
                        <span className="truncate">{item.label}</span>
                      )}
                    </span>
                    {!sidebarCollapsed && "badge" in item && item.badge !== undefined && (
                      <span
                        className={`inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 font-mono text-[10px] font-extrabold ${
                          active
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
            </nav>
          </div>
        </aside>

        <main className="min-w-0 flex-1 px-4 py-6 pb-24 sm:px-6 lg:px-10 md:py-8 md:pb-12">
          {catalogError && shgs.length === 0 && (
            <div className="mb-5 rounded-[10px] border border-[#993300]/30 bg-amber-50 p-4 text-sm font-semibold text-[#993300]">
              Backend connection issue: {catalogError}. Make sure FastAPI is running at{" "}
              <code className="font-mono">
                {process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000"}
              </code>
              .
            </div>
          )}

          {activeTab === "plan" && (
            <div className="space-y-10">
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
                onSelectedMaterialsChange={setHighlightedMaterials}
              />

              <div className="border-t border-[#e7e2d0] pt-8">
                <BulkPoolView
                  lang={lang}
                  effectiveOnline={effectiveOnline}
                  refreshTrigger={poolRefreshTrigger}
                  highlightedMaterialNames={highlightedMaterials}
                />
              </div>
            </div>
          )}

          {activeTab === "mandi" && (
            <MandiForecastView
              lang={lang}
              locations={locations}
              effectiveOnline={effectiveOnline}
            />
          )}

          {activeTab === "schemes" && (
            <SchemeMatcher
              lang={lang}
              onToggleLang={toggleLang}
              effectiveOnline={effectiveOnline}
            />
          )}

          {activeTab === "transport" && <ShgTransportPanel lang={lang} />}

          {activeTab === "melas" && <ShgMelasPanel lang={lang} />}
        </main>
      </div>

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

      <LiveVoiceAssistant />
    </div>
  );
}
