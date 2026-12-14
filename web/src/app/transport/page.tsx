"use client";

import {
  CheckCircle2,
  MapPin,
  Navigation,
  Phone,
  PlusCircle,
  Truck,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { AppDownloadModal } from "@/components/AppDownloadModal";
import { LiveVoiceAssistant } from "@/components/LiveVoiceAssistant";
import { TopBar } from "@/components/TopBar";
import { getPortalRoute, useAuth } from "@/lib/auth";
import {
  useEcosystemStore,
  type OrderStatus,
  type VehicleType,
} from "@/lib/ecosystemStore";
import {
  translateDistrict,
  translateStatus,
  translateUnit,
  translateVehicleType,
} from "@/lib/i18n";
import { useLang } from "@/lib/LanguageContext";

const VEHICLE_TYPES: VehicleType[] = [
  "Mini Truck (Tata Ace)",
  "Pickup Van",
  "3-Wheeler Cargo Auto",
  "Medium Truck",
];

export default function TransportPortalPage() {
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

  const { state, listVehicle, updateTripProgress } = useEcosystemStore();

  const { lang, toggleLang } = useLang();
  const [simulateOffline, setSimulateOffline] = useState(false);
  const [isAppModalOpen, setIsAppModalOpen] = useState(false);

  const [vehicleType, setVehicleType] = useState<VehicleType>("Mini Truck (Tata Ace)");
  const [vehicleNumber, setVehicleNumber] = useState("OD-02-XY-7890");
  const [capacityKg, setCapacityKg] = useState("800");
  const [district, setDistrict] = useState("Khordha");
  const [ratePerTrip, setRatePerTrip] = useState("1500");
  const [phone, setPhone] = useState("+91 94370 11223");
  const [addedNotice, setAddedNotice] = useState(false);

  const [locationInputs, setLocationInputs] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!loading) {
      if (!isAuthenticated) {
        router.replace("/login");
      } else if (role !== "transporter") {
        router.replace(getPortalRoute(role));
      }
    }
  }, [loading, isAuthenticated, role, router]);

  function handleListVehicle(e: FormEvent) {
    e.preventDefault();
    listVehicle({
      owner_name: displayName || "Odisha Rural Logistics",
      phone: phone.trim(),
      vehicle_type: vehicleType,
      vehicle_number: vehicleNumber.trim(),
      capacity_kg: Math.max(100, Number(capacityKg) || 500),
      base_district: district.trim(),
      rate_per_trip: Math.max(300, Number(ratePerTrip) || 1200),
    });
    setAddedNotice(true);
    setTimeout(() => setAddedNotice(false), 3500);
  }

  function handleCheckpointUpdate(
    vehicleId: string,
    requestId: string,
    step: "pickup" | "transit" | "delivered"
  ) {
    const customLoc = locationInputs[vehicleId]?.trim();
    const mapping: Record<
      "pickup" | "transit" | "delivered",
      { loc: string; pct: number; eta: string; status: OrderStatus; cpIdx: number }
    > = {
      pickup: {
        loc: customLoc || "Pickup Completed • Leaving Hub",
        pct: 30,
        eta: "1 hr 15 mins",
        status: "in_transit",
        cpIdx: 0,
      },
      transit: {
        loc: customLoc || "On NH-16 Highway • Approaching Drop",
        pct: 70,
        eta: "30 mins",
        status: "in_transit",
        cpIdx: 1,
      },
      delivered: {
        loc: customLoc || "Delivered at Destination",
        pct: 100,
        eta: "Completed",
        status: "delivered",
        cpIdx: 2,
      },
    };
    const cfg = mapping[step];
    updateTripProgress({
      requestId,
      vehicleId,
      current_location: cfg.loc,
      route_progress: cfg.pct,
      eta: cfg.eta,
      status: cfg.status,
      checkpointIndex: cfg.cpIdx,
    });
  }

  if (loading || !isAuthenticated || role !== "transporter") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FFFDEE] text-sm font-semibold text-[#444b4d]">
        Loading Transport Portal...
      </div>
    );
  }

  const assignedTrips = state.transportRequests.filter(
    (tr) => tr.assigned_vehicle_id !== null
  );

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
        {/* Hero */}
        <section className="rounded-[10px] border border-[#e7e2d0] bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#011039]">
                <Truck className="h-3.5 w-3.5 text-[#993300]" />
                <span>
                  {lang === "en"
                    ? "LOGISTICS & FLEET OPERATOR PORTAL"
                    : "ପରିବହନ ଓ ଗାଡ଼ି ମାଲିକ ପୋର୍ଟାଲ୍"}
                </span>
              </div>
              <h1 className="mt-1 font-serif text-2xl font-bold text-[#011039] sm:text-3xl">
                {lang === "en"
                  ? "List Vehicles & Manage Assigned Trips"
                  : "ଗାଡ଼ି ତାଲିକାଭୁକ୍ତ କରନ୍ତୁ ଏବଂ ଟ୍ରିପ୍ ପରିଚାଳନା କରନ୍ତୁ"}
              </h1>
              <p className="mt-1 text-xs font-medium text-[#444b4d]">
                {lang === "en"
                  ? "Vehicles listed here appear in Admin's fleet immediately. Updating checkpoints syncs live to SHG, Vendor & Admin."
                  : "ଏଠାରେ ଯୋଡ଼ାଯାଇଥିବା ଗାଡ଼ି ତୁରନ୍ତ ଆଡମିନ୍ ପ୍ୟାନେଲରେ ଦେଖାଯିବ।"}
              </p>
            </div>

            <div className="flex gap-3">
              <div className="rounded-[8px] border border-[#e7e2d0] bg-[#FFFDEE] px-4 py-2 text-center">
                <div className="font-mono text-[10px] font-bold uppercase text-[#444b4d]">
                  {lang === "or" ? "ମୋଟ ଗାଡ଼ି" : "Fleet"}
                </div>
                <div className="font-mono text-xl font-extrabold text-[#011039]">
                  {state.vehicles.length}
                </div>
              </div>
              <div className="rounded-[8px] border border-[#e7e2d0] bg-[#FFFDEE] px-4 py-2 text-center">
                <div className="font-mono text-[10px] font-bold uppercase text-[#444b4d]">
                  {lang === "or" ? "ନିଯୁକ୍ତ ଟ୍ରିପ୍" : "Assigned Trips"}
                </div>
                <div className="font-mono text-xl font-extrabold text-[#059669]">
                  {assignedTrips.length}
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: List My Vehicle Form */}
          <form
            onSubmit={handleListVehicle}
            className="rounded-[10px] border border-[#e7e2d0] bg-white p-5 shadow-sm lg:col-span-5 space-y-4"
          >
            <h2 className="flex items-center gap-2 font-serif text-lg font-bold text-[#011039]">
              <PlusCircle className="h-5 w-5 text-[#993300]" />
              <span>
                {lang === "en" ? "List My Vehicle / Truck" : "ମୋର ଗାଡ଼ି ଯୋଡ଼ନ୍ତୁ"}
              </span>
            </h2>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#1c1d1f]">
                {lang === "en" ? "Vehicle Type" : "ଗାଡ଼ି ପ୍ରକାର"}
              </label>
              <select
                value={vehicleType}
                onChange={(e) => setVehicleType(e.target.value as VehicleType)}
                className="w-full rounded-[6px] border border-[#dcd5c0] bg-[#FFFDEE] px-3 py-2 text-sm font-medium text-[#1c1d1f] outline-none focus:border-[#993300]"
              >
                {VEHICLE_TYPES.map((vt) => (
                  <option key={vt} value={vt}>
                    {translateVehicleType(vt, lang)}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#1c1d1f]">
                  {lang === "en" ? "Number Plate" : "ନମ୍ବର ପ୍ଲେଟ୍"}
                </label>
                <input
                  type="text"
                  required
                  value={vehicleNumber}
                  onChange={(e) => setVehicleNumber(e.target.value)}
                  className="w-full rounded-[6px] border border-[#dcd5c0] bg-[#FFFDEE] px-3 py-2 font-mono text-sm font-bold uppercase text-[#1c1d1f] outline-none focus:border-[#993300]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#1c1d1f]">
                  {lang === "en" ? "Capacity (kg)" : "କ୍ଷମତା (କିଲୋ)"}
                </label>
                <input
                  type="number"
                  min={100}
                  required
                  value={capacityKg}
                  onChange={(e) => setCapacityKg(e.target.value)}
                  className="w-full rounded-[6px] border border-[#dcd5c0] bg-[#FFFDEE] px-3 py-2 font-mono text-sm font-bold text-[#1c1d1f] outline-none focus:border-[#993300]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#1c1d1f]">
                  {lang === "en" ? "Base District" : "ଜିଲ୍ଲା"}
                </label>
                <input
                  type="text"
                  required
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full rounded-[6px] border border-[#dcd5c0] bg-[#FFFDEE] px-3 py-2 text-sm text-[#1c1d1f] outline-none focus:border-[#993300]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#1c1d1f]">
                  {lang === "en" ? "Rate / Trip (₹)" : "ଟ୍ରିପ୍ ଭଡ଼ା (₹)"}
                </label>
                <input
                  type="number"
                  min={300}
                  required
                  value={ratePerTrip}
                  onChange={(e) => setRatePerTrip(e.target.value)}
                  className="w-full rounded-[6px] border border-[#dcd5c0] bg-[#FFFDEE] px-3 py-2 font-mono text-sm font-bold text-[#1c1d1f] outline-none focus:border-[#993300]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#1c1d1f]">
                {lang === "en" ? "Driver Phone" : "ଡ୍ରାଇଭର ଫୋନ୍"}
              </label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-[6px] border border-[#dcd5c0] bg-[#FFFDEE] px-3 py-2 font-mono text-sm text-[#1c1d1f] outline-none focus:border-[#993300]"
              />
            </div>

            {addedNotice && (
              <div className="rounded-[6px] border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-[#059669]">
                {lang === "en"
                  ? "Vehicle listed! It is now visible in Admin's Fleet."
                  : "ଗାଡ଼ି ତାଲିକାଭୁକ୍ତ ହୋଇଛି!"}
              </div>
            )}

            <button
              type="submit"
              className="inline-flex w-full min-h-[44px] items-center justify-center gap-2 rounded-[6px] bg-[#011039] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#0b1f59]"
            >
              <Truck className="h-4 w-4" />
              <span>
                {lang === "en" ? "List Vehicle in Fleet" : "ଫ୍ଲିଟ୍‌ରେ ଗାଡ଼ି ଯୋଡ଼ନ୍ତୁ"}
              </span>
            </button>
          </form>

          {/* Right: Assigned Trips + Fleet */}
          <div className="space-y-6 lg:col-span-7">
            <div className="space-y-4">
              <h2 className="font-serif text-lg font-bold text-[#011039]">
                {lang === "en"
                  ? `Assigned Trips & Live Checkpoint Control (${assignedTrips.length})`
                  : `ନିୟୋଜିତ ଟ୍ରିପ୍ ଏବଂ ଲାଇଭ୍ ଚେକ୍‌ପଏଣ୍ଟ (${assignedTrips.length})`}
              </h2>

              {assignedTrips.map((trip) => {
                const vehicle = state.vehicles.find(
                  (v) => v.id === trip.assigned_vehicle_id
                );
                if (!vehicle) return null;

                return (
                  <div
                    key={trip.id}
                    className="rounded-[10px] border border-[#e7e2d0] bg-white p-5 shadow-sm space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <span className="font-mono text-[11px] font-bold text-[#993300]">
                          #{trip.id} • {vehicle.vehicle_number} (
                          {translateVehicleType(vehicle.vehicle_type, lang)})
                        </span>
                        <h3 className="font-serif text-base font-bold text-[#011039]">
                          {trip.cargo_details} ({trip.weight_kg}{" "}
                          {translateUnit("kg", lang)})
                        </h3>
                        <p className="mt-0.5 flex items-center gap-1 text-xs font-medium text-[#444b4d]">
                          <MapPin className="h-3.5 w-3.5 text-[#993300]" />
                          {trip.pickup_location} → {trip.drop_location}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#059669]">
                          {lang === "or" ? "ଭଡ଼ା:" : "Payout:"} ₹{trip.driver_payout}
                        </span>
                        <div className="mt-1 font-mono text-[11px] font-bold text-[#011039]">
                          {vehicle.route_progress}% • {vehicle.eta}
                        </div>
                      </div>
                    </div>

                    <div className="rounded-[8px] border border-[#e7e2d0] bg-[#FFFDEE] p-3">
                      <div className="flex items-center gap-2 text-xs font-bold text-[#011039]">
                        <Navigation className="h-3.5 w-3.5 text-[#059669]" />
                        <span>
                          {lang === "or" ? "ବର୍ତ୍ତମାନ:" : "Current:"}{" "}
                          {vehicle.current_location}
                        </span>
                      </div>
                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#e7e2d0]">
                        <div
                          className="h-full rounded-full bg-[#059669] transition-all"
                          style={{ width: `${vehicle.route_progress}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 sm:flex-row">
                      <input
                        type="text"
                        placeholder={
                          lang === "or"
                            ? "ସ୍ଥାନ ଲେଖନ୍ତୁ (ଉଦା: ପିପିଲି ଟୋଲ୍ ଗେଟ୍)"
                            : "Optional custom stop (e.g. Crossing Pipili Toll)"
                        }
                        value={locationInputs[vehicle.id] ?? ""}
                        onChange={(e) =>
                          setLocationInputs((prev) => ({
                            ...prev,
                            [vehicle.id]: e.target.value,
                          }))
                        }
                        className="flex-1 rounded-[6px] border border-[#dcd5c0] bg-[#FFFDEE] px-3 py-1.5 text-xs text-[#1c1d1f] outline-none focus:border-[#993300]"
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          handleCheckpointUpdate(vehicle.id, trip.id, "pickup")
                        }
                        className="rounded-[6px] border border-[#e7e2d0] bg-[#FFFDEE] px-2.5 py-2 text-[11px] font-bold leading-relaxed text-[#011039] hover:border-[#993300]"
                      >
                        {lang === "or" ? "୧. ପିକଅପ୍ ଶେଷ" : "1. Pickup Done"}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleCheckpointUpdate(vehicle.id, trip.id, "transit")
                        }
                        className="rounded-[6px] border border-[#e7e2d0] bg-[#FFFDEE] px-2.5 py-2 text-[11px] font-bold leading-relaxed text-[#993300] hover:border-[#993300]"
                      >
                        {lang === "or" ? "୨. ରାସ୍ତାରେ ଅଛି" : "2. On Highway"}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleCheckpointUpdate(vehicle.id, trip.id, "delivered")
                        }
                        className="inline-flex items-center justify-center gap-1 rounded-[6px] bg-[#059669] px-2.5 py-2 text-[11px] font-bold leading-relaxed text-white hover:bg-[#047857]"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>{lang === "or" ? "୩. ପହଞ୍ଚିଗଲା" : "3. Delivered"}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Listed Fleet Summary */}
            <div className="space-y-3">
              <h3 className="font-serif text-base font-bold text-[#011039]">
                {lang === "en" ? "Registered Fleet Vehicles" : "ତାଲିକାଭୁକ୍ତ ଗାଡ଼ି"}
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {state.vehicles.map((v) => (
                  <div
                    key={v.id}
                    className="rounded-[8px] border border-[#e7e2d0] bg-white p-3.5 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-extrabold text-[#011039]">
                        {v.vehicle_number}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                          v.status === "available"
                            ? "bg-emerald-50 text-[#059669]"
                            : "bg-amber-50 text-[#993300]"
                        }`}
                      >
                        {translateStatus(v.status, lang)}
                      </span>
                    </div>
                    <div className="mt-1 text-xs font-bold text-[#1c1d1f]">
                      {translateVehicleType(v.vehicle_type, lang)} • {v.capacity_kg}{" "}
                      {translateUnit("kg", lang)}
                    </div>
                    <div className="mt-1 flex items-center justify-between text-[11px] text-[#444b4d]">
                      <span>{translateDistrict(v.base_district, lang)}</span>
                      <span className="inline-flex items-center gap-1 font-mono">
                        <Phone className="h-3 w-3" />
                        ₹{v.rate_per_trip}/{lang === "or" ? "ଟ୍ରିପ୍" : "trip"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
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
