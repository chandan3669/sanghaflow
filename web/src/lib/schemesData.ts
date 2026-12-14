import type { EnterpriseCategory, UserProfile } from "./auth";
import { getSupabaseClient } from "./supabase";

export type SchemeCategoryTag = EnterpriseCategory | "all";

export interface GovtScheme {
  id: string;
  title_en: string;
  title_or: string;
  ministry: string;
  benefit_en: string;
  benefit_or: string;
  eligibility_en: string;
  eligibility_or: string;
  checklist_en: string[];
  checklist_or: string[];
  categories: SchemeCategoryTag[];
  min_members: number;
  districts: string[];
  deadline: string;
  active: boolean;
}

export interface SchemeMatchResult {
  scheme: GovtScheme;
  scorePct: number;
  isRecommended: boolean;
  reasonsEn: string[];
  reasonsOr: string[];
}

const SCHEMES_STORAGE_KEY = "sanghaflow_govt_schemes_v1";

export const CATEGORY_LABELS: Record<
  EnterpriseCategory,
  { en: string; or: string }
> = {
  mango_pickle: {
    en: "Mango Pickle & Achar",
    or: "ଆମ୍ବ ଆଚାର",
  },
  ragi_millet: {
    en: "Ragi Laddu & Millets",
    or: "ମାଣ୍ଡିଆ ଲଡୁ ଓ ମିଲେଟ୍",
  },
  badi_spices: {
    en: "Badi, Papad & Spices",
    or: "ବଡ଼ି, ପାମ୍ପଡ଼ ଓ ମସଲା",
  },
  handloom_crafts: {
    en: "Handloom & Crafts",
    or: "ହସ୍ତତନ୍ତ ଓ ହସ୍ତଶିଳ୍ପ",
  },
};

export const DEFAULT_GOVT_SCHEMES: GovtScheme[] = [
  {
    id: "mission-shakti-rf",
    title_en: "Mission Shakti Revolving Fund & Interest Subvention",
    title_or: "ମିଶନ୍ ଶକ୍ତି ରିଭଲ୍ଭିଂ ଫଣ୍ଡ ଓ ୦% ସୁଧ ଋଣ",
    ministry: "Dept. of Mission Shakti, Govt of Odisha",
    benefit_en:
      "0% interest bank linkage loan up to ₹5 Lakh plus ₹15,000–₹30,000 Revolving Fund for SHG working capital.",
    benefit_or:
      "SHG ବ୍ୟବସାୟ ପାଇଁ ୫ ଲକ୍ଷ ଟଙ୍କା ପର୍ଯ୍ୟନ୍ତ ୦% ସୁଧରେ ବ୍ୟାଙ୍କ ଋଣ ଏବଂ ₹୧୫,୦୦୦–₹୩୦,୦୦୦ ରିଭଲ୍ଭିଂ ଫଣ୍ଡ ମିଳେ।",
    eligibility_en:
      "Active Odisha Women SHG with at least 10 members, regular savings ledger, and 6 months of group activity.",
    eligibility_or:
      "ଅତିକମରେ ୧୦ ଜଣ ସଦସ୍ୟା ଥିବା ସକ୍ରିୟ ଓଡ଼ିଶା ମହିଳା SHG, ନିୟମିତ ସଞ୍ଚୟ ଖାତା ଓ ୬ ମାସର କାର୍ଯ୍ୟକାଳ।",
    checklist_en: [
      "SHG resolution copy signed by President & Secretary",
      "Last 6 months bank passbook & savings register",
      "Submit application via Block Mission Shakti Coordinator (BPC)",
    ],
    checklist_or: [
      "ସଭାପତି ଓ ସମ୍ପାଦିକାଙ୍କ ଦସ୍ତଖତ ଥିବା SHG ପ୍ରସ୍ତାବ କପି",
      "ଗତ ୬ ମାସର ବ୍ୟାଙ୍କ ପାସବୁକ୍ ଓ ସଞ୍ଚୟ ଖାତା",
      "ବ୍ଲକ୍ ମିଶନ୍ ଶକ୍ତି ସଂଯୋଜକ (BPC) ଙ୍କ ପାଖରେ ଆବେଦନ ଦାଖଲ କରନ୍ତୁ",
    ],
    categories: ["all"],
    min_members: 10,
    districts: ["All"],
    deadline: "Rolling (Open Year-Round)",
    active: true,
  },
  {
    id: "pmfme-food-processing",
    title_en:
      "PMFME — PM Formalisation of Micro Food Processing Enterprises",
    title_or: "PMFME — କ୍ଷୁଦ୍ର ଖାଦ୍ୟ ପ୍ରକ୍ରିୟାକରଣ ଉଦ୍ୟୋଗ ଯୋଜନା",
    ministry: "Ministry of Food Processing Industries (MoFPI) & Odisha",
    benefit_en:
      "35% credit-linked capital subsidy up to ₹10 Lakh for pickle/millet/spice machinery, packaging & FSSAI branding.",
    benefit_or:
      "ଆଚାର, ମାଣ୍ଡିଆ ଓ ମସଲା ମେସିନ୍, ପ୍ୟାକେଜିଂ ଓ FSSAI ବ୍ରାଣ୍ଡିଂ ପାଇଁ ୧୦ ଲକ୍ଷ ପର୍ଯ୍ୟନ୍ତ ଋଣରେ ୩୫% ସରକାରୀ ସବସିଡି।",
    eligibility_en:
      "SHGs engaged in food processing (Pickle, Millet, Spices) with minimum 10 members and valid bank account.",
    eligibility_or:
      "ଖାଦ୍ୟ ପ୍ରକ୍ରିୟାକରଣ (ଆଚାର, ମାଣ୍ଡିଆ, ମସଲା) କରୁଥିବା ୧୦+ ସଦସ୍ୟା ବିଶିଷ୍ଟ SHG।",
    checklist_en: [
      "SHG Pan Card, Bank Account & Aadhaar of 2 office bearers",
      "Simple machinery quotation (pulper, grinder, or sealing machine)",
      "Apply on pmfme.mofpi.gov.in with District Resource Person (DRP)",
    ],
    checklist_or: [
      "SHG ପ୍ୟାନ୍ କାର୍ଡ, ବ୍ୟାଙ୍କ ଖାତା ଓ ୨ ଜଣ ନେତ୍ରୀଙ୍କ ଆଧାର",
      "ମେସିନ୍ କୋଟେସନ୍ (ଗ୍ରାଇଣ୍ଡର୍, ସିଲିଂ ମେସିନ୍ ଇତ୍ୟାଦି)",
      "ଜିଲ୍ଲା ସହାୟକ (DRP) ଙ୍କ ସହାୟତାରେ pmfme.mofpi.gov.in ରେ ଆବେଦନ କରନ୍ତୁ",
    ],
    categories: ["mango_pickle", "ragi_millet", "badi_spices"],
    min_members: 10,
    districts: ["All"],
    deadline: "31 Mar 2027",
    active: true,
  },
  {
    id: "odisha-millet-mission",
    title_en: "Odisha Millet Mission (Shree Anna Abhiyan)",
    title_or: "ଓଡ଼ିଶା ମିଲେଟ୍ ମିଶନ୍ (ଶ୍ରୀ ଅନ୍ନ ଅଭିଯାନ)",
    ministry: "Dept. of Agriculture & Farmers' Empowerment, Odisha",
    benefit_en:
      "Subsidized Ragi grain procurement, de-husking & flour mill machinery, plus direct SHG Millet Shakti Café orders.",
    benefit_or:
      "ସବସିଡି ଦରରେ ମାଣ୍ଡିଆ ଶସ୍ୟ, ମିଲ୍ ମେସିନ୍ ଏବଂ ମିଲେଟ୍ ଶକ୍ତି କାଫେ ମାଧ୍ୟମରେ ସିଧାସଳଖ ବିକ୍ରୟ ସୁବିଧା।",
    eligibility_en:
      "Odisha Women SHGs producing Ragi Laddu, millet flour, or millet snacks with at least 10 members.",
    eligibility_or:
      "ମାଣ୍ଡିଆ ଲଡୁ, ଅଟା କିମ୍ବା ଜଳଖିଆ ତିଆରି କରୁଥିବା ୧୦+ ସଦସ୍ୟା ବିଶିଷ୍ଟ ଓଡ଼ିଶା SHG।",
    checklist_en: [
      "Register SHG under local Block Agriculture / Millet Mission cell",
      "List weekly Ragi processing capacity in kg",
      "Link with CLF Millet Shakti Tiffin Centre for guaranteed orders",
    ],
    checklist_or: [
      "ବ୍ଲକ୍ କୃଷି / ମିଲେଟ୍ ମିଶନ୍ କାର୍ଯ୍ୟାଳୟରେ SHG ପଞ୍ଜୀକରଣ କରନ୍ତୁ",
      "ସାପ୍ତାହିକ ମାଣ୍ଡିଆ ଉତ୍ପାଦନ କ୍ଷମତା (କି.ଗ୍ରା.) ଲେଖନ୍ତୁ",
      "ନିଶ୍ଚିତ ଅର୍ଡର ପାଇଁ CLF ମିଲେଟ୍ ଶକ୍ତି ଟିଫିନ୍ ସେଣ୍ଟର ସହ ଯୋଡ଼ନ୍ତୁ",
    ],
    categories: ["ragi_millet"],
    min_members: 10,
    districts: ["All"],
    deadline: "Rolling (Kharif & Rabi Cycles)",
    active: true,
  },
  {
    id: "nhdp-boyanika-handloom",
    title_en: "National Handloom Development Programme (NHDP) / Boyanika Link",
    title_or: "ଜାତୀୟ ହସ୍ତତନ୍ତ ବିକାଶ ଯୋଜନା (NHDP) ଓ ବୟନିକା ସଂଯୋଗ",
    ministry: "Ministry of Textiles & Handlooms Dept, Odisha",
    benefit_en:
      "15% Raw Material Yarn Passbook subsidy, 90% grant for upgraded looms/accessories, and direct Boyanika buyback.",
    benefit_or:
      "ସୂତା ପାସବୁକ୍‌ରେ ୧୫% ସବସିଡି, ନୂଆ ତନ୍ତ ଓ ଉପକରଣ ପାଇଁ ୯୦% ଅନୁଦାନ ଏବଂ ବୟନିକା ଦ୍ୱାରା ସିଧାସଳଖ କ୍ରୟ।",
    eligibility_en:
      "Artisan & Weaver SHGs (8+ members) holding Pehchan Artisan Cards in Odisha handloom clusters.",
    eligibility_or:
      "ପେହଚାନ୍ କାର୍ଡ ଥିବା ୮+ ସଦସ୍ୟା ବିଶିଷ୍ଟ ଓଡ଼ିଶା ହସ୍ତତନ୍ତ ଓ କାରିଗର SHG।",
    checklist_en: [
      "Collect Pehchan ID cards for weaver members",
      "Obtain Yarn Passbook from nearest NHDC / Boyanika depot",
      "Submit loom upgrade request via Assistant Director of Textiles",
    ],
    checklist_or: [
      "ବୁଣାକାର ସଦସ୍ୟାଙ୍କ ପେହଚାନ୍ କାର୍ଡ ଏକାଠି କରନ୍ତୁ",
      "ନିକଟସ୍ଥ NHDC / ବୟନିକା ଡିପୋରୁ ସୂତା ପାସବୁକ୍ ନିଅନ୍ତୁ",
      "ଜିଲ୍ଲା ବୟନ ଶିଳ୍ପ ଅଧିକାରୀଙ୍କ ପାଖରେ ତନ୍ତ ଉନ୍ନତିକରଣ ଆବେଦନ ଦିଅନ୍ତୁ",
    ],
    categories: ["handloom_crafts"],
    min_members: 8,
    districts: ["All"],
    deadline: "30 Jun 2027",
    active: true,
  },
  {
    id: "day-nrlm-cif",
    title_en: "DAY-NRLM Community Investment Fund (CIF)",
    title_or: "DAY-NRLM ଗୋଷ୍ଠୀ ବିନିଯୋଗ ପାଣ୍ଠି (CIF)",
    ministry: "Ministry of Rural Development & OLM (Odisha Livelihoods Mission)",
    benefit_en:
      "Low-interest working capital (₹50,000–₹1.5 Lakh per SHG) routed via CLF specifically for bulk raw material pooling.",
    benefit_or:
      "CLF ମାଧ୍ୟମରେ ପାଇକାରୀ କଞ୍ଚାମାଲ କିଣିବା ପାଇଁ ପ୍ରତି SHG କୁ ₹୫୦,୦୦୦–₹୧.୫ ଲକ୍ଷ ସ୍ୱଳ୍ପ ସୁଧ କାର୍ଯ୍ୟକାରୀ ପୁଞ୍ଜି।",
    eligibility_en:
      "Federated SHG with at least 8 members active in a Cluster Level Federation (CLF) / GPLF.",
    eligibility_or:
      "CLF / GPLF ସହ ଯୋଡ଼ି ହୋଇଥିବା ଅତିକମରେ ୮ ଜଣ ସଦସ୍ୟା ବିଶିଷ୍ଟ SHG।",
    checklist_en: [
      "Prepare Micro-Credit Plan (MCP) using SanghaFlow weekly BOM totals",
      "Get GPLF / CLF endorsement signature",
      "Receive CIF tranche directly into SHG bank account",
    ],
    checklist_or: [
      "SanghaFlow ସାପ୍ତାହିକ BOM ହିସାବ ନେଇ Micro-Credit Plan (MCP) ପ୍ରସ୍ତୁତ କରନ୍ତୁ",
      "GPLF / CLF ର ଅନୁମୋଦନ ଦସ୍ତଖତ ନିଅନ୍ତୁ",
      "SHG ବ୍ୟାଙ୍କ ଖାତାରେ ସିଧାସଳଖ CIF ଟଙ୍କା ପାଆନ୍ତୁ",
    ],
    categories: ["all"],
    min_members: 8,
    districts: ["All"],
    deadline: "Rolling (Monthly CLF Review)",
    active: true,
  },
];

export function loadSchemes(): GovtScheme[] {
  if (typeof window === "undefined") return DEFAULT_GOVT_SCHEMES;
  try {
    const raw = window.localStorage.getItem(SCHEMES_STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(
        SCHEMES_STORAGE_KEY,
        JSON.stringify(DEFAULT_GOVT_SCHEMES)
      );
      return DEFAULT_GOVT_SCHEMES;
    }
    const parsed = JSON.parse(raw) as GovtScheme[];
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : DEFAULT_GOVT_SCHEMES;
  } catch {
    return DEFAULT_GOVT_SCHEMES;
  }
}

export function saveSchemes(schemes: GovtScheme[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SCHEMES_STORAGE_KEY, JSON.stringify(schemes));
  } catch {
    // ignore storage quota errors
  }
}

export async function syncSchemesFromSupabase(): Promise<GovtScheme[]> {
  const local = loadSchemes();
  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("govt_schemes")
      .select("*")
      .order("id", { ascending: true });

    if (error || !data || data.length === 0) {
      return local;
    }

    const mapped = data as GovtScheme[];
    saveSchemes(mapped);
    return mapped;
  } catch {
    return local;
  }
}

export function scoreSchemeMatch(
  scheme: GovtScheme,
  profile: Pick<UserProfile, "enterprise_category" | "member_count" | "district">
): SchemeMatchResult {
  let score = 40;
  const reasonsEn: string[] = [];
  const reasonsOr: string[] = [];

  const catLabel = CATEGORY_LABELS[profile.enterprise_category];
  const exactCatMatch = scheme.categories.includes(profile.enterprise_category);
  const allCatMatch = scheme.categories.includes("all");

  if (exactCatMatch) {
    score += 35;
    reasonsEn.push(`Matches ${catLabel.en}`);
    reasonsOr.push(`${catLabel.or} ଉଦ୍ୟୋଗ ସହ ମେଳ ଖାଉଛି`);
  } else if (allCatMatch) {
    score += 25;
    reasonsEn.push(`Open to all SHG enterprises`);
    reasonsOr.push(`ସମସ୍ତ SHG ଉଦ୍ୟୋଗ ପାଇଁ ଉପଲବ୍ଧ`);
  }

  if (profile.member_count >= scheme.min_members) {
    score += 15;
    reasonsEn.push(`${profile.member_count} Members (Min ${scheme.min_members})`);
    reasonsOr.push(`${profile.member_count} ସଦସ୍ୟା (ସର୍ବନିମ୍ନ ${scheme.min_members})`);
  } else {
    score -= 20;
  }

  const districtMatch =
    scheme.districts.includes("All") ||
    scheme.districts.some(
      (d) => d.toLowerCase() === profile.district.toLowerCase()
    );
  if (districtMatch) {
    score += 10;
    reasonsEn.push(`${profile.district} Eligible`);
    reasonsOr.push(`${profile.district} ଜିଲ୍ଲା ଯୋଗ୍ୟ`);
  }

  const clamped = Math.max(0, Math.min(99, score));
  const isRecommended =
    scheme.active &&
    (exactCatMatch || allCatMatch) &&
    profile.member_count >= scheme.min_members &&
    districtMatch &&
    clamped >= 75;

  return {
    scheme,
    scorePct: clamped,
    isRecommended,
    reasonsEn,
    reasonsOr,
  };
}

export interface AdminShgRecord {
  id: string;
  name: string;
  district: string;
  category: EnterpriseCategory;
  members: number;
  marginPct: number;
  weeklySavingsInr: number;
  status: "Healthy" | "Watch";
}

export const ADMIN_SHG_DIRECTORY: AdminShgRecord[] = [
  {
    id: "shg-01",
    name: "Maa Tarini SHG",
    district: "Khordha",
    category: "mango_pickle",
    members: 14,
    marginPct: 26.4,
    weeklySavingsInr: 4204,
    status: "Healthy",
  },
  {
    id: "shg-02",
    name: "Subhadra Millet SHG",
    district: "Puri",
    category: "ragi_millet",
    members: 12,
    marginPct: 24.1,
    weeklySavingsInr: 3680,
    status: "Healthy",
  },
  {
    id: "shg-03",
    name: "Pipili Mahila Bunkar SHG",
    district: "Pipili",
    category: "handloom_crafts",
    members: 16,
    marginPct: 28.9,
    weeklySavingsInr: 5120,
    status: "Healthy",
  },
  {
    id: "shg-04",
    name: "Kalinga Spice Collective",
    district: "Cuttack",
    category: "badi_spices",
    members: 11,
    marginPct: 17.5,
    weeklySavingsInr: 2450,
    status: "Watch",
  },
  {
    id: "shg-05",
    name: "Jagannath Achar Sangha",
    district: "Puri",
    category: "mango_pickle",
    members: 10,
    marginPct: 22.8,
    weeklySavingsInr: 3190,
    status: "Healthy",
  },
  {
    id: "shg-06",
    name: "Chilika Shree Anna SHG",
    district: "Khordha",
    category: "ragi_millet",
    members: 15,
    marginPct: 25.0,
    weeklySavingsInr: 4410,
    status: "Healthy",
  },
];

export interface AdminBulkPoolItem {
  id: string;
  material_en: string;
  material_or: string;
  cluster: string;
  currentKg: number;
  moqKg: number;
  retailPrice: number;
  wholesalePrice: number;
  shgCount: number;
  locked: boolean;
}

export const INITIAL_ADMIN_POOLS: AdminBulkPoolItem[] = [
  {
    id: "pool-mustard-oil",
    material_en: "Kachi Ghani Mustard Oil",
    material_or: "ସୋରିଷ ତେଲ (ପାଇକାରୀ)",
    cluster: "Khordha + Puri",
    currentKg: 420,
    moqKg: 400,
    retailPrice: 178,
    wholesalePrice: 146,
    shgCount: 14,
    locked: false,
  },
  {
    id: "pool-ragi-grain",
    material_en: "Organic Ragi Grain (Odisha Millet)",
    material_or: "ମାଣ୍ଡିଆ ଶସ୍ୟ (OMM)",
    cluster: "Puri + Khordha",
    currentKg: 680,
    moqKg: 600,
    retailPrice: 48,
    wholesalePrice: 36,
    shgCount: 11,
    locked: false,
  },
  {
    id: "pool-turmeric-chilli",
    material_en: "Kandhamal Turmeric & Chilli",
    material_or: "କନ୍ଧମାଳ ହଳଦୀ ଓ ଲଙ୍କା",
    cluster: "Cuttack + Khordha",
    currentKg: 230,
    moqKg: 250,
    retailPrice: 215,
    wholesalePrice: 168,
    shgCount: 9,
    locked: false,
  },
  {
    id: "pool-cotton-yarn",
    material_en: "80s Combed Cotton Yarn",
    material_or: "୮୦s ସୂତା (ହସ୍ତତନ୍ତ)",
    cluster: "Pipili + Cuttack",
    currentKg: 310,
    moqKg: 300,
    retailPrice: 410,
    wholesalePrice: 345,
    shgCount: 12,
    locked: false,
  },
];
