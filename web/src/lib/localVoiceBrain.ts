"use client";

import { fetchForecast } from "./api";
import {
  CANONICAL_PRODUCTS,
  CANONICAL_RAW_MATERIALS,
  getCanonicalConsolidatedPools,
  getCanonicalMaterialBySlug,
  getCanonicalMandiForecast,
  type CanonicalProduct,
} from "./catalog";
import type { Lang } from "./i18n";
import {
  getLiveSystemSnapshot,
  type LiveSystemSnapshot,
} from "./liveSystemContext";
import { loadSchemes, scoreSchemeMatch } from "./schemesData";

export type VoiceNavTab =
  | "plan"
  | "pools"
  | "mandi"
  | "schemes"
  | "transport"
  | "melas";

export function detectVoiceNavigationTab(query: string): VoiceNavTab | null {
  const q = query.toLowerCase();
  const hasNavVerb =
    /(open|show|go to|switch|खोलो|दिखाओ|जाओ|चलो|ଦେଖାଅ|ଖୋଲ|ଯାଅ)/.test(q);
  if (!hasNavVerb) return null;

  if (/(ମଣ୍ଡି|मंडी|mandi|forecast|price)/.test(q)) return "mandi";
  if (/(ଯୋଜନା|योजना|scheme|pmfme|mission shakti)/.test(q)) return "schemes";
  if (/(ପରିବହନ|ଗାଡ଼ି|ट्रांसपोर्ट|गाड़ी|transport|vehicle|truck)/.test(q))
    return "transport";
  if (/(ମେଳା|मेला|mela|stall|exhibition)/.test(q)) return "melas";
  if (/(ବଲ୍କ|ପୁଲ୍|बल्क|पूल|bulk|pool)/.test(q)) return "pools";
  if (/(ମାର୍ଜିନ୍|मार्जिन|प्लान|plan|margin)/.test(q)) return "plan";
  return null;
}

function findMentionedProduct(query: string): CanonicalProduct | null {
  const q = query.toLowerCase();
  if (/(mango|pickle|ଆମ୍ବ|ଆଚାର|आम|अचार)/.test(q)) {
    return CANONICAL_PRODUCTS.find((p) => p.slug === "mango_pickle") ?? null;
  }
  if (/(laddu|लड्डू|लड्डु|ଲଡ଼ୁ|ଲଡୁ)/.test(q)) {
    return CANONICAL_PRODUCTS.find((p) => p.slug === "ragi_laddu") ?? null;
  }
  if (/(cookie|cookies|biscuit|बिस्कुट|ବିସ୍କୁଟ)/.test(q)) {
    return CANONICAL_PRODUCTS.find((p) => p.slug === "millet_cookies") ?? null;
  }
  if (/(ragi|millet|ମାଣ୍ଡିଆ|ରାଗି|रागी)/.test(q)) {
    return CANONICAL_PRODUCTS.find((p) => p.slug === "ragi_laddu") ?? null;
  }
  if (/(badi|बड़ी|बडी|ବଡ଼ି)/.test(q)) {
    return CANONICAL_PRODUCTS.find((p) => p.slug === "badi") ?? null;
  }
  if (/(turmeric|haldi|हल्दी|ହଳଦୀ)/.test(q)) {
    return CANONICAL_PRODUCTS.find((p) => p.slug === "turmeric_powder") ?? null;
  }
  if (/(papad|पापड़|ପାମ୍ପଡ଼|ଉଡ଼ଦ|urad)/.test(q)) {
    return CANONICAL_PRODUCTS.find((p) => p.slug === "urad_papad") ?? null;
  }
  return null;
}

function extractBatchQtyKg(query: string, fallbackKg: number): number {
  const match = query.match(/(\d+(?:\.\d+)?)\s*(?:kg|kilo|किलो|କିଲୋ)/i);
  if (match) {
    const val = Number(match[1]);
    if (Number.isFinite(val) && val > 0 && val <= 10000) return val;
  }
  return fallbackKg > 0 ? fallbackKg : 50;
}

function computeProductWhatIf(product: CanonicalProduct, qtyKg: number) {
  let retailGross = 0;
  let wsGross = 0;
  for (const item of product.bom) {
    const mat = getCanonicalMaterialBySlug(item.material_slug);
    const grossQty = qtyKg * item.qty_per_kg * (1 + item.wastage_pct / 100);
    retailGross += grossQty * mat.retail_price;
    wsGross += grossQty * mat.wholesale_price;
  }
  const packCost = qtyKg * product.packaging_cost_per_kg;
  const totalCost = Math.round(retailGross + packCost);
  const wsTotalCost = Math.round(wsGross + packCost);
  const revenue = Math.round(qtyKg * product.selling_price_per_kg);
  const netProfit = revenue - totalCost;
  const wsProfit = revenue - wsTotalCost;
  const marginPct = revenue > 0 ? (netProfit / revenue) * 100 : 0;
  const uplift = Math.max(0, wsProfit - netProfit);

  return {
    totalCost,
    revenue,
    netProfit,
    marginPct,
    uplift,
    isHealthy: marginPct >= 20,
  };
}

function findMentionedCommodity(query: string, fallbackCommodity: string): string {
  const q = query.toLowerCase();
  if (/(mango|ଆମ୍ବ|आम)/.test(q)) return "Raw Mango (Kancha Amba)";
  if (/(oil|mustard|ସୋରିଷ|ତେଲ|सरसों|तेल)/.test(q)) return "Mustard Oil";
  if (/(ragi|millet|ମାଣ୍ଡିଆ|रागी)/.test(q)) return "Ragi Flour (Mandia)";
  if (/(jaggery|guda|ଗୁଡ଼|गुड़)/.test(q)) return "Jaggery (Guda)";
  if (/(urad|dal|ବିରି|ଡାଲି|उड़द|दाल)/.test(q)) return "Urad Dal (Biri)";
  if (/(turmeric|haldi|ହଳଦୀ|हल्दी)/.test(q)) return "Raw Turmeric (Haldi)";
  if (/(spice|chili|jeera|ମସଲା|ଲୁଣ|मसाला|नमक)/.test(q)) {
    return "Spice & Salt Mix (Jeera-Chili-Salt)";
  }
  return fallbackCommodity || CANONICAL_RAW_MATERIALS[0].mandi_commodity;
}

async function fetchLiveMandiForecastWithTimeout(
  district: string,
  commodity: string,
  effectiveOnline: boolean
) {
  const fallback = getCanonicalMandiForecast("Odisha", district, commodity);
  if (!effectiveOnline) return fallback;

  try {
    const live = await Promise.race([
      fetchForecast({ state: "Odisha", district, commodity }),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 1500)),
    ]);
    return live ?? fallback;
  } catch {
    return fallback;
  }
}

export interface LocalBrainReply {
  reply: string;
  source: "local-ai";
}

export async function askLocalVoiceBrain(
  userQuery: string,
  voiceLang: Lang,
  liveSnapshot?: LiveSystemSnapshot
): Promise<LocalBrainReply> {
  const live = liveSnapshot ?? getLiveSystemSnapshot();
  const q = userQuery.toLowerCase().trim();
  const shg = live.shgName || live.userName || "Maa Tarini SHG";

  // 1. Greetings & Help Menu
  if (
    /(कैसे हो|क्या बोल|क्या कर|मदद|नमस्ते|हेलो|hi|hello|how are you|what can you|help|menu|କେମିତି|କଣ କରି|ନମସ୍କାର|ସାହାଯ୍ୟ)/.test(
      q
    ) ||
    q.length < 3
  ) {
    if (voiceLang === "hi") {
      return {
        source: "local-ai",
        reply: `नमस्ते दीदी! मैं आपकी संघफ़्लो लोकल AI सहायक हूँ। आप मुझसे ${shg} के मुनाफ़े, किसी भी उत्पाद का हिसाब, कच्चे माल (BOM), बल्क पूल बचत, मंडी भाव, सरकारी योजनाओं, गाड़ी ट्रैकिंग या मेलों के बारे में पूछ सकती हैं।`,
      };
    }
    if (voiceLang === "en") {
      return {
        source: "local-ai",
        reply: `Hello! I am your offline-first SanghaFlow AI co-pilot for ${shg}. Ask me about Margin Guard profit, product what-if costs, BOM materials, CLF bulk pools, Mandi AI forecasts, Govt schemes, live transport, vendor orders, or upcoming melas.`,
      };
    }
    return {
      source: "local-ai",
      reply: `ନମସ୍କାର ଦିଦି! ମୁଁ ଆପଣଙ୍କ ସଂଘଫ୍ଲୋ ଲୋକାଲ୍ AI ସହାୟକ। ଆପଣ ${shg} ର ଲାଭ, ଯେକୌଣସି ଉତ୍ପାଦର ହିସାବ, କଞ୍ଚାମାଲ (BOM), ବଲ୍କ ପୁଲ୍ ସଞ୍ଚୟ, ମଣ୍ଡି ଦର, ସରକାରୀ ଯୋଜନା, ଗାଡ଼ି ଟ୍ରାକିଂ କିମ୍ବା ମେଳା ବିଷୟରେ ପଚାରିପାରିବେ।`,
    };
  }

  // 2. Raw Materials / Auto-BOM needed for current batch
  if (
    /(कच्चा माल|सामग्री|bom|raw material|ingredients|କଞ୍ଚାମାଲ|ସାମଗ୍ରୀ)/.test(
      q
    )
  ) {
    const mentionedProd = findMentionedProduct(q);
    if (mentionedProd) {
      const qty = extractBatchQtyKg(q, live.targetQtyKg || 50);
      const list = mentionedProd.bom.map((b) => {
        const mat = getCanonicalMaterialBySlug(b.material_slug);
        const gross = Math.round(qty * b.qty_per_kg * (1 + b.wastage_pct / 100) * 10) / 10;
        const unitLabel =
          voiceLang === "hi"
            ? mat.unit === "L"
              ? "लीटर"
              : "किलो"
            : voiceLang === "or"
              ? mat.unit === "L"
                ? "ଲିଟର"
                : "କିଲୋ"
              : mat.unit;
        const name =
          voiceLang === "hi"
            ? mat.name_hi
            : voiceLang === "or"
              ? mat.name_or
              : mat.name_en;
        return `${name} ${gross} ${unitLabel}`;
      });
      if (voiceLang === "hi") {
        return {
          source: "local-ai",
          reply: `दीदी, ${mentionedProd.name_hi} के ${qty} किलो बैच के लिए आपको चाहिए: ${list.join(", ")}। क्लस्टर बल्क पूल से लेने पर कच्चे माल पर अच्छी बचत होगी।`,
        };
      }
      if (voiceLang === "en") {
        return {
          source: "local-ai",
          reply: `For ${qty} kg of ${mentionedProd.name_en}, you need: ${list.join(", ")} (including preparation wastage).`,
        };
      }
      return {
        source: "local-ai",
        reply: `ଦିଦି, ${mentionedProd.name_or} (${qty} କିଲୋ) ପାଇଁ ଆବଶ୍ୟକ କଞ୍ଚାମାଲ: ${list.join(", ")}। ବଲ୍କ ପୁଲ୍ ରେ କିଣିଲେ ଖର୍ଚ୍ଚ କମିବ।`,
      };
    }

    if (live.bomMaterials.length > 0) {
      if (voiceLang === "hi") {
        const list = live.bomMaterials
          .map((b) => `${b.nameHi} ${b.grossQtyKg} ${b.unit === "L" ? "लीटर" : "किलो"}`)
          .join(", ");
        return {
          source: "local-ai",
          reply: `दीदी, ${live.selectedProductNameHi} के ${live.targetQtyKg} किलो बैच के लिए आपको चाहिए: ${list}। कुल कच्चे माल की लागत ₹${Math.round(live.rawMaterialCostInr)} है।`,
        };
      }
      if (voiceLang === "en") {
        const list = live.bomMaterials
          .map((b) => `${b.nameEn} ${b.grossQtyKg} ${b.unit}`)
          .join(", ");
        return {
          source: "local-ai",
          reply: `For ${live.targetQtyKg} kg of ${live.selectedProductNameEn}, you need: ${list}. Wastage-adjusted raw material cost is ₹${Math.round(live.rawMaterialCostInr)}.`,
        };
      }
      const list = live.bomMaterials
        .map((b) => `${b.nameOr} ${b.grossQtyKg} ${b.unit === "L" ? "ଲିଟର" : "କିଲୋ"}`)
        .join(", ");
      return {
        source: "local-ai",
        reply: `ଦିଦି, ${live.selectedProductNameOr} (${live.targetQtyKg} କିଲୋ) ପାଇଁ ଆବଶ୍ୟକ କଞ୍ଚାମାଲ: ${list}। ମୋଟ କଞ୍ଚାମାଲ ଖର୍ଚ୍ଚ ₹${Math.round(live.rawMaterialCostInr)} ଅଟେ।`,
      };
    }
  }

  // 3. Mandi AI Price Forecast & Buy/Wait Advice (calls FastAPI /predict + /explain when awake)
  if (
    /(मंडी|दाम|भाव|बाजार|अनुमान|mandi|price|forecast|market|rate|ମଣ୍ଡି|ଦର|ଦାମ)/.test(
      q
    )
  ) {
    const commodity = findMentionedCommodity(q, live.activeMandiCommodity);
    const fc = await fetchLiveMandiForecastWithTimeout(
      live.district || "Khordha",
      commodity,
      live.effectiveOnline
    );
    const matInfo = CANONICAL_RAW_MATERIALS.find(
      (m) => m.mandi_commodity === commodity
    );
    const nameHi = matInfo?.name_hi ?? commodity;
    const nameOr = matInfo?.name_or ?? commodity;
    const pctStr = `${fc.pct_change >= 0 ? "+" : ""}${fc.pct_change.toFixed(1)}%`;

    if (voiceLang === "hi") {
      const adviceHi =
        fc.action_signal === "LOCK BULK POOL NOW"
          ? "इसलिए अभी बल्क पूल लॉक करना फायदेमंद रहेगा"
          : "आप अभी प्रतीक्षा कर सकती हैं या सामान्य मात्रा में खरीद सकती हैं";
      return {
        source: "local-ai",
        reply: `दीदी, मंडी AI के अनुसार ${nameHi} का वर्तमान भाव ₹${fc.current_price_per_kg.toFixed(0)} और अगले सप्ताह का अनुमान ₹${fc.predicted_price_per_kg.toFixed(0)} (${pctStr}) है। ${adviceHi}।`,
      };
    }
    if (voiceLang === "en") {
      return {
        source: "local-ai",
        reply: `Mandi AI forecasts ${fc.commodity} moving from ₹${fc.current_price_per_kg.toFixed(0)} to ₹${fc.predicted_price_per_kg.toFixed(0)}/kg (${pctStr}). Recommendation: ${fc.action_signal}.`,
      };
    }
    return {
      source: "local-ai",
      reply: `ଦିଦି, ମଣ୍ଡି AI ଅନୁସାରେ ${nameOr} ର ବର୍ତ୍ତମାନ ଦର ₹${fc.current_price_per_kg.toFixed(0)} ଏବଂ ଆଗାମୀ ସପ୍ତାହରେ ₹${fc.predicted_price_per_kg.toFixed(0)} (${pctStr}) ହୋଇପାରେ। ${fc.explanation_or}`,
    };
  }

  // 4. Transportation, Listed Vehicles & Live Shipment Tracking
  if (
    /(ट्रांसपोर्ट|गाड़ी|गाडी|ट्रक|वाहन|ट्रैक|डिलीवरी|transport|vehicle|truck|van|auto|track|shipment|delivery|ପରିବହନ|ଗାଡ଼ି|ଟ୍ରକ୍|ଟ୍ରାକିଂ)/.test(
      q
    )
  ) {
    const firstVeh = live.vehicles[0];
    const firstReq = live.transportRequests[0];
    if (voiceLang === "hi") {
      if (firstVeh && firstReq) {
        return {
          source: "local-ai",
          reply: `दीदी, अभी ${live.vehicles.length} वाहन और ${live.transportRequests.length} परिवहन अनुरोध सक्रिय हैं। ${firstVeh.vehicleType} (${firstVeh.vehicleNumber}) अभी ${firstVeh.currentLocation} पर है (ETA: ${firstVeh.eta}), और ${firstReq.cargoDetails} की स्थिति ${firstReq.status} है।`,
        };
      }
      if (firstVeh) {
        return {
          source: "local-ai",
          reply: `दीदी, ${live.vehicles.length} वाहन उपलब्ध हैं, जैसे ${firstVeh.vehicleType} (${firstVeh.vehicleNumber}) ${firstVeh.baseDistrict} में ₹${firstVeh.ratePerTrip} प्रति ट्रिप पर।`,
        };
      }
      return {
        source: "local-ai",
        reply: `दीदी, परिवहन टैब से आप नया वाहन बुक कर सकती हैं और लाइव लोकेशन देख सकती हैं।`,
      };
    }
    if (voiceLang === "en") {
      if (firstVeh && firstReq) {
        return {
          source: "local-ai",
          reply: `There are ${live.vehicles.length} vehicles and ${live.transportRequests.length} transport requests. ${firstVeh.vehicleType} (${firstVeh.vehicleNumber}) is at ${firstVeh.currentLocation} (ETA: ${firstVeh.eta}) for ${firstReq.cargoDetails} (${firstReq.status}).`,
        };
      }
      return {
        source: "local-ai",
        reply: `There are ${live.vehicles.length} vehicles listed in the Transport portal ready for dispatch.`,
      };
    }
    if (firstVeh && firstReq) {
      return {
        source: "local-ai",
        reply: `ଦିଦି, ବର୍ତ୍ତମାନ ${live.vehicles.length} ଟି ଗାଡ଼ି ଏବଂ ${live.transportRequests.length} ଟି ପରିବହନ ଅନୁରୋଧ ଅଛି। ${firstVeh.vehicleNumber} ଏବେ ${firstVeh.currentLocation} ରେ ଅଛି (ETA: ${firstVeh.eta}) ଏବଂ ${firstReq.cargoDetails} ର ସ୍ଥିତି ${firstReq.status}।`,
      };
    }
    return {
      source: "local-ai",
      reply: `ଦିଦି, ପରିବହନ ଟ୍ୟାବ୍ ରୁ ଆପଣ ଗାଡ଼ି ବୁକ୍ କରି ଲାଇଭ୍ ଲୋକେସନ୍ ଦେଖିପାରିବେ।`,
    };
  }

  // 5. CLF Bulk Pool Savings & MOQ Status
  if (
    /(बल्क|पूल|थोक|सस्ता|बचत|bulk|pool|moq|wholesale|save|savings|ବଲ୍କ|ପୁଲ୍|ସଞ୍ଚୟ)/.test(
      q
    )
  ) {
    const pools =
      live.bulkPools.length > 0
        ? live.bulkPools
        : getCanonicalConsolidatedPools("All", "2026-11-30").pools.map((p) => ({
            rawMaterialName: p.raw_material_name,
            nameOr: p.raw_material_name,
            nameHi: p.raw_material_name,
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
          }));
    const topTwo = pools.slice(0, 2);
    if (voiceLang === "hi") {
      const desc = topTwo
        .map(
          (p) =>
            `${p.nameHi} (${p.moqProgressPct.toFixed(0)}% पूरा, ₹${p.savingsPerKg}/${p.unit === "L" ? "लीटर" : "किलो"} बचत)`
        )
        .join(" और ");
      return {
        source: "local-ai",
        reply: `दीदी, अभी ${pools.length} सक्रिय CLF बल्क पूल चल रहे हैं: ${desc}। एक साथ जुड़ने से सीधा थोक भाव मिलता है।`,
      };
    }
    if (voiceLang === "en") {
      const desc = topTwo
        .map(
          (p) =>
            `${p.rawMaterialName} (${p.moqProgressPct.toFixed(0)}% of ${p.moqKg} ${p.unit}, saves ₹${p.savingsPerKg}/${p.unit})`
        )
        .join("; ");
      return {
        source: "local-ai",
        reply: `There are ${pools.length} active CLF bulk pools: ${desc}. Joining unlocks wholesale mandi rates.`,
      };
    }
    const desc = topTwo
      .map(
        (p) =>
          `${p.nameOr} (${p.moqProgressPct.toFixed(0)}% ପୂରଣ, ₹${p.savingsPerKg} ସଞ୍ଚୟ)`
      )
      .join(" ଏବଂ ");
    return {
      source: "local-ai",
      reply: `ଦିଦି, ବର୍ତ୍ତମାନ ${pools.length} ଟି ସକ୍ରିୟ ବଲ୍କ ପୁଲ୍ ଅଛି: ${desc}। ମିଳିତ ଭାବେ କିଣିଲେ ପାଇକାରୀ ଦର ମିଳେ।`,
    };
  }

  // 6. Recommended Government Schemes & Subsidies
  if (
    /(योजना|सरकारी|मिशन|लोन|ऋण|सब्सिडी|scheme|mission shakti|pmfme|loan|subsidy|millet|nrlm|ଯୋଜନା|ସରକାରୀ|ଋଣ)/.test(
      q
    )
  ) {
    const scored =
      live.matchedSchemes.length > 0
        ? live.matchedSchemes
        : loadSchemes()
            .filter((s) => s.active)
            .map((s) => {
              const res = scoreSchemeMatch(s, {
                enterprise_category: "mango_pickle",
                member_count: live.memberCount || 12,
                district: live.district || "Khordha",
              });
              return {
                id: s.id,
                titleEn: s.title_en,
                titleOr: s.title_or,
                benefitEn: s.benefit_en,
                benefitOr: s.benefit_or,
                eligibilityEn: s.eligibility_en,
                eligibilityOr: s.eligibility_or,
                scorePct: res.scorePct,
                isRecommended: res.isRecommended,
              };
            })
            .sort((a, b) => b.scorePct - a.scorePct);
    const top = scored.slice(0, 2);
    if (voiceLang === "hi") {
      const names = top.map((s) => `${s.titleEn} (${s.scorePct}% मेल)`).join(" और ");
      return {
        source: "local-ai",
        reply: `दीदी, ${shg} के लिए ${scored.length} सक्रिय सरकारी योजनाएँ उपलब्ध हैं। प्रमुख योजनाएँ: ${names}। मिशन शक्ति से बिना ब्याज ऋण और PMFME से 35% सब्सिडी मिलती है।`,
      };
    }
    if (voiceLang === "en") {
      const names = top.map((s) => `${s.titleEn} (${s.scorePct}% match)`).join(" and ");
      return {
        source: "local-ai",
        reply: `${scored.length} active government schemes are matched for ${shg}. Top matches: ${names}.`,
      };
    }
    const names = top.map((s) => `${s.titleOr} (${s.scorePct}% ମେଳ)`).join(" ଏବଂ ");
    return {
      source: "local-ai",
      reply: `ଦିଦି, ${shg} ପାଇଁ ${scored.length} ଟି ସରକାରୀ ଯୋଜନା ଉପଲବ୍ଧ ଅଛି। ପ୍ରମୁଖ ଯୋଜନା: ${names}।`,
    };
  }

  // 7. Upcoming Melas & Stall Registration
  if (/(मेला|प्रदर्शनी|स्टॉल|mela|stall|exhibition|fair|ମେଳା|ଷ୍ଟଲ୍)/.test(q)) {
    const firstMela = live.melas[0];
    if (firstMela) {
      if (voiceLang === "hi") {
        const applied = firstMela.hasApplied
          ? "आपका स्टॉल पहले से बुक है"
          : "आप 1-क्लिक में आवेदन कर सकती हैं";
        return {
          source: "local-ai",
          reply: `दीदी, आगामी मेला "${firstMela.titleEn}" ${firstMela.dateRange} को ${firstMela.location} में है (शुल्क: ${firstMela.stallFee === 0 ? "मुफ़्त" : `₹${firstMela.stallFee}`})। ${applied}।`,
        };
      }
      if (voiceLang === "en") {
        return {
          source: "local-ai",
          reply: `Upcoming mela "${firstMela.titleEn}" is on ${firstMela.dateRange} at ${firstMela.location} (${firstMela.stallFee === 0 ? "FREE stall" : `₹${firstMela.stallFee}`}). Registration status: ${firstMela.hasApplied ? "Applied" : "Not applied yet"}.`,
        };
      }
      const appliedOr = firstMela.hasApplied
        ? "ଆପଣଙ୍କ ଷ୍ଟଲ୍ ଆବେଦନ ହୋଇସାରିଛି"
        : "ଆପଣ ୧-କ୍ଲିକ୍ ରେ ଆବେଦନ କରିପାରିବେ";
      return {
        source: "local-ai",
        reply: `ଦିଦି, ଆଗାମୀ "${firstMela.titleOr}" ${firstMela.dateRange} ରେ ${firstMela.location} ଠାରେ ହେବ (${firstMela.stallFee === 0 ? "ମାଗଣା ଷ୍ଟଲ୍" : `₹${firstMela.stallFee}`})। ${appliedOr}।`,
      };
    }
  }

  // 8. Vendor B2B Orders, SHG Inventory & Offline Queue
  if (
    /(ऑर्डर|व्यापारी|स्टॉक|ऑफलाइन|सिंक|order|vendor|inventory|stock|offline|sync|ଅର୍ଡର|ବ୍ୟବସାୟୀ|ଅଫଲାଇନ୍)/.test(
      q
    )
  ) {
    if (voiceLang === "hi") {
      return {
        source: "local-ai",
        reply: `दीदी, अभी ${live.vendorOrders.length} व्यापारी B2B ऑर्डर सक्रिय हैं, ${live.shgInventory.length} उत्पाद इन्वेंटरी में सूचीबद्ध हैं, और ऑफ़लाइन सिंक कतार में ${live.pendingOfflinePlansCount} योजनाएँ हैं।`,
      };
    }
    if (voiceLang === "en") {
      return {
        source: "local-ai",
        reply: `There are ${live.vendorOrders.length} active B2B vendor orders, ${live.shgInventory.length} SHG inventory listings, and ${live.pendingOfflinePlansCount} pending plans in the offline sync queue.`,
      };
    }
    return {
      source: "local-ai",
      reply: `ଦିଦି, ବର୍ତ୍ତମାନ ${live.vendorOrders.length} ଟି ବ୍ୟବସାୟୀ ଅର୍ଡର, ${live.shgInventory.length} ଟି ଷ୍ଟକ୍ ତାଲିକା ଏବଂ ଅଫଲାଇନ୍ ସିଙ୍କ୍ ରେ ${live.pendingOfflinePlansCount} ଟି ଯୋଜନା ଅଛି।`,
    };
  }

  // 9. Current Profit / Margin / Cost + Product-Specific What-If Calculation
  const mentionedProduct = findMentionedProduct(q);
  if (
    mentionedProduct ||
    /(लाभ|मुनाफा|मुनाफ़ा|मार्जिन|खर्च|कमाई|profit|margin|cost|revenue|loss|ଲାଭ|ମାର୍ଜିନ୍|ଖର୍ଚ୍ଚ|ଆୟ)/.test(
      q
    )
  ) {
    if (mentionedProduct) {
      const qty = extractBatchQtyKg(q, live.targetQtyKg || 50);
      const calc = computeProductWhatIf(mentionedProduct, qty);
      if (voiceLang === "hi") {
        return {
          source: "local-ai",
          reply: `दीदी, ${mentionedProduct.name_hi} (${qty} किलो) बनाने में कुल खर्च ₹${calc.totalCost} और अनुमानित आय ₹${calc.revenue} होगी। इसमें शुद्ध मुनाफ़ा ₹${calc.netProfit} (${calc.marginPct.toFixed(1)}% मार्जिन) है, और बल्क पूल से ₹${calc.uplift} अतिरिक्त लाभ मिलेगा।`,
        };
      }
      if (voiceLang === "en") {
        return {
          source: "local-ai",
          reply: `For ${qty} kg of ${mentionedProduct.name_en}, total cost is ₹${calc.totalCost}, expected revenue is ₹${calc.revenue}, and net profit is ₹${calc.netProfit} (${calc.marginPct.toFixed(1)}% margin). Joining the bulk pool adds +₹${calc.uplift}.`,
        };
      }
      return {
        source: "local-ai",
        reply: `ଦିଦି, ${mentionedProduct.name_or} (${qty} କିଲୋ) ପାଇଁ ମୋଟ ଖର୍ଚ୍ଚ ₹${calc.totalCost}, ଆନୁମାନିକ ଆୟ ₹${calc.revenue} ଏବଂ ଶୁଦ୍ଧ ଲାଭ ₹${calc.netProfit} (${calc.marginPct.toFixed(1)}%)। ବଲ୍କ ପୁଲ୍ ରେ କିଣିଲେ ଅତିରିକ୍ତ ₹${calc.uplift} ଲାଭ ମିଳିବ।`,
      };
    }

    const profit = Math.round(live.netProfitInr);
    const cost = Math.round(live.totalCostInr);
    const rev = Math.round(live.revenueInr);
    const uplift = Math.round(live.wholesaleUpliftInr);
    const pct = live.netMarginPct.toFixed(1);
    if (voiceLang === "hi") {
      return {
        source: "local-ai",
        reply: `दीदी, ${live.selectedProductNameHi} (${live.targetQtyKg} किलो) के लिए कुल खर्च ₹${cost}, अनुमानित आय ₹${rev} और शुद्ध मुनाफ़ा ₹${profit} (${pct}% मार्जिन) है। बल्क पूल से खरीदने पर ₹${uplift} अतिरिक्त लाभ होगा।`,
      };
    }
    if (voiceLang === "en") {
      return {
        source: "local-ai",
        reply: `For ${live.targetQtyKg} kg of ${live.selectedProductNameEn}, total cost is ₹${cost}, revenue is ₹${rev}, and net profit is ₹${profit} (${pct}% margin, ${live.marginStatus}). Bulk pool adds +₹${uplift}.`,
      };
    }
    return {
      source: "local-ai",
      reply: `ଦିଦି, ${live.selectedProductNameOr} (${live.targetQtyKg} କିଲୋ) ପାଇଁ ମୋଟ ଖର୍ଚ୍ଚ ₹${cost}, ଆୟ ₹${rev} ଏବଂ ଶୁଦ୍ଧ ଲାଭ ₹${profit} (${pct}%) ଅଟେ। ବଲ୍କ ପୁଲ୍ ରେ କିଣିଲେ ଅତିରିକ୍ତ ₹${uplift} ଅଧିକ ଲାଭ ମିଳିବ।`,
    };
  }

  // Fallback contextual summary
  if (voiceLang === "hi") {
    return {
      source: "local-ai",
      reply: `दीदी, अभी ${shg} के लिए ${live.selectedProductNameHi} (${live.targetQtyKg} किलो) पर ₹${Math.round(live.netProfitInr)} मुनाफ़ा दिख रहा है। आप किसी भी उत्पाद का लाभ, बल्क पूल, मंडी भाव, योजना, गाड़ी या मेले के बारे में पूछ सकती हैं।`,
    };
  }
  if (voiceLang === "en") {
    return {
      source: "local-ai",
      reply: `Right now ${shg} has ${live.selectedProductNameEn} (${live.targetQtyKg} kg) selected with ₹${Math.round(live.netProfitInr)} net profit. Ask me about any product's profit, BOM, bulk pools, Mandi AI, Govt schemes, transport, or melas.`,
    };
  }
  return {
    source: "local-ai",
    reply: `ଦିଦି, ବର୍ତ୍ତମାନ ${shg} ପାଇଁ ${live.selectedProductNameOr} (${live.targetQtyKg} କିଲୋ) ରେ ₹${Math.round(live.netProfitInr)} ଲାଭ ଦେଖାଉଛି। ଆପଣ ଯେକୌଣସି ଉତ୍ପାଦ, ବଲ୍କ ପୁଲ୍, ମଣ୍ଡି ଦର, ଯୋଜନା କିମ୍ବା ପରିବହନ ବିଷୟରେ ପଚାରିପାରିବେ।`,
  };
}
