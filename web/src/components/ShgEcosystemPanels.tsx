"use client";

import {
  CalendarHeart,
  CheckCircle2,
  Clock,
  MapPin,
  Navigation,
  Phone,
  Send,
  Truck,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { SpeakButton } from "@/components/SpeakButton";
import { useAuth } from "@/lib/auth";
import { useEcosystemStore } from "@/lib/ecosystemStore";
import {
  translateStatus,
  translateUnit,
  translateVehicleType,
  type Lang,
} from "@/lib/i18n";
import { publishVoiceContext } from "@/lib/voiceEngine";

export function ShgTransportPanel({ lang }: { lang: Lang }) {
  const { displayName } = useAuth();
  const { state, submitTransportRequest } = useEcosystemStore();

  const [pickup, setPickup] = useState("Jatni Block SHG Hub, Khordha");
  const [drop, setDrop] = useState("Unit-1 Mandi, Bhubaneswar");
  const [cargo, setCargo] = useState("60 kg Mango Pickle & Ragi Packs");
  const [weightKg, setWeightKg] = useState("60");
  const [preferredDate, setPreferredDate] = useState("2026-12-14");
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const shgRequests = state.transportRequests.filter(
    (tr) => tr.requester_role === "shg"
  );

  useEffect(() => {
    if (shgRequests.length === 0) return;
    const first = shgRequests[0];
    const veh = state.vehicles.find((v) => v.id === first.assigned_vehicle_id);
    const summary = veh
      ? `${first.cargo_details}: ${translateVehicleType(veh.vehicle_type, "or")} (${veh.vehicle_number}), ବର୍ତ୍ତମାନ ସ୍ଥାନ ${veh.current_location}, ପହଞ୍ଚିବା ସମୟ ${veh.eta}`
      : `${first.cargo_details}: ${translateStatus(first.status, "or")}`;
    const summaryHi = veh
      ? `${first.cargo_details}: ${translateVehicleType(veh.vehicle_type, "hi")} (${veh.vehicle_number}), वर्तमान स्थान ${veh.current_location}, पहुँचने का समय ${veh.eta}`
      : `${first.cargo_details}: ${translateStatus(first.status, "hi")}`;
    publishVoiceContext({
      transportSummary: summary,
      transportSummaryHi: summaryHi,
    });
  }, [shgRequests, state.vehicles]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    submitTransportRequest({
      requester_role: "shg",
      requester_name: displayName || "Maa Tarini SHG",
      pickup_location: pickup.trim(),
      drop_location: drop.trim(),
      cargo_details: cargo.trim(),
      weight_kg: Math.max(10, Number(weightKg) || 50),
      preferred_date: preferredDate,
    });
    setSubmittedNotice(true);
    setTimeout(() => setSubmittedNotice(false), 3500);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-[10px] border border-[#e7e2d0] bg-white p-5 shadow-sm">
        <div className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#993300]">
          {lang === "en" ? "SHG LOGISTICS & TRACKING" : "SHG ପରିବହନ ଓ ଟ୍ରାକିଂ"}
        </div>
        <h2 className="mt-1 font-serif text-2xl font-bold text-[#011039]">
          {lang === "en"
            ? "Request Transport & Track Live Vehicles"
            : "ପରିବହନ ଆବେଦନ ଏବଂ ଲାଇଭ୍ ଗାଡ଼ି ଟ୍ରାକିଂ"}
        </h2>
        <p className="mt-1 text-xs font-medium text-[#444b4d]">
          {lang === "en"
            ? "Apply for a mini-truck or cargo auto. Admin assigns a verified local vehicle and you can track checkpoints live."
            : "ମିନି-ଟ୍ରକ୍ କିମ୍ବା ଅଟୋ ପାଇଁ ଆବେଦନ କରନ୍ତୁ। ଆଡମିନ୍ ଗାଡ଼ି ନିୟୋଜିତ କଲେ ଆପଣ ଲାଇଭ୍ ଲୋକେସନ୍ ଦେଖିପାରିବେ।"}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Request Form */}
        <form
          onSubmit={handleSubmit}
          className="rounded-[10px] border border-[#e7e2d0] bg-white p-5 shadow-sm lg:col-span-5 space-y-4"
        >
          <h3 className="flex items-center gap-2 font-serif text-lg font-bold text-[#011039]">
            <Truck className="h-5 w-5 text-[#993300]" />
            <span>
              {lang === "en" ? "Apply for Transport" : "ପରିବହନ ପାଇଁ ଆବେଦନ"}
            </span>
          </h3>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#1c1d1f]">
              {lang === "en" ? "Pickup Location" : "ପିକଅପ୍ ସ୍ଥାନ"}
            </label>
            <input
              type="text"
              required
              value={pickup}
              onChange={(e) => setPickup(e.target.value)}
              className="w-full rounded-[6px] border border-[#dcd5c0] bg-[#FFFDEE] px-3 py-2 text-sm text-[#1c1d1f] outline-none focus:border-[#993300]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#1c1d1f]">
              {lang === "en" ? "Drop / Mandi Location" : "ପହଞ୍ଚିବା ସ୍ଥାନ"}
            </label>
            <input
              type="text"
              required
              value={drop}
              onChange={(e) => setDrop(e.target.value)}
              className="w-full rounded-[6px] border border-[#dcd5c0] bg-[#FFFDEE] px-3 py-2 text-sm text-[#1c1d1f] outline-none focus:border-[#993300]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#1c1d1f]">
              {lang === "en" ? "Cargo Details" : "ମାଲ୍ ବିବରଣୀ"}
            </label>
            <input
              type="text"
              required
              value={cargo}
              onChange={(e) => setCargo(e.target.value)}
              className="w-full rounded-[6px] border border-[#dcd5c0] bg-[#FFFDEE] px-3 py-2 text-sm text-[#1c1d1f] outline-none focus:border-[#993300]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#1c1d1f]">
                {lang === "en" ? "Weight (kg)" : "ଓଜନ (କିଲୋ)"}
              </label>
              <input
                type="number"
                min={10}
                required
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                className="w-full rounded-[6px] border border-[#dcd5c0] bg-[#FFFDEE] px-3 py-2 text-sm text-[#1c1d1f] outline-none focus:border-[#993300]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#1c1d1f]">
                {lang === "en" ? "Preferred Date" : "ତାରିଖ"}
              </label>
              <input
                type="date"
                required
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
                className="w-full rounded-[6px] border border-[#dcd5c0] bg-[#FFFDEE] px-3 py-2 text-sm text-[#1c1d1f] outline-none focus:border-[#993300]"
              />
            </div>
          </div>

          {submittedNotice && (
            <div className="rounded-[6px] border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-[#059669]">
              {lang === "en"
                ? "Transport request sent to Admin Command Center!"
                : "ପରିବହନ ଆବେଦନ ଆଡମିନ୍‌ଙ୍କ ପାଖକୁ ପଠାଯାଇଛି!"}
            </div>
          )}

          <button
            type="submit"
            className="inline-flex w-full min-h-[44px] items-center justify-center gap-2 rounded-[6px] bg-[#993300] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#7d2900]"
          >
            <Send className="h-4 w-4" />
            <span>
              {lang === "en" ? "Send Request to Admin" : "ଆଡମିନ୍‌ଙ୍କୁ ଆବେଦନ ପଠାନ୍ତୁ"}
            </span>
          </button>
        </form>

        {/* Live Tracking Cards */}
        <div className="space-y-4 lg:col-span-7">
          <h3 className="font-serif text-lg font-bold text-[#011039]">
            {lang === "en"
              ? `SHG Shipments & Live Tracking (${shgRequests.length})`
              : `SHG ପରିବହନ ଏବଂ ଲାଇଭ୍ ଟ୍ରାକିଂ (${shgRequests.length})`}
          </h3>

          {shgRequests.map((req) => {
            const vehicle = state.vehicles.find(
              (v) => v.id === req.assigned_vehicle_id
            );
            const statusOr = translateStatus(req.status, "or");
            const statusHi = translateStatus(req.status, "hi");
            const transportOdiaSpeech = vehicle
              ? `${req.cargo_details} (${req.weight_kg} କିଲୋ), ${req.pickup_location} ରୁ ${req.drop_location}। ସ୍ଥିତି: ${statusOr}। ଗାଡ଼ି: ${translateVehicleType(vehicle.vehicle_type, "or")} ନମ୍ବର ${vehicle.vehicle_number}। ବର୍ତ୍ତମାନ ସ୍ଥାନ ${vehicle.current_location}, ଆନୁମାନିକ ପହଞ୍ଚିବା ସମୟ ${vehicle.eta}।`
              : `${req.cargo_details} (${req.weight_kg} କିଲୋ), ${req.pickup_location} ରୁ ${req.drop_location}। ସ୍ଥିତି: ${statusOr}। ଆଡମିନ୍ ଗାଡ଼ି ନିୟୋଜିତ କରିବା ପାଇଁ ଅପେକ୍ଷା କରାଯାଉଛି।`;
            const transportHindiSpeech = vehicle
              ? `${req.cargo_details} (${req.weight_kg} किलो), ${req.pickup_location} से ${req.drop_location}। स्थिति: ${statusHi}। वाहन: ${translateVehicleType(vehicle.vehicle_type, "hi")} नंबर ${vehicle.vehicle_number}। वर्तमान स्थान ${vehicle.current_location}, अनुमानित समय ${vehicle.eta}।`
              : `${req.cargo_details} (${req.weight_kg} किलो), ${req.pickup_location} से ${req.drop_location}। स्थिति: ${statusHi}। एडमिन द्वारा वाहन आवंटित किए जाने की प्रतीक्षा है।`;
            const transportEnglishSpeech = vehicle
              ? `${req.cargo_details}, ${req.pickup_location} to ${req.drop_location}. Vehicle ${vehicle.vehicle_number} at ${vehicle.current_location}, ETA ${vehicle.eta}.`
              : `${req.cargo_details}, waiting for vehicle assignment.`;

            return (
              <div
                key={req.id}
                className="rounded-[10px] border border-[#e7e2d0] bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-[11px] font-bold text-[#993300]">
                      #{req.id} • {req.preferred_date}
                    </span>
                    <h4 className="mt-0.5 font-serif text-base font-bold text-[#1c1d1f]">
                      {req.cargo_details} ({req.weight_kg} {translateUnit("kg", lang)})
                    </h4>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#444b4d]">
                      <MapPin className="h-3.5 w-3.5 text-[#993300]" />
                      <span>
                        {req.pickup_location} → {req.drop_location}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <SpeakButton
                      textOr={transportOdiaSpeech}
                      textHi={transportHindiSpeech}
                      textEn={transportEnglishSpeech}
                      compact
                    />
                    <span
                      className={`rounded-full px-2.5 py-1 font-mono text-[10px] font-bold uppercase ${
                        req.status === "delivered"
                          ? "bg-emerald-50 text-[#059669] border border-emerald-200"
                          : req.status === "in_transit"
                            ? "bg-[#011039] text-white"
                            : req.status === "assigned"
                              ? "bg-amber-50 text-[#993300] border border-amber-200"
                              : "bg-slate-100 text-[#444b4d]"
                      }`}
                    >
                      {translateStatus(req.status, lang)}
                    </span>
                  </div>
                </div>

                {vehicle ? (
                  <div className="mt-4 rounded-[8px] border border-[#e7e2d0] bg-[#FFFDEE] p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Navigation className="h-4 w-4 text-[#059669]" />
                        <span className="text-xs font-bold text-[#011039]">
                          {translateVehicleType(vehicle.vehicle_type, lang)} (
                          {vehicle.vehicle_number})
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

                    <div className="mt-3 space-y-1.5">
                      {req.checkpoints.map((cp, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between text-xs"
                        >
                          <span
                            className={`flex items-center gap-1.5 font-semibold ${
                              cp.done ? "text-[#059669]" : "text-[#444b4d]"
                            }`}
                          >
                            {cp.done ? (
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            ) : (
                              <Clock className="h-3.5 w-3.5" />
                            )}
                            {cp.label}
                          </span>
                          <span className="font-mono text-[11px] text-[#444b4d]">
                            {cp.time}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="mt-3 rounded-[6px] border border-dashed border-[#dcd5c0] bg-[#FFFDEE] px-3 py-2 text-xs font-medium text-[#444b4d]">
                    {lang === "en"
                      ? "Waiting for Admin to assign a local transport vehicle..."
                      : "ଆଡମିନ୍ ଗାଡ଼ି ନିୟୋଜିତ କରିବା ପାଇଁ ଅପେକ୍ଷା କରାଯାଉଛି..."}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function ShgMelasPanel({ lang }: { lang: Lang }) {
  const { displayName } = useAuth();
  const { state, applyForMelaStall } = useEcosystemStore();

  const shgName = displayName || "Maa Tarini SHG";
  const activeMelas = state.melas.filter((m) => m.active);

  useEffect(() => {
    if (activeMelas.length === 0) return;
    publishVoiceContext({
      upcomingMelas: activeMelas.slice(0, 3).map((m) => {
        const feeOr = m.stall_fee === 0 ? "ମାଗଣା ଷ୍ଟଲ୍" : `${m.stall_fee} ଟଙ୍କା`;
        return `${m.title_or} (${m.date_range}, ${m.location}, ${feeOr})`;
      }),
      upcomingMelasHi: activeMelas.slice(0, 3).map((m) => {
        const feeHi = m.stall_fee === 0 ? "मुफ़्त स्टॉल" : `${m.stall_fee} रुपये`;
        return `${m.title_en} (${m.date_range}, ${m.location}, ${feeHi})`;
      }),
    });
  }, [activeMelas]);

  return (
    <div className="space-y-6">
      <div className="rounded-[10px] border border-[#e7e2d0] bg-white p-5 shadow-sm">
        <div className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#993300]">
          {lang === "en" ? "EXHIBITIONS & BUYER MEETS" : "ମେଳା ଓ ପ୍ରଦର୍ଶନୀ"}
        </div>
        <h2 className="mt-1 font-serif text-2xl font-bold text-[#011039]">
          {lang === "en"
            ? "Upcoming Melas & Showcases"
            : "ଆଗାମୀ ମେଳା ଓ ପ୍ରଦର୍ଶନୀ"}
        </h2>
        <p className="mt-1 text-xs font-medium text-[#444b4d]">
          {lang === "en"
            ? "Published live by SanghaFlow Admin. Reserve your SHG exhibition stall in 1 tap."
            : "ଆଡମିନ୍ ଦ୍ୱାରା ପ୍ରକାଶିତ ଆଗାମୀ ମେଳା। ୧-କ୍ଲିକ୍ ରେ ଆପଣଙ୍କ SHG ଷ୍ଟଲ୍ ବୁକ୍ କରନ୍ତୁ।"}
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {activeMelas.map((mela) => {
          const isApplied = mela.registered_shgs.includes(shgName);
          const feeSpeechOr =
            mela.stall_fee === 0
              ? "SHG ମାନଙ୍କ ପାଇଁ ଷ୍ଟଲ୍ ସମ୍ପୂର୍ଣ୍ଣ ମାଗଣା ଅଟେ"
              : `ଷ୍ଟଲ୍ ଫି ${mela.stall_fee} ଟଙ୍କା ଅଟେ`;
          const feeSpeechHi =
            mela.stall_fee === 0
              ? "SHG के लिए स्टॉल बिल्कुल मुफ़्त है"
              : `स्टॉल शुल्क ${mela.stall_fee} रुपये है`;
          const melaOdiaSpeech = `${mela.title_or}। ତାରିଖ: ${mela.date_range}। ସ୍ଥାନ: ${mela.location}। ${feeSpeechOr}। ${mela.description_or}`;
          const melaHindiSpeech = `${mela.title_en}। तारीख: ${mela.date_range}। स्थान: ${mela.location}। ${feeSpeechHi}। ${mela.description_en}`;
          const melaEnglishSpeech = `${mela.title_en}, ${mela.date_range} at ${mela.location}.`;
          return (
            <div
              key={mela.id}
              className="flex flex-col justify-between rounded-[10px] border border-[#e7e2d0] bg-white p-5 shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#FFFDEE] border border-[#e7e2d0] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#993300]">
                    <CalendarHeart className="h-3 w-3" />
                    {mela.date_range}
                  </span>
                  <span className="font-mono text-xs font-bold text-[#059669]">
                    {mela.stall_fee === 0
                      ? lang === "en"
                        ? "FREE STALL"
                        : "ମାଗଣା ଷ୍ଟଲ୍"
                      : `₹${mela.stall_fee} / stall`}
                  </span>
                </div>

                <h3 className="mt-3 font-serif text-lg font-bold text-[#011039]">
                  {lang === "en" ? mela.title_en : mela.title_or}
                </h3>
                <div className="mt-1 flex items-center gap-1 text-xs font-semibold text-[#444b4d]">
                  <MapPin className="h-3.5 w-3.5 text-[#993300]" />
                  <span>{mela.location}</span>
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-[#444b4d]">
                  {lang === "en" ? mela.description_en : mela.description_or}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#e7e2d0]">
                <div className="mb-2.5 flex items-center justify-between gap-2 text-[11px] font-semibold text-[#444b4d]">
                  <span>
                    {lang === "en" ? "Registered SHGs:" : "ପଞ୍ଜୀକୃତ SHG:"}{" "}
                    <span className="font-mono font-bold text-[#011039]">
                      {mela.registered_shgs.length}
                    </span>
                  </span>
                  <SpeakButton
                    textOr={melaOdiaSpeech}
                    textHi={melaHindiSpeech}
                    textEn={melaEnglishSpeech}
                    compact
                  />
                </div>
                <button
                  type="button"
                  disabled={isApplied}
                  onClick={() => applyForMelaStall(mela.id, shgName)}
                  className={`inline-flex w-full min-h-[42px] items-center justify-center gap-2 rounded-[6px] px-4 py-2 text-xs font-bold transition ${
                    isApplied
                      ? "border border-emerald-200 bg-emerald-50 text-[#059669] cursor-default"
                      : "bg-[#993300] text-white hover:bg-[#7d2900]"
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>
                    {isApplied
                      ? lang === "en"
                        ? "Stall Applied ✓"
                        : "ଷ୍ଟଲ୍ ଆବେଦନ ହୋଇଛି ✓"
                      : lang === "en"
                        ? "Apply for Stall"
                        : "ଷ୍ଟଲ୍ ପାଇଁ ଆବେଦନ କରନ୍ତୁ"}
                  </span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
