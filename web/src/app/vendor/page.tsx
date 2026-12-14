"use client";

import {
  CheckCircle2,
  MapPin,
  Navigation,
  PackageCheck,
  Phone,
  ShoppingBag,
  Store,
  Truck,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AppDownloadModal } from "@/components/AppDownloadModal";
import { LiveVoiceAssistant } from "@/components/LiveVoiceAssistant";
import { TopBar } from "@/components/TopBar";
import { getPortalRoute, useAuth } from "@/lib/auth";
import {
  getLocalizedCategory,
  getLocalizedProductName,
} from "@/lib/catalog";
import {
  useEcosystemStore,
  type ShgInventoryItem,
} from "@/lib/ecosystemStore";
import {
  translateDistrict,
  translateStatus,
  translateUnit,
  translateVehicleType,
} from "@/lib/i18n";
import { useLang } from "@/lib/LanguageContext";

export default function VendorPortalPage() {
  const router = useRouter();
  const {
    isAuthenticated,
    loading,
    role,
    displayName,
    displaySubtitle,
    isDemoMode,
    signOut,
  } = useAuth();

  const { state, placeVendorOrder } = useEcosystemStore();

  const { lang, toggleLang } = useLang();
  const [simulateOffline, setSimulateOffline] = useState(false);
  const [isAppModalOpen, setIsAppModalOpen] = useState(false);

  const [qtyMap, setQtyMap] = useState<Record<string, number>>({});
  const [transportMap, setTransportMap] = useState<Record<string, boolean>>({});
  const [orderSuccess, setOrderSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (!loading) {
      if (!isAuthenticated) {
        router.replace("/login");
      } else if (role !== "vendor") {
        router.replace(getPortalRoute(role));
      }
    }
  }, [loading, isAuthenticated, role, router]);

  function handlePlaceOrder(item: ShgInventoryItem) {
    const qty = Math.max(5, qtyMap[item.id] ?? 25);
    const needsTransport = transportMap[item.id] ?? true;

    placeVendorOrder({
      vendor_name: "Ramesh Mohanty",
      vendor_shop: displayName || "Utkal Fresh Mart",
      product: item,
      requested_qty: qty,
      needs_transport: needsTransport,
    });

    setOrderSuccess(
      lang === "en"
        ? `Order placed for ${qty} ${item.unit} of ${item.product_name_en}! Admin will assign SHG & vehicle shortly.`
        : `${qty} ${item.unit} ${item.product_name_or} ପାଇଁ ଅର୍ଡର ପଠାଯାଇଛି! ଆଡମିନ୍ ଶୀଘ୍ର SHG ଓ ଗାଡ଼ି ନିୟୋଜିତ କରିବେ।`
    );
    setTimeout(() => setOrderSuccess(null), 4000);
  }

  if (loading || !isAuthenticated || role !== "vendor") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FFFDEE] text-sm font-semibold text-[#444b4d]">
        Loading Vendor Portal...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFFDEE] pb-12 text-[#1c1d1f]">
      <TopBar
        lang={lang}
        onToggleLang={toggleLang}
        isOnline={true}
        simulateOffline={simulateOffline}
        onToggleSimulateOffline={() => setSimulateOffline((prev) => !prev)}
        onOpenGetApp={() => setIsAppModalOpen(true)}
        userLabel={displayName}
        userSubtitle={displaySubtitle}
        isDemoMode={isDemoMode}
        onSignOut={async () => {
          await signOut();
          router.replace("/login");
        }}
      />

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-6 sm:px-6">
        {/* Hero Banner */}
        <section className="rounded-[10px] border border-[#e7e2d0] bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#059669]">
                <Store className="h-3.5 w-3.5" />
                <span>
                  {lang === "en"
                    ? "LOCAL VENDOR PROCUREMENT PORTAL"
                    : "ସ୍ଥାନୀୟ ବ୍ୟବସାୟୀ କ୍ରୟ ପୋର୍ଟାଲ୍"}
                </span>
              </div>
              <h1 className="mt-1 font-serif text-2xl font-bold text-[#011039] sm:text-3xl">
                {lang === "en"
                  ? "Source Fresh Odisha SHG Products Directly"
                  : "ଓଡ଼ିଶା SHG ରୁ ସିଧାସଳଖ ସାମଗ୍ରୀ କିଣନ୍ତୁ"}
              </h1>
              <p className="mt-1 text-xs font-medium text-[#444b4d]">
                {lang === "en"
                  ? "Place bulk wholesale orders, request SanghaFlow delivery transport, and track vehicles live."
                  : "ପାଇକାରୀ ଅର୍ଡର ଦିଅନ୍ତୁ, ପରିବହନ ବୁକ୍ କରନ୍ତୁ ଏବଂ ଗାଡ଼ି ଲାଇଭ୍ ଟ୍ରାକ୍ କରନ୍ତୁ।"}
              </p>
            </div>
            <div className="rounded-[8px] border border-[#e7e2d0] bg-[#FFFDEE] px-4 py-2.5 text-right">
              <div className="font-mono text-[10px] font-bold uppercase text-[#444b4d]">
                {lang === "en" ? "Active Orders" : "ସକ୍ରିୟ ଅର୍ଡର"}
              </div>
              <div className="font-mono text-2xl font-extrabold text-[#993300]">
                {state.vendorOrders.length}
              </div>
            </div>
          </div>
        </section>

        {orderSuccess && (
          <div className="flex items-center gap-2 rounded-[8px] border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-[#059669]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{orderSuccess}</span>
          </div>
        )}

        {/* SHG Products Catalog */}
        <section className="space-y-4">
          <h2 className="font-serif text-xl font-bold text-[#011039]">
            {lang === "en"
              ? "Available SHG Products (Live Stock)"
              : "ଉପଲବ୍ଧ SHG ଉତ୍ପାଦ"}
          </h2>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-2">
            {state.shgInventory.map((item) => {
              const qty = qtyMap[item.id] ?? 25;
              const needsTransport = transportMap[item.id] ?? true;
              const estTotal = Math.round(qty * item.base_price_per_unit * 1.12);

              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between rounded-[10px] border border-[#e7e2d0] bg-white p-5 shadow-sm"
                >
                  <div className="flex gap-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.image}
                      alt={item.product_name_en}
                      className="h-24 w-24 shrink-0 rounded-[8px] border border-[#e7e2d0] bg-[#FFFDEE] object-contain p-1 mix-blend-multiply"
                    />
                    <div className="min-w-0 flex-1">
                      <span className="inline-block rounded-full border border-[#e7e2d0] bg-[#FFFDEE] px-2 py-0.5 font-mono text-[10px] font-bold text-[#993300]">
                        {getLocalizedCategory(item.category, lang)}
                      </span>
                      <h3 className="mt-1 font-serif text-lg font-bold leading-relaxed text-[#011039]">
                        {lang === "en" ? item.product_name_en : item.product_name_or}
                      </h3>
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-[#444b4d]">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-[#993300]" />
                          {item.shg_name} ({translateDistrict(item.district, lang)})
                        </span>
                        <span className="font-mono text-[#059669]">
                          {lang === "or" ? "ଷ୍ଟକ୍:" : "Stock:"} {item.available_qty}{" "}
                          {translateUnit(item.unit, lang)}
                        </span>
                      </div>
                      <div className="mt-1.5 font-mono text-sm font-extrabold text-[#1c1d1f]">
                        ₹{Math.round(item.base_price_per_unit * 1.12)} /{" "}
                        {translateUnit(item.unit, lang)}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 space-y-3 border-t border-[#e7e2d0] pt-4">
                    <div className="grid grid-cols-2 gap-3 items-center">
                      <div>
                        <label className="mb-1 block text-[11px] font-bold text-[#444b4d]">
                          {lang === "en"
                            ? `Order Qty (${item.unit})`
                            : `ପରିମାଣ (${translateUnit(item.unit, lang)})`}
                        </label>
                        <input
                          type="number"
                          min={5}
                          max={item.available_qty}
                          value={qty}
                          onChange={(e) =>
                            setQtyMap((prev) => ({
                              ...prev,
                              [item.id]: Math.max(5, Number(e.target.value) || 5),
                            }))
                          }
                          className="w-full rounded-[6px] border border-[#dcd5c0] bg-[#FFFDEE] px-3 py-1.5 font-mono text-sm font-bold text-[#1c1d1f] outline-none focus:border-[#993300]"
                        />
                      </div>
                      <div className="text-right">
                        <div className="text-[11px] font-bold text-[#444b4d]">
                          {lang === "en" ? "Est. Order Total" : "ମୋଟ ମୂଲ୍ୟ"}
                        </div>
                        <div className="font-mono text-lg font-extrabold text-[#059669]">
                          ₹{estTotal.toLocaleString("en-IN")}
                        </div>
                      </div>
                    </div>

                    <label className="flex cursor-pointer items-center gap-2 rounded-[6px] border border-[#e7e2d0] bg-[#FFFDEE] px-3 py-2 text-xs font-semibold text-[#1c1d1f]">
                      <input
                        type="checkbox"
                        checked={needsTransport}
                        onChange={(e) =>
                          setTransportMap((prev) => ({
                            ...prev,
                            [item.id]: e.target.checked,
                          }))
                        }
                        className="h-4 w-4 accent-[#993300]"
                      />
                      <Truck className="h-3.5 w-3.5 text-[#993300]" />
                      <span>
                        {lang === "en"
                          ? "Need Transport Delivery (Managed by Admin)"
                          : "ପରିବହନ ଡେଲିଭରୀ ଆବଶ୍ୟକ (ଆଡମିନ୍ ଦ୍ୱାରା)"}
                      </span>
                    </label>

                    <button
                      type="button"
                      onClick={() => handlePlaceOrder(item)}
                      className="inline-flex w-full min-h-[42px] items-center justify-center gap-2 rounded-[6px] bg-[#993300] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#7d2900]"
                    >
                      <ShoppingBag className="h-4 w-4" />
                      <span>
                        {lang === "en" ? "Apply to Buy" : "କିଣିବା ପାଇଁ ଆବେଦନ କରନ୍ତୁ"}
                      </span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* My Orders & Live Vehicle Tracking */}
        <section className="space-y-4">
          <h2 className="font-serif text-xl font-bold text-[#011039]">
            {lang === "en"
              ? "My Orders & Live Vehicle Tracking"
              : "ମୋର ଅର୍ଡର ଏବଂ ଲାଇଭ୍ ଗାଡ଼ି ଟ୍ରାକିଂ"}
          </h2>

          <div className="grid gap-4 lg:grid-cols-2">
            {state.vendorOrders.map((order) => {
              const vehicle = state.vehicles.find(
                (v) => v.id === order.assigned_vehicle_id
              );

              return (
                <div
                  key={order.id}
                  className="rounded-[10px] border border-[#e7e2d0] bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-[11px] font-bold text-[#993300]">
                        #{order.id} • {order.created_at}
                      </span>
                      <h3 className="mt-0.5 font-serif text-lg font-bold leading-relaxed text-[#011039]">
                        {getLocalizedProductName(order.product_name, lang)} (
                        {order.requested_qty} {translateUnit("units", lang)})
                      </h3>
                      <p className="mt-0.5 text-xs font-medium text-[#444b4d]">
                        {lang === "en" ? "Fulfilling SHG:" : "ଯୋଗାଣକାରୀ SHG:"}{" "}
                        <span className="font-bold text-[#1c1d1f]">
                          {order.assigned_shg ||
                            `${order.preferred_shg} (${
                              lang === "or" ? "ଆଡମିନ୍ ଅପେକ୍ଷାରତ" : "Pending Admin"
                            })`}
                        </span>
                      </p>
                    </div>

                    <div className="text-right">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                          order.status === "delivered"
                            ? "bg-emerald-50 text-[#059669] border border-emerald-200"
                            : order.status === "in_transit"
                              ? "bg-[#011039] text-white"
                              : order.status === "assigned"
                                ? "bg-amber-50 text-[#993300] border border-amber-200"
                                : "bg-slate-100 text-[#444b4d]"
                        }`}
                      >
                        {translateStatus(order.status, lang)}
                      </span>
                      <div className="mt-1 font-mono text-sm font-extrabold text-[#1c1d1f]">
                        ₹{order.vendor_total.toLocaleString("en-IN")}
                      </div>
                    </div>
                  </div>

                  {vehicle ? (
                    <div className="mt-4 rounded-[8px] border border-[#e7e2d0] bg-[#FFFDEE] p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs font-bold text-[#011039]">
                          <Navigation className="h-4 w-4 text-[#059669]" />
                          <span>
                            {translateVehicleType(vehicle.vehicle_type, lang)} •{" "}
                            {vehicle.vehicle_number}
                          </span>
                        </div>
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[#059669]">
                          <Phone className="h-3 w-3" />
                          {vehicle.phone}
                        </span>
                      </div>
                      <div className="mt-2 flex items-center justify-between text-xs font-semibold text-[#444b4d]">
                        <span>{vehicle.current_location}</span>
                        <span className="font-mono text-[#993300]">
                          ETA: {vehicle.eta}
                        </span>
                      </div>
                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#e7e2d0]">
                        <div
                          className="h-full rounded-full bg-[#059669] transition-all"
                          style={{ width: `${vehicle.route_progress}%` }}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="mt-3 flex items-center gap-2 rounded-[6px] border border-dashed border-[#dcd5c0] bg-[#FFFDEE] px-3 py-2 text-xs font-medium text-[#444b4d]">
                      <PackageCheck className="h-4 w-4 text-[#993300]" />
                      <span>
                        {lang === "en"
                          ? "Admin is reviewing your order and assigning a delivery vehicle."
                          : "ଆଡମିନ୍ ଆପଣଙ୍କ ଅର୍ଡର ଯାଞ୍ଚ କରି ଗାଡ଼ି ନିୟୋଜିତ କରୁଛନ୍ତି।"}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <AppDownloadModal
        lang={lang}
        isOpen={isAppModalOpen}
        onClose={() => setIsAppModalOpen(false)}
      />

      <LiveVoiceAssistant />
    </div>
  );
}
