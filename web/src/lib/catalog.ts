import type { Lang } from "./i18n";
import type {
  BulkPool,
  BulkPoolSummary,
  ForecastResponse,
  Product,
  SHG,
} from "./types";

export type CanonicalMaterialSlug =
  | "raw_mango"
  | "mustard_oil"
  | "ragi_flour"
  | "jaggery"
  | "urad_dal"
  | "raw_turmeric"
  | "spice_salt_mix";

export interface CanonicalProduct {
  id: string;
  slug:
    | "mango_pickle"
    | "ragi_laddu"
    | "millet_cookies"
    | "badi"
    | "turmeric_powder"
    | "urad_papad";
  name_en: string;
  name_or: string;
  name_hi: string;
  category: string;
  unit: string;
  selling_price_per_kg: number;
  packaging_cost_per_kg: number;
  image: string;
  default_shg: string;
  default_district: string;
  bom: {
    material_slug: CanonicalMaterialSlug;
    qty_per_kg: number;
    wastage_pct: number;
  }[];
}

export interface CanonicalRawMaterial {
  id: string;
  slug: CanonicalMaterialSlug;
  name_en: string;
  name_or: string;
  name_hi: string;
  unit: string;
  retail_price: number;
  wholesale_price: number;
  moq_kg: number;
  image: string;
  mandi_commodity: string;
  mandi_current_price: number;
  mandi_predicted_price: number;
  mandi_hubs: string[];
  mandi_reasons_en: [string, string];
  mandi_advice_en: string;
  mandi_advice_or: string;
}

export const CANONICAL_RAW_MATERIALS: CanonicalRawMaterial[] = [
  {
    id: "mat-raw-mango",
    slug: "raw_mango",
    name_en: "Raw Mango (Kancha Amba)",
    name_or: "କଞ୍ଚା ଆମ୍ବ",
    name_hi: "कच्चा आम",
    unit: "kg",
    retail_price: 54,
    wholesale_price: 42,
    moq_kg: 400,
    image: "/art/raw_mango.png",
    mandi_commodity: "Raw Mango (Kancha Amba)",
    mandi_current_price: 52,
    mandi_predicted_price: 61,
    mandi_hubs: ["Dhenkanal Mandi", "Khordha Haat", "Angul Fruit Hub"],
    mandi_reasons_en: [
      "Late-season orchard arrivals are tightening across Khordha & Dhenkanal.",
      "Summer pickle batch demand from CLF clusters is up 24% week-on-week.",
    ],
    mandi_advice_en:
      "Raw Mango prices are projected to rise ~17% next week. Lock your cluster bulk pool at ₹42/kg today to protect pickle margins.",
    mandi_advice_or:
      "ଆସନ୍ତା ସପ୍ତାହରେ କଞ୍ଚା ଆମ୍ବ ଦର ~୧୭% ବଢ଼ିପାରେ। ଆଜି ₹୪୨/କିଲୋ ଦରରେ ବଲ୍କ ପୁଲ୍ ଲକ୍ କରନ୍ତୁ।",
  },
  {
    id: "mat-mustard-oil",
    slug: "mustard_oil",
    name_en: "Mustard Oil",
    name_or: "ସୋରିଷ ତେଲ",
    name_hi: "सरसों का तेल",
    unit: "L",
    retail_price: 158,
    wholesale_price: 136,
    moq_kg: 300,
    image: "/art/mustard_oil.png",
    mandi_commodity: "Mustard Oil",
    mandi_current_price: 156,
    mandi_predicted_price: 164,
    mandi_hubs: ["Cuttack Malgodown", "Balasore Oil Mill", "Khordha Mandi"],
    mandi_reasons_en: [
      "Edible oil wholesale freight rates increased slightly from northern mills.",
      "High pickle & papad preparation volume across coastal Odisha.",
    ],
    mandi_advice_en:
      "Mustard Oil shows a +5% upward trend. Pooling 300L+ unlocks ₹136/L mill-gate pricing.",
    mandi_advice_or:
      "ସୋରିଷ ତେଲ ଦର +୫% ବଢ଼ିବାର ସମ୍ଭାବନା ଅଛି। ୩୦୦ ଲିଟର ପୁଲ୍ କଲେ ₹୧୩୬/ଲିଟର ମିଳିବ।",
  },
  {
    id: "mat-ragi-flour",
    slug: "ragi_flour",
    name_en: "Ragi Flour (Mandia)",
    name_or: "ମାଣ୍ଡିଆ ଚୂନା",
    name_hi: "रागी आटा",
    unit: "kg",
    retail_price: 48,
    wholesale_price: 38,
    moq_kg: 500,
    image: "/art/millet.webp",
    mandi_commodity: "Ragi Flour (Mandia)",
    mandi_current_price: 46,
    mandi_predicted_price: 44,
    mandi_hubs: ["Koraput Millet Hub", "Rayagada Mandi", "Bhubaneswar Unit-1"],
    mandi_reasons_en: [
      "Fresh Odisha Millet Mission harvest arrivals from Koraput & Rayagada.",
      "Steady institutional demand from ICDS & school nutrition programs.",
    ],
    mandi_advice_en:
      "Ragi Flour supply is strong and prices may soften by ~4%. Great window to stock up via CLF bulk pools at ₹38/kg.",
    mandi_advice_or:
      "କୋରାପୁଟରୁ ନୂଆ ମାଣ୍ଡିଆ ଆସୁଥିବାରୁ ଦର ~୪% କମିପାରେ। ₹୩୮/କିଲୋ ରେ ବଲ୍କ କିଣିବା ପାଇଁ ଉତ୍ତମ ସମୟ।",
  },
  {
    id: "mat-jaggery",
    slug: "jaggery",
    name_en: "Jaggery (Guda)",
    name_or: "ଗୁଡ଼",
    name_hi: "गुड़",
    unit: "kg",
    retail_price: 62,
    wholesale_price: 49,
    moq_kg: 350,
    image: "/art/jaggery.png",
    mandi_commodity: "Jaggery (Guda)",
    mandi_current_price: 60,
    mandi_predicted_price: 65,
    mandi_hubs: ["Nayagarh Sugar Hub", "Aska Mandi", "Puri Wholesale"],
    mandi_reasons_en: [
      "Festival & millet-laddu batch orders are lifting Nayagarh jaggery demand.",
      "Lower sugarcane crushing volume in the current fortnight.",
    ],
    mandi_advice_en:
      "Jaggery is trending +8% higher. Join the 350 kg CLF pool to lock ₹49/kg.",
    mandi_advice_or:
      "ଗୁଡ଼ ଦର +୮% ବଢ଼ିପାରେ। ୩୫୦ କିଲୋ ବଲ୍କ ପୁଲ୍ ରେ ₹୪୯/କିଲୋ ଦର ନିଶ୍ଚିତ କରନ୍ତୁ।",
  },
  {
    id: "mat-urad-dal",
    slug: "urad_dal",
    name_en: "Urad Dal (Biri)",
    name_or: "ବିରି ଡାଲି",
    name_hi: "उड़द दाल",
    unit: "kg",
    retail_price: 118,
    wholesale_price: 96,
    moq_kg: 450,
    image: "/art/urad_dal.png",
    mandi_commodity: "Urad Dal (Biri)",
    mandi_current_price: 116,
    mandi_predicted_price: 122,
    mandi_hubs: ["Cuttack Malgodown", "Ganjam Pulse Hub", "Sambalpur Mandi"],
    mandi_reasons_en: [
      "Strong winter Badi & Papad production across Cuttack and Pipili SHGs.",
      "Inter-state pulse stock movement slowed slightly due to transport demand.",
    ],
    mandi_advice_en:
      "Urad Dal may rise ₹6/kg next week. Bulk pooling saves ₹22/kg for Badi & Papad SHGs.",
    mandi_advice_or:
      "ବିରି ଡାଲି ଆସନ୍ତା ସପ୍ତାହରେ ₹୬/କିଲୋ ବଢ଼ିପାରେ। ବଲ୍କ ପୁଲ୍ କଲେ ₹୨୨/କିଲୋ ସଞ୍ଚୟ ହେବ।",
  },
  {
    id: "mat-raw-turmeric",
    slug: "raw_turmeric",
    name_en: "Raw Turmeric (Haldi)",
    name_or: "କଞ୍ଚା ହଳଦୀ",
    name_hi: "कच्ची हल्दी",
    unit: "kg",
    retail_price: 94,
    wholesale_price: 76,
    moq_kg: 400,
    image: "/art/turmeric.png",
    mandi_commodity: "Raw Turmeric (Haldi)",
    mandi_current_price: 92,
    mandi_predicted_price: 99,
    mandi_hubs: ["Kandhamal Phulbani Hub", "Bhubaneswar Mandi", "Berhampur"],
    mandi_reasons_en: [
      "GI-tagged Kandhamal turmeric export & retail demand remains elevated.",
      "Drying & curing batches take 10–14 days, tightening immediate spot supply.",
    ],
    mandi_advice_en:
      "Kandhamal Turmeric is expected to climb +7.6%. Lock your cluster pool at ₹76/kg.",
    mandi_advice_or:
      "କନ୍ଧମାଳ ହଳଦୀ ଦର +୭.୬% ବଢ଼ିପାରେ। ₹୭୬/କିଲୋ ରେ ବଲ୍କ ପୁଲ୍ ଲକ୍ କରନ୍ତୁ।",
  },
  {
    id: "mat-spice-salt-mix",
    slug: "spice_salt_mix",
    name_en: "Spice & Salt Mix (Jeera-Chili-Salt)",
    name_or: "ମସଲା ଓ ଲୁଣ ମିଶ୍ରଣ",
    name_hi: "मसाला और नमक मिश्रण",
    unit: "kg",
    retail_price: 135,
    wholesale_price: 108,
    moq_kg: 250,
    image: "/art/spices.webp",
    mandi_commodity: "Spice & Salt Mix (Jeera-Chili-Salt)",
    mandi_current_price: 132,
    mandi_predicted_price: 136,
    mandi_hubs: ["Cuttack Malgodown", "Balasore Spice Hub", "Khordha"],
    mandi_reasons_en: [
      "Dry chili & cumin wholesale rates are steady with mild upward pressure.",
      "Combined SHG pickle & papad orders increase spice mix turnover.",
    ],
    mandi_advice_en:
      "Spice & Salt Mix is relatively stable (+3%). Pooling 250 kg saves ₹27/kg over retail.",
    mandi_advice_or:
      "ମସଲା ଓ ଲୁଣ ଦର ସ୍ଥିର (+୩%) ଅଛି। ୨୫୦ କିଲୋ ପୁଲ୍ କଲେ ₹୨୭/କିଲୋ ସଞ୍ଚୟ ହେବ।",
  },
];

export const CANONICAL_PRODUCTS: CanonicalProduct[] = [
  {
    id: "prod-mango-pickle",
    slug: "mango_pickle",
    name_en: "Mango Pickle",
    name_or: "ଆମ୍ବ ଆଚାର",
    name_hi: "आम का अचार",
    category: "Pickles & Preserves",
    unit: "kg",
    selling_price_per_kg: 190,
    packaging_cost_per_kg: 14,
    image: "/art/pickle.webp",
    default_shg: "Maa Tarini SHG",
    default_district: "Khordha",
    bom: [
      { material_slug: "raw_mango", qty_per_kg: 0.72, wastage_pct: 6 },
      { material_slug: "mustard_oil", qty_per_kg: 0.24, wastage_pct: 2 },
      { material_slug: "spice_salt_mix", qty_per_kg: 0.14, wastage_pct: 3 },
    ],
  },
  {
    id: "prod-ragi-laddu",
    slug: "ragi_laddu",
    name_en: "Ragi Laddu",
    name_or: "ମାଣ୍ଡିଆ ଲଡ଼ୁ",
    name_hi: "रागी लड्डू",
    category: "Millet Nutrition",
    unit: "kg",
    selling_price_per_kg: 240,
    packaging_cost_per_kg: 16,
    image: "/art/millet.webp",
    default_shg: "Maa Mangala SHG",
    default_district: "Puri",
    bom: [
      { material_slug: "ragi_flour", qty_per_kg: 0.58, wastage_pct: 4 },
      { material_slug: "jaggery", qty_per_kg: 0.36, wastage_pct: 3 },
      { material_slug: "spice_salt_mix", qty_per_kg: 0.06, wastage_pct: 2 },
    ],
  },
  {
    id: "prod-millet-cookies",
    slug: "millet_cookies",
    name_en: "Millet Cookies",
    name_or: "ମାଣ୍ଡିଆ ବିସ୍କୁଟ",
    name_hi: "रागी बिस्कुट",
    category: "Millet Nutrition",
    unit: "kg",
    selling_price_per_kg: 260,
    packaging_cost_per_kg: 18,
    image: "/art/millet_cookies.png",
    default_shg: "Subhadra Millet SHG",
    default_district: "Pipili",
    bom: [
      { material_slug: "ragi_flour", qty_per_kg: 0.62, wastage_pct: 4 },
      { material_slug: "jaggery", qty_per_kg: 0.28, wastage_pct: 3 },
      { material_slug: "mustard_oil", qty_per_kg: 0.12, wastage_pct: 2 },
    ],
  },
  {
    id: "prod-badi",
    slug: "badi",
    name_en: "Badi",
    name_or: "ବଡ଼ି",
    name_hi: "बड़ी",
    category: "Spices & Badi",
    unit: "kg",
    selling_price_per_kg: 175,
    packaging_cost_per_kg: 12,
    image: "/art/spices.webp",
    default_shg: "Maa Samaleswari SHG",
    default_district: "Cuttack",
    bom: [
      { material_slug: "urad_dal", qty_per_kg: 0.85, wastage_pct: 5 },
      { material_slug: "spice_salt_mix", qty_per_kg: 0.1, wastage_pct: 2 },
    ],
  },
  {
    id: "prod-turmeric-powder",
    slug: "turmeric_powder",
    name_en: "Turmeric Powder",
    name_or: "ହଳଦୀ ଗୁଣ୍ଡ",
    name_hi: "हल्दी पाउडर",
    category: "Spices & Badi",
    unit: "kg",
    selling_price_per_kg: 220,
    packaging_cost_per_kg: 14,
    image: "/art/turmeric.png",
    default_shg: "Maa Santoshi SHG",
    default_district: "Khordha",
    bom: [{ material_slug: "raw_turmeric", qty_per_kg: 1.15, wastage_pct: 8 }],
  },
  {
    id: "prod-urad-papad",
    slug: "urad_papad",
    name_en: "Urad Papad",
    name_or: "ବିରି ପାମ୍ପଡ଼",
    name_hi: "उड़द पापड़",
    category: "Spices & Badi",
    unit: "kg",
    selling_price_per_kg: 210,
    packaging_cost_per_kg: 14,
    image: "/art/papad.png",
    default_shg: "Maa Tarini SHG",
    default_district: "Khordha",
    bom: [
      { material_slug: "urad_dal", qty_per_kg: 0.78, wastage_pct: 5 },
      { material_slug: "spice_salt_mix", qty_per_kg: 0.15, wastage_pct: 2 },
      { material_slug: "mustard_oil", qty_per_kg: 0.05, wastage_pct: 2 },
    ],
  },
];

export const FALLBACK_SHGS: SHG[] = [
  {
    id: "shg-1",
    name: "Maa Tarini SHG",
    cluster_block: "Khordha",
    district: "Khordha",
    state: "Odisha",
    member_count: 14,
    contact_phone: "+91 94370 11001",
    created_at: "2026-01-10T00:00:00Z",
  },
  {
    id: "shg-2",
    name: "Maa Mangala SHG",
    cluster_block: "Puri",
    district: "Puri",
    state: "Odisha",
    member_count: 16,
    contact_phone: "+91 94370 11002",
    created_at: "2026-01-12T00:00:00Z",
  },
  {
    id: "shg-3",
    name: "Subhadra Millet SHG",
    cluster_block: "Pipili",
    district: "Puri",
    state: "Odisha",
    member_count: 12,
    contact_phone: "+91 94370 11003",
    created_at: "2026-01-15T00:00:00Z",
  },
  {
    id: "shg-4",
    name: "Maa Samaleswari SHG",
    cluster_block: "Cuttack",
    district: "Cuttack",
    state: "Odisha",
    member_count: 18,
    contact_phone: "+91 94370 11004",
    created_at: "2026-01-18T00:00:00Z",
  },
];

export function getCanonicalMaterialBySlug(
  slug: CanonicalMaterialSlug
): CanonicalRawMaterial {
  return (
    CANONICAL_RAW_MATERIALS.find((m) => m.slug === slug) ??
    CANONICAL_RAW_MATERIALS[0]
  );
}

export function getCanonicalProductArt(nameOrSlug: string): string {
  const lower = nameOrSlug.toLowerCase();
  const exact = CANONICAL_PRODUCTS.find(
    (p) =>
      p.slug === lower ||
      p.name_en.toLowerCase() === lower ||
      p.id.toLowerCase() === lower
  );
  if (exact) return exact.image;
  if (lower.includes("cookie")) return "/art/millet_cookies.png";
  if (lower.includes("ragi") || lower.includes("laddu") || lower.includes("millet")) {
    return "/art/millet.webp";
  }
  if (lower.includes("turmeric") || lower.includes("haldi")) return "/art/turmeric.png";
  if (lower.includes("papad")) return "/art/papad.png";
  if (lower.includes("badi") || lower.includes("spice")) return "/art/spices.webp";
  return "/art/pickle.webp";
}

export function getCanonicalMaterialArt(nameOrSlug: string): string {
  const lower = nameOrSlug.toLowerCase();
  const exact = CANONICAL_RAW_MATERIALS.find(
    (m) =>
      m.slug === lower ||
      m.name_en.toLowerCase() === lower ||
      m.mandi_commodity.toLowerCase() === lower ||
      m.id.toLowerCase() === lower
  );
  if (exact) return exact.image;
  if (lower.includes("mango") || lower.includes("amba")) return "/art/raw_mango.png";
  if (lower.includes("oil")) return "/art/mustard_oil.png";
  if (lower.includes("ragi") || lower.includes("mandia")) return "/art/millet.webp";
  if (lower.includes("jaggery") || lower.includes("guda")) return "/art/jaggery.png";
  if (lower.includes("urad") || lower.includes("biri") || lower.includes("dal")) {
    return "/art/urad_dal.png";
  }
  if (lower.includes("turmeric") || lower.includes("haldi")) return "/art/turmeric.png";
  return "/art/spices.webp";
}

export function getLocalizedProductName(
  nameEn: string,
  lang: Lang
): string {
  if (lang === "en") return nameEn;
  const lower = nameEn.toLowerCase();
  const match = CANONICAL_PRODUCTS.find(
    (p) =>
      p.name_en.toLowerCase() === lower ||
      p.slug === lower ||
      lower.includes(p.name_en.toLowerCase())
  );
  if (!match) return nameEn;
  return lang === "hi" ? match.name_hi : match.name_or;
}

export function getLocalizedMaterialName(
  nameEn: string,
  lang: Lang
): string {
  if (lang === "en") return nameEn;
  const lower = nameEn.toLowerCase();
  const match = CANONICAL_RAW_MATERIALS.find(
    (m) =>
      m.name_en.toLowerCase() === lower ||
      m.mandi_commodity.toLowerCase() === lower ||
      m.slug === lower
  );
  if (!match) return nameEn;
  return lang === "hi" ? match.name_hi : match.name_or;
}

export function getLocalizedCategory(
  categoryEn: string,
  lang: Lang
): string {
  if (lang === "en") return categoryEn;
  if (lang === "hi") {
    const hiMap: Record<string, string> = {
      "Pickles & Preserves": "अचार और संरक्षित खाद्य",
      "Millet Nutrition": "रागी / श्रीअन्न पोषण",
      "Spices & Badi": "मसाले और बड़ी",
      "Handloom & Crafts": "हथकरघा और शिल्प",
    };
    return hiMap[categoryEn] ?? categoryEn;
  }
  const map: Record<string, string> = {
    "Pickles & Preserves": "ଆଚାର ଓ ସଂରକ୍ଷିତ ଖାଦ୍ୟ",
    "Millet Nutrition": "ମାଣ୍ଡିଆ ପୋଷଣ",
    "Spices & Badi": "ମସଲା ଓ ବଡ଼ି",
    "Handloom & Crafts": "ହସ୍ତତନ୍ତ ଓ ଶିଳ୍ପ",
  };
  return map[categoryEn] ?? categoryEn;
}

export function getCanonicalProductsAsApiProducts(): Product[] {
  return CANONICAL_PRODUCTS.map((p) => ({
    id: p.id,
    name: p.name_en,
    category: p.category,
    selling_price_per_kg: p.selling_price_per_kg,
    packaging_cost_per_kg: p.packaging_cost_per_kg,
    unit: p.unit,
    bom_items: p.bom.map((b, idx) => {
      const mat = getCanonicalMaterialBySlug(b.material_slug);
      return {
        id: `${p.id}-bom-${idx}`,
        raw_material_id: mat.id,
        raw_material_name: mat.name_en,
        unit: mat.unit,
        qty_per_kg_product: b.qty_per_kg,
        wastage_pct: b.wastage_pct,
        retail_price_per_kg: mat.retail_price,
        wholesale_price_per_kg: mat.wholesale_price,
      };
    }),
  }));
}

export function getCanonicalConsolidatedPools(
  clusterFilter = "All",
  targetWeek = "2026-12-14"
): { pools: BulkPool[]; summary: BulkPoolSummary } {
  const clusterStats: Record<
    CanonicalMaterialSlug,
    { qty: number; shgs: number }
  > = {
    raw_mango: { qty: 430, shgs: 14 },
    mustard_oil: { qty: 260, shgs: 11 },
    ragi_flour: { qty: 540, shgs: 16 },
    jaggery: { qty: 310, shgs: 10 },
    urad_dal: { qty: 470, shgs: 15 },
    raw_turmeric: { qty: 350, shgs: 9 },
    spice_salt_mix: { qty: 265, shgs: 12 },
  };

  const scale = clusterFilter === "All" ? 1 : 0.35;

  const pools: BulkPool[] = CANONICAL_RAW_MATERIALS.map((mat) => {
    const base = clusterStats[mat.slug];
    const totalQty = Math.round(base.qty * scale);
    const moq = Math.round(mat.moq_kg * scale);
    const shgCount = Math.max(2, Math.round(base.shgs * scale));
    const moqMet = totalQty >= moq;
    const progressPct = Math.min(
      100,
      Math.round((totalQty / Math.max(1, moq)) * 100)
    );
    const unitSavings = mat.retail_price - mat.wholesale_price;
    const estSavings = moqMet ? Math.round(totalQty * unitSavings) : 0;
    const potSavings = Math.round(moq * unitSavings);

    return {
      id: `pool-${clusterFilter.toLowerCase()}-${mat.slug}`,
      cluster_block: clusterFilter === "All" ? "All Odisha CLFs" : clusterFilter,
      raw_material_id: mat.id,
      raw_material_name: mat.name_en,
      unit: mat.unit,
      target_week: targetWeek,
      total_qty_kg: totalQty,
      moq_kg: moq,
      moq_reached: moqMet,
      moq_progress_pct: progressPct,
      retail_price_per_kg: mat.retail_price,
      wholesale_price_per_kg: mat.wholesale_price,
      estimated_savings_inr: estSavings,
      potential_savings_inr: potSavings,
      contributing_shg_count: shgCount,
      status: moqMet ? "MOQ_UNLOCKED" : progressPct >= 75 ? "NEAR_MOQ" : "COLLECTING",
      updated_at: new Date().toISOString(),
    };
  });

  const summary: BulkPoolSummary = {
    total_pools: pools.length,
    moq_unlocked_count: pools.filter((p) => p.moq_reached).length,
    near_moq_count: pools.filter((p) => !p.moq_reached && p.moq_progress_pct >= 75)
      .length,
    collecting_count: pools.filter((p) => p.moq_progress_pct < 75).length,
    total_retail_cost_inr: pools.reduce(
      (s, p) => s + p.total_qty_kg * p.retail_price_per_kg,
      0
    ),
    total_pooled_cost_inr: pools.reduce(
      (s, p) =>
        s +
        p.total_qty_kg *
          (p.moq_reached ? p.wholesale_price_per_kg : p.retail_price_per_kg),
      0
    ),
    total_estimated_savings_inr: pools.reduce(
      (s, p) => s + p.estimated_savings_inr,
      0
    ),
    total_potential_savings_inr: pools.reduce(
      (s, p) => s + p.potential_savings_inr,
      0
    ),
  };

  return { pools, summary };
}

export function getCanonicalMandiForecast(
  stateName: string,
  districtName: string,
  commodityName: string
): ForecastResponse {
  const mat =
    CANONICAL_RAW_MATERIALS.find(
      (m) =>
        m.mandi_commodity.toLowerCase() === commodityName.toLowerCase() ||
        m.name_en.toLowerCase() === commodityName.toLowerCase()
    ) ?? CANONICAL_RAW_MATERIALS[0];

  const pctChange =
    Math.round(
      ((mat.mandi_predicted_price - mat.mandi_current_price) /
        mat.mandi_current_price) *
        1000
    ) / 10;

  const actionSignal: ForecastResponse["action_signal"] =
    pctChange >= 4
      ? "LOCK BULK POOL NOW"
      : pctChange <= -2
        ? "WAIT / BUY NORMAL"
        : "STABLE — STANDARD POOL";

  return {
    state: stateName || "Odisha",
    district: districtName || "Khordha",
    requested_district: districtName || "Khordha",
    district_fallback_used: false,
    commodity: mat.mandi_commodity,
    last_week: "2026-12-07",
    current_price_per_kg: mat.mandi_current_price,
    predicted_price_per_kg: mat.mandi_predicted_price,
    pct_change: pctChange,
    action_signal: actionSignal,
    top_drivers: [
      {
        feature: "seasonal_arrival_index",
        label: mat.mandi_reasons_en[0],
        shap_value: Math.round((mat.mandi_predicted_price - mat.mandi_current_price) * 0.65 * 10) / 10,
        direction: pctChange >= 0 ? "upward" : "downward",
      },
      {
        feature: "clf_cluster_demand",
        label: mat.mandi_reasons_en[1],
        shap_value: Math.round((mat.mandi_predicted_price - mat.mandi_current_price) * 0.35 * 10) / 10,
        direction: pctChange >= 0 ? "upward" : "downward",
      },
    ],
    explanation_en: mat.mandi_advice_en,
    explanation_or: mat.mandi_advice_or,
    model_metrics: { mode: "Odisha CLF Unified Catalog Engine" },
    sourcing_hubs: mat.mandi_hubs.map((hub, idx) => ({
      rank: idx + 1,
      district: hub,
      avg_production_1000_tons: 42 - idx * 8,
      avg_yield_kg_per_ha: 1850 - idx * 140,
      basis: "Odisha Cooperative Mandi Ledger",
    })),
  };
}
