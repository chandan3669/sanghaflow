"use client";

import {
  CalendarHeart,
  CheckCircle2,
  MapPin,
  Navigation,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { getLocalizedProductName } from "@/lib/catalog";
import {
  useEcosystemStore,
  type MelaEvent,
  type OrderStatus,
} from "@/lib/ecosystemStore";
import {
  translateStatus,
  translateUnit,
  translateVehicleType,
  type Lang,
} from "@/lib/i18n";
import { ADMIN_SHG_DIRECTORY } from "@/lib/schemesData";

export function AdminDualProfitBanner({
  lang,
  onJump,
}: {
  lang: Lang;
  onJump: (view: "orders" | "transport" | "melas") => void;
}) {
  const { state } = useEcosystemStore();

  const totalProductProfit = state.vendorOrders.reduce(
    (sum, o) => sum + o.admin_profit,
    0
  );
  const totalTransportProfit = state.transportRequests.reduce(
    (sum, tr) => sum + tr.admin_transport_profit,
    0
  );
  const pendingOrders = state.vendorOrders.filter(
    (o) => o.status === "pending_admin"
  ).length;
  const pendingTransport = state.transportRequests.filter(
    (tr) => tr.status === "pending_admin"
  ).length;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-[10px] border border-emerald-200 bg-emerald-50/70 p-4 shadow-sm">
          <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#059669]">
            {lang === "en" ? "Product Margin Profit" : "ଉତ୍ପାଦ ମାର୍ଜିନ୍ ଲାଭ"}
          </div>
          <div className="mt-1 font-mono text-2xl font-extrabold text-[#011039]">
            ₹{totalProductProfit.toLocaleString("en-IN")}
          </div>
          <div className="mt-1 text-[11px] font-semibold text-[#444b4d]">
            {state.vendorOrders.length}{" "}
            {lang === "or" ? "ବ୍ୟବସାୟୀ ଅର୍ଡର" : "vendor orders"}
          </div>
        </div>

        <div className="rounded-[10px] border border-amber-200 bg-amber-50/70 p-4 shadow-sm">
          <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#993300]">
            {lang === "en" ? "Transport Margin Profit" : "ପରିବହନ ମାର୍ଜିନ୍ ଲାଭ"}
          </div>
          <div className="mt-1 font-mono text-2xl font-extrabold text-[#011039]">
            ₹{totalTransportProfit.toLocaleString("en-IN")}
          </div>
          <div className="mt-1 text-[11px] font-semibold text-[#444b4d]">
            {state.transportRequests.length}{" "}
            {lang === "or" ? "ପରିବହନ ଟ୍ରିପ୍" : "logistics trips"}
          </div>
        </div>

        <div className="rounded-[10px] border border-[#e7e2d0] bg-white p-4 shadow-sm">
          <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#444b4d]">
            {lang === "en" ? "Active Fleet" : "ସକ୍ରିୟ ଗାଡ଼ି"}
          </div>
          <div className="mt-1 font-mono text-2xl font-extrabold text-[#011039]">
            {state.vehicles.length}
          </div>
          <div className="mt-1 text-[11px] font-semibold text-[#059669]">
            {state.vehicles.filter((v) => v.status === "available").length}{" "}
            {lang === "or" ? "ଏବେ ଉପଲବ୍ଧ" : "available now"}
          </div>
        </div>

        <div className="rounded-[10px] border border-[#e7e2d0] bg-white p-4 shadow-sm">
          <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#993300]">
            {lang === "en" ? "Pending Alerts" : "ଅପେକ୍ଷାରତ ଆଲର୍ଟ"}
          </div>
          <div className="mt-1 font-mono text-2xl font-extrabold text-[#993300]">
            {pendingOrders + pendingTransport}
          </div>
          <div className="mt-1 text-[11px] font-semibold text-[#444b4d]">
            {pendingOrders} {lang === "or" ? "ଅର୍ଡର" : "orders"} •{" "}
            {pendingTransport} {lang === "or" ? "ପରିବହନ" : "transport"}
          </div>
        </div>
      </div>

      {/* Quick Jump Actions */}
      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => onJump("orders")}
          className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#993300] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#7d2900]"
        >
          <ShoppingBag className="h-3.5 w-3.5" />
          <span>
            {lang === "or"
              ? `ବ୍ୟବସାୟୀ ଅର୍ଡର ଦେଖନ୍ତୁ (${pendingOrders} ଅପେକ୍ଷାରତ)`
              : `Review Vendor Orders (${pendingOrders} pending)`}
          </span>
        </button>
        <button
          type="button"
          onClick={() => onJump("transport")}
          className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#011039] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#0b1f59]"
        >
          <Truck className="h-3.5 w-3.5" />
          <span>
            {lang === "or"
              ? `ଗାଡ଼ି ନିୟୋଜନ ଓ ଟ୍ରାକିଂ (${pendingTransport} ଅପେକ୍ଷାରତ)`
              : `Assign Fleet & Tracking (${pendingTransport} pending)`}
          </span>
        </button>
        <button
          type="button"
          onClick={() => onJump("melas")}
          className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#e7e2d0] bg-white px-3.5 py-2 text-xs font-bold text-[#011039] hover:border-[#993300]"
        >
          <CalendarHeart className="h-3.5 w-3.5 text-[#993300]" />
          <span>
            {lang === "or"
              ? `ମେଳା ପରିଚାଳନା (${state.melas.length})`
              : `Manage Melas (${state.melas.length})`}
          </span>
        </button>
      </div>
    </div>
  );
}

export function AdminVendorOrdersPanel({ lang }: { lang: Lang }) {
  const { state, assignVendorOrder } = useEcosystemStore();

  const [drafts, setDrafts] = useState<
    Record<
      string,
      {
        shg: string;
        vendorTotal: number;
        shgPayout: number;
        vehicleId: string;
        status: OrderStatus;
      }
    >
  >({});

  const shgNames = Array.from(
    new Set([
      ...ADMIN_SHG_DIRECTORY.map((s) => s.name),
      ...state.shgInventory.map((i) => i.shg_name),
    ])
  );

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-serif text-2xl font-bold text-[#011039]">
          {lang === "en"
            ? "Vendor Order Alerts & SHG Assignment"
            : "ବ୍ୟବସାୟୀ ଅର୍ଡର ଏବଂ SHG ନିୟୋଜନ"}
        </h2>
        <p className="mt-1 text-xs font-medium text-[#444b4d]">
          Manually assign which SHG fulfills each vendor order, set Vendor Price vs. SHG Payout, and attach a delivery vehicle.
        </p>
      </div>

      <div className="space-y-4">
        {state.vendorOrders.map((order) => {
          const draft = drafts[order.id] ?? {
            shg: order.assigned_shg || order.preferred_shg || shgNames[0],
            vendorTotal: order.vendor_total,
            shgPayout: order.shg_payout,
            vehicleId: order.assigned_vehicle_id ?? "",
            status: order.status === "pending_admin" ? "assigned" : order.status,
          };
          const profit = draft.vendorTotal - draft.shgPayout;

          return (
            <div
              key={order.id}
              className="rounded-[10px] border border-[#e7e2d0] bg-white p-5 shadow-sm space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-[11px] font-bold text-[#993300]">
                    #{order.id} • {order.created_at} • {order.vendor_shop}
                  </span>
                  <h3 className="font-serif text-lg font-bold text-[#011039]">
                    {getLocalizedProductName(order.product_name, lang)} —{" "}
                    {order.requested_qty} {translateUnit("units", lang)}
                  </h3>
                  <div className="mt-0.5 text-xs font-medium text-[#444b4d]">
                    Preferred SHG: <strong>{order.preferred_shg}</strong> • Needs Transport:{" "}
                    <strong>{order.needs_transport ? "Yes" : "No"}</strong>
                  </div>
                </div>

                <span
                  className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                    order.status === "pending_admin"
                      ? "bg-red-50 text-red-700 border border-red-200"
                      : order.status === "delivered"
                        ? "bg-emerald-50 text-[#059669]"
                        : "bg-amber-50 text-[#993300]"
                  }`}
                >
                  {translateStatus(order.status, lang)}
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#444b4d]">
                    Assign SHG
                  </label>
                  <select
                    value={draft.shg}
                    onChange={(e) =>
                      setDrafts((p) => ({
                        ...p,
                        [order.id]: { ...draft, shg: e.target.value },
                      }))
                    }
                    className="w-full rounded-[6px] border border-[#dcd5c0] bg-[#FFFDEE] px-2.5 py-2 text-xs font-semibold"
                  >
                    {shgNames.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#444b4d]">
                    Vendor Price (₹)
                  </label>
                  <input
                    type="number"
                    value={draft.vendorTotal}
                    onChange={(e) =>
                      setDrafts((p) => ({
                        ...p,
                        [order.id]: {
                          ...draft,
                          vendorTotal: Number(e.target.value) || 0,
                        },
                      }))
                    }
                    className="w-full rounded-[6px] border border-[#dcd5c0] bg-[#FFFDEE] px-2.5 py-2 font-mono text-xs font-bold"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#444b4d]">
                    SHG Payout (₹)
                  </label>
                  <input
                    type="number"
                    value={draft.shgPayout}
                    onChange={(e) =>
                      setDrafts((p) => ({
                        ...p,
                        [order.id]: {
                          ...draft,
                          shgPayout: Number(e.target.value) || 0,
                        },
                      }))
                    }
                    className="w-full rounded-[6px] border border-[#dcd5c0] bg-[#FFFDEE] px-2.5 py-2 font-mono text-xs font-bold"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#444b4d]">
                    Assign Vehicle
                  </label>
                  <select
                    value={draft.vehicleId}
                    onChange={(e) =>
                      setDrafts((p) => ({
                        ...p,
                        [order.id]: { ...draft, vehicleId: e.target.value },
                      }))
                    }
                    className="w-full rounded-[6px] border border-[#dcd5c0] bg-[#FFFDEE] px-2.5 py-2 text-xs font-semibold"
                  >
                    <option value="">No vehicle yet</option>
                    {state.vehicles.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.vehicle_number} ({v.vehicle_type})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#444b4d]">
                    Order Status
                  </label>
                  <select
                    value={draft.status}
                    onChange={(e) =>
                      setDrafts((p) => ({
                        ...p,
                        [order.id]: {
                          ...draft,
                          status: e.target.value as OrderStatus,
                        },
                      }))
                    }
                    className="w-full rounded-[6px] border border-[#dcd5c0] bg-[#FFFDEE] px-2.5 py-2 text-xs font-semibold"
                  >
                    <option value="pending_admin">pending_admin</option>
                    <option value="assigned">assigned</option>
                    <option value="in_transit">in_transit</option>
                    <option value="delivered">delivered</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e7e2d0] pt-3">
                <div className="font-mono text-xs font-bold text-[#059669]">
                  {lang === "or" ? "SanghaFlow ଲାଭ:" : "SanghaFlow Profit:"} ₹
                  {profit.toLocaleString("en-IN")}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    assignVendorOrder({
                      orderId: order.id,
                      assigned_shg: draft.shg,
                      vendor_total: draft.vendorTotal,
                      shg_payout: draft.shgPayout,
                      assigned_vehicle_id: draft.vehicleId || null,
                      status: draft.status,
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#993300] px-4 py-2 text-xs font-bold text-white hover:bg-[#7d2900]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{lang === "or" ? "ସେଭ୍ କରନ୍ତୁ" : "Save Assignment"}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function AdminTransportPanel({ lang }: { lang: Lang }) {
  const { state, assignTransportRequest, updateTripProgress } =
    useEcosystemStore();

  const [drafts, setDrafts] = useState<
    Record<
      string,
      {
        vehicleId: string;
        customerFee: number;
        driverPayout: number;
        status: OrderStatus;
      }
    >
  >({});

  const [locInputs, setLocInputs] = useState<Record<string, string>>({});

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-bold text-[#011039]">
          {lang === "en"
            ? "Transport Requests & Live Fleet Control"
            : "ପରିବହନ ଆବେଦନ ଏବଂ ଲାଇଭ୍ ଫ୍ଲିଟ୍ ନିୟନ୍ତ୍ରଣ"}
        </h2>
        <p className="mt-1 text-xs font-medium text-[#444b4d]">
          Assign vehicles to SHG & Vendor requests, set Customer Fee vs. Driver Payout, and update live tracking checkpoints.
        </p>
      </div>

      <div className="space-y-4">
        {state.transportRequests.map((tr) => {
          const draft = drafts[tr.id] ?? {
            vehicleId: tr.assigned_vehicle_id ?? "",
            customerFee: tr.customer_fee,
            driverPayout: tr.driver_payout,
            status: tr.status === "pending_admin" ? "assigned" : tr.status,
          };
          const profit = draft.customerFee - draft.driverPayout;

          return (
            <div
              key={tr.id}
              className="rounded-[10px] border border-[#e7e2d0] bg-white p-5 shadow-sm space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-[11px] font-bold text-[#993300]">
                    #{tr.id} • {tr.requester_role.toUpperCase()} • {tr.preferred_date}
                  </span>
                  <h3 className="font-serif text-lg font-bold text-[#011039]">
                    {tr.requester_name} — {tr.cargo_details} ({tr.weight_kg} kg)
                  </h3>
                  <div className="mt-0.5 flex items-center gap-1 text-xs font-medium text-[#444b4d]">
                    <MapPin className="h-3.5 w-3.5 text-[#993300]" />
                    <span>
                      {tr.pickup_location} → {tr.drop_location}
                    </span>
                  </div>
                </div>

                <span className="rounded-full bg-[#FFFDEE] border border-[#e7e2d0] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#011039]">
                  {translateStatus(tr.status, lang)}
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#444b4d]">
                    Assign Vehicle
                  </label>
                  <select
                    value={draft.vehicleId}
                    onChange={(e) =>
                      setDrafts((p) => ({
                        ...p,
                        [tr.id]: { ...draft, vehicleId: e.target.value },
                      }))
                    }
                    className="w-full rounded-[6px] border border-[#dcd5c0] bg-[#FFFDEE] px-2.5 py-2 text-xs font-semibold"
                  >
                    <option value="">Select vehicle...</option>
                    {state.vehicles.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.vehicle_number} — {v.vehicle_type} ({v.capacity_kg}kg)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#444b4d]">
                    Customer Charge (₹)
                  </label>
                  <input
                    type="number"
                    value={draft.customerFee}
                    onChange={(e) =>
                      setDrafts((p) => ({
                        ...p,
                        [tr.id]: {
                          ...draft,
                          customerFee: Number(e.target.value) || 0,
                        },
                      }))
                    }
                    className="w-full rounded-[6px] border border-[#dcd5c0] bg-[#FFFDEE] px-2.5 py-2 font-mono text-xs font-bold"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#444b4d]">
                    Driver Payout (₹)
                  </label>
                  <input
                    type="number"
                    value={draft.driverPayout}
                    onChange={(e) =>
                      setDrafts((p) => ({
                        ...p,
                        [tr.id]: {
                          ...draft,
                          driverPayout: Number(e.target.value) || 0,
                        },
                      }))
                    }
                    className="w-full rounded-[6px] border border-[#dcd5c0] bg-[#FFFDEE] px-2.5 py-2 font-mono text-xs font-bold"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#444b4d]">
                    Trip Status
                  </label>
                  <select
                    value={draft.status}
                    onChange={(e) =>
                      setDrafts((p) => ({
                        ...p,
                        [tr.id]: {
                          ...draft,
                          status: e.target.value as OrderStatus,
                        },
                      }))
                    }
                    className="w-full rounded-[6px] border border-[#dcd5c0] bg-[#FFFDEE] px-2.5 py-2 text-xs font-semibold"
                  >
                    <option value="pending_admin">pending_admin</option>
                    <option value="assigned">assigned</option>
                    <option value="in_transit">in_transit</option>
                    <option value="delivered">delivered</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e7e2d0] pt-3">
                <div className="font-mono text-xs font-bold text-[#059669]">
                  {lang === "or" ? "ପରିବହନ ଲାଭ:" : "Transport Margin Profit:"} ₹
                  {profit.toLocaleString("en-IN")}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    assignTransportRequest({
                      requestId: tr.id,
                      vehicleId: draft.vehicleId || null,
                      customer_fee: draft.customerFee,
                      driver_payout: draft.driverPayout,
                      status: draft.status,
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#011039] px-4 py-2 text-xs font-bold text-white hover:bg-[#0b1f59]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>
                    {lang === "or" ? "ନିଯୁକ୍ତ ଓ ସେଭ୍ କରନ୍ତୁ" : "Assign & Save"}
                  </span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Live Fleet Tracking Override */}
      <div className="space-y-3">
        <h3 className="font-serif text-lg font-bold text-[#011039]">
          {lang === "or"
            ? "ଲାଇଭ୍ ଫ୍ଲିଟ୍ ଟ୍ରାକିଂ ନିୟନ୍ତ୍ରଣ"
            : "Live Fleet Tracking Control"}
        </h3>
        <div className="grid gap-4 md:grid-cols-2">
          {state.vehicles.map((v) => (
            <div
              key={v.id}
              className="rounded-[10px] border border-[#e7e2d0] bg-white p-4 shadow-sm space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-extrabold text-[#011039]">
                  {v.vehicle_number} • {translateVehicleType(v.vehicle_type, lang)}
                </span>
                <span className="font-mono text-[11px] font-bold text-[#059669]">
                  {v.route_progress}% ({v.eta})
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-[#444b4d]">
                <Navigation className="h-3.5 w-3.5 text-[#993300]" />
                <span>{v.current_location}</span>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Update live stop..."
                  value={locInputs[v.id] ?? ""}
                  onChange={(e) =>
                    setLocInputs((p) => ({ ...p, [v.id]: e.target.value }))
                  }
                  className="flex-1 rounded-[6px] border border-[#dcd5c0] bg-[#FFFDEE] px-2.5 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateTripProgress({
                      vehicleId: v.id,
                      current_location:
                        locInputs[v.id]?.trim() || "En Route • Checkpoint Updated",
                      route_progress: Math.min(100, v.route_progress + 25),
                      eta: v.route_progress >= 75 ? "Arriving" : "25 mins",
                      status:
                        v.route_progress + 25 >= 100 ? "delivered" : "in_transit",
                      checkpointIndex: v.route_progress >= 50 ? 2 : 1,
                    })
                  }
                  className="rounded-[6px] bg-[#059669] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#047857]"
                >
                  Advance
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdminMelasPanel({ lang }: { lang: Lang }) {
  const { state, upsertMela, toggleMelaActive, deleteMela } =
    useEcosystemStore();

  const [titleEn, setTitleEn] = useState("");
  const [titleOr, setTitleOr] = useState("");
  const [location, setLocation] = useState("");
  const [dateRange, setDateRange] = useState("");
  const [stallFee, setStallFee] = useState("0");
  const [descEn, setDescEn] = useState("");
  const [descOr, setDescOr] = useState("");

  function handleAddMela(e: FormEvent) {
    e.preventDefault();
    if (!titleEn.trim()) return;
    const newMela: MelaEvent = {
      id: `mela-${Date.now()}`,
      title_en: titleEn.trim(),
      title_or: titleOr.trim() || titleEn.trim(),
      location: location.trim() || "Bhubaneswar Exhibition Ground",
      date_range: dateRange.trim() || "Feb 2027",
      stall_fee: Math.max(0, Number(stallFee) || 0),
      description_en: descEn.trim() || "SHG product exhibition and buyer meet.",
      description_or: descOr.trim() || "SHG ଉତ୍ପାଦ ପ୍ରଦର୍ଶନୀ ଓ କ୍ରୟ-ବିକ୍ରୟ ମେଳା।",
      registered_shgs: [],
      active: true,
    };
    upsertMela(newMela);
    setTitleEn("");
    setTitleOr("");
    setLocation("");
    setDateRange("");
    setStallFee("0");
    setDescEn("");
    setDescOr("");
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-bold text-[#011039]">
          {lang === "en"
            ? "Mela & Showcase Manager"
            : "ମେଳା ଓ ପ୍ରଦର୍ଶନୀ ପରିଚାଳନା"}
        </h2>
        <p className="mt-1 text-xs font-medium text-[#444b4d]">
          Publish or pause Melas in English & Odia. Active Melas appear immediately on the SHG Portal.
        </p>
      </div>

      <form
        onSubmit={handleAddMela}
        className="rounded-[10px] border border-[#e7e2d0] bg-white p-5 shadow-sm space-y-3"
      >
        <h3 className="flex items-center gap-2 font-serif text-base font-bold text-[#011039]">
          <Plus className="h-4 w-4 text-[#993300]" />
          <span>Publish New Mela / Exhibition</span>
        </h3>

        <div className="grid gap-3 sm:grid-cols-2">
          <input
            type="text"
            required
            placeholder="Mela Title (English)"
            value={titleEn}
            onChange={(e) => setTitleEn(e.target.value)}
            className="rounded-[6px] border border-[#dcd5c0] bg-[#FFFDEE] px-3 py-2 text-xs"
          />
          <input
            type="text"
            placeholder="Mela Title (Odia - ଓଡ଼ିଆ)"
            value={titleOr}
            onChange={(e) => setTitleOr(e.target.value)}
            className="rounded-[6px] border border-[#dcd5c0] bg-[#FFFDEE] px-3 py-2 text-xs"
          />
          <input
            type="text"
            required
            placeholder="Location (e.g. Puri Fair Ground)"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="rounded-[6px] border border-[#dcd5c0] bg-[#FFFDEE] px-3 py-2 text-xs"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              required
              placeholder="Dates (e.g. Feb 10-15)"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="rounded-[6px] border border-[#dcd5c0] bg-[#FFFDEE] px-3 py-2 text-xs"
            />
            <input
              type="number"
              min={0}
              placeholder="Stall Fee (₹)"
              value={stallFee}
              onChange={(e) => setStallFee(e.target.value)}
              className="rounded-[6px] border border-[#dcd5c0] bg-[#FFFDEE] px-3 py-2 font-mono text-xs"
            />
          </div>
          <input
            type="text"
            placeholder="Short Description (English)"
            value={descEn}
            onChange={(e) => setDescEn(e.target.value)}
            className="rounded-[6px] border border-[#dcd5c0] bg-[#FFFDEE] px-3 py-2 text-xs"
          />
          <input
            type="text"
            placeholder="Short Description (Odia)"
            value={descOr}
            onChange={(e) => setDescOr(e.target.value)}
            className="rounded-[6px] border border-[#dcd5c0] bg-[#FFFDEE] px-3 py-2 text-xs"
          />
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#993300] px-4 py-2 text-xs font-bold text-white hover:bg-[#7d2900]"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{lang === "or" ? "ମେଳା ପ୍ରକାଶ କରନ୍ତୁ" : "Publish Mela"}</span>
        </button>
      </form>

      <div className="grid gap-4 md:grid-cols-2">
        {state.melas.map((mela) => (
          <div
            key={mela.id}
            className="rounded-[10px] border border-[#e7e2d0] bg-white p-5 shadow-sm space-y-2.5"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="font-mono text-[10px] font-bold text-[#993300]">
                  {mela.date_range} •{" "}
                  {mela.stall_fee === 0 ? "FREE" : `₹${mela.stall_fee}`}
                </span>
                <h4 className="font-serif text-base font-bold text-[#011039]">
                  {lang === "or" ? mela.title_or : mela.title_en}
                </h4>
                <div className="text-xs font-semibold text-[#444b4d]">
                  {mela.location}
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => toggleMelaActive(mela.id)}
                  className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                    mela.active
                      ? "bg-emerald-50 text-[#059669]"
                      : "bg-slate-100 text-[#444b4d]"
                  }`}
                >
                  {mela.active
                    ? lang === "or"
                      ? "ସକ୍ରିୟ"
                      : "Active"
                    : lang === "or"
                      ? "ବନ୍ଦ"
                      : "Paused"}
                </button>
                <button
                  type="button"
                  onClick={() => deleteMela(mela.id)}
                  aria-label="Delete Mela"
                  className="rounded p-1 text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="text-xs text-[#444b4d]">
              <strong>Registered SHGs ({mela.registered_shgs.length}):</strong>{" "}
              {mela.registered_shgs.length > 0
                ? mela.registered_shgs.join(", ")
                : "None yet"}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
