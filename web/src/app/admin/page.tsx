"use client";

import {
  Building2,
  CalendarHeart,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Landmark,
  Layers,
  LayoutDashboard,
  Lock,
  LogOut,
  Megaphone,
  Plus,
  Search,
  Send,
  ShoppingBag,
  Truck,
  Users,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  AdminDualProfitBanner,
  AdminMelasPanel,
  AdminTransportPanel,
  AdminVendorOrdersPanel,
} from "@/components/AdminEcosystemPanels";
import { LiveVoiceAssistant } from "@/components/LiveVoiceAssistant";
import { getPortalRoute, useAuth, type EnterpriseCategory } from "@/lib/auth";
import { useLang } from "@/lib/LanguageContext";
import {
  ADMIN_SHG_DIRECTORY,
  CATEGORY_LABELS,
  INITIAL_ADMIN_POOLS,
  loadSchemes,
  saveSchemes,
  scoreSchemeMatch,
  type AdminBulkPoolItem,
  type AdminShgRecord,
  type GovtScheme,
  type SchemeCategoryTag,
} from "@/lib/schemesData";

type AdminView =
  | "overview"
  | "orders"
  | "transport"
  | "melas"
  | "schemes"
  | "shgs"
  | "pools";

const COPY = {
  en: {
    brandSub: "CLF Command Center",
    navOverview: "Command Overview",
    navSchemes: "Govt Scheme Manager",
    navShgs: "SHG Directory",
    navPools: "Bulk Pool Orchestrator",
    signOut: "Sign Out",
    exitDemo: "Exit Demo",
    kpiShgs: "Active SHGs",
    kpiSavings: "Cluster Bulk Savings",
    kpiMoq: "MOQ Unlock Rate",
    kpiSchemes: "Active Govt Schemes",
    districtTitle: "District Distribution",
    advisoryTitle: "Broadcast Odia Mandi Advisory",
    advisorySub: "Send instant price & procurement alerts to all 48 cluster SHG Leaders.",
    advisoryPlaceholder:
      "ଉଦା: ଆସନ୍ତା ସପ୍ତାହରେ ମାଣ୍ଡିଆ ଓ ସୋରିଷ ତେଲ ଦର ବଢ଼ିବ — ଆଜି ବଲ୍କ ପୁଲ୍ ଲକ୍ କରନ୍ତୁ।",
    advisoryBtn: "Broadcast Advisory",
    advisorySent: "Advisory broadcasted to 48 SHG Leaders.",
    schemesTitle: "Govt Scheme Manager (Live Matcher Control)",
    schemesSub:
      "Changes made here immediately update what SHG Leaders see in the Govt Scheme Matcher.",
    addSchemeBtn: "Add Scheme",
    editBtn: "Edit",
    matchedShgs: "Matched SHGs",
    activeLabel: "Active",
    pausedLabel: "Paused",
    shgDirTitle: "Odisha SHG Directory",
    shgDirSub: "Monitor member strength, margin health, and scheme eligibility across clusters.",
    searchShgPlaceholder: "Search SHG name...",
    allDistricts: "All Districts",
    allCategories: "All Categories",
    poolsTitle: "Bulk Pool Orchestrator",
    poolsSub: "Lock cluster raw-material pools and dispatch wholesale orders to mandis.",
    lockPoolBtn: "Lock Pool & Dispatch Wholesale Order",
    poolLockedBadge: "WHOLESALE ORDER DISPATCHED",
    drawerClose: "Close",
    saveSchemeBtn: "Save Scheme",
  },
  or: {
    brandSub: "CLF କମାଣ୍ଡ ସେଣ୍ଟର",
    navOverview: "ସମୀକ୍ଷା (Overview)",
    navSchemes: "ସରକାରୀ ଯୋଜନା ପରିଚାଳନା",
    navShgs: "SHG ତାଲିକା",
    navPools: "ବଲ୍କ ପୁଲ୍ ପରିଚାଳନା",
    signOut: "ସାଇନ୍ ଆଉଟ୍",
    exitDemo: "ଡେମୋ ବନ୍ଦ",
    kpiShgs: "ସକ୍ରିୟ SHG",
    kpiSavings: "କ୍ଲଷ୍ଟର ବଲ୍କ ସଞ୍ଚୟ",
    kpiMoq: "MOQ ଅନଲକ୍ ହାର",
    kpiSchemes: "ସକ୍ରିୟ ସରକାରୀ ଯୋଜନା",
    districtTitle: "ଜିଲ୍ଲା ଅନୁଯାୟୀ SHG ସଂଖ୍ୟା",
    advisoryTitle: "ଓଡ଼ିଆ ମଣ୍ଡି ସୂଚନା ପ୍ରସାରଣ",
    advisorySub: "ସମସ୍ତ ୪୮ଟି SHG ନେତ୍ରୀଙ୍କ ପାଖକୁ ତୁରନ୍ତ ଦର ଓ କ୍ରୟ ସତର୍କତା ପଠାନ୍ତୁ।",
    advisoryPlaceholder:
      "ଉଦା: ଆସନ୍ତା ସପ୍ତାହରେ ମାଣ୍ଡିଆ ଓ ସୋରିଷ ତେଲ ଦର ବଢ଼ିବ — ଆଜି ବଲ୍କ ପୁଲ୍ ଲକ୍ କରନ୍ତୁ।",
    advisoryBtn: "ସୂଚନା ପଠାନ୍ତୁ",
    advisorySent: "୪୮ଟି SHG ନେତ୍ରୀଙ୍କ ପାଖକୁ ସୂଚନା ପଠାଯାଇଛି।",
    schemesTitle: "ସରକାରୀ ଯୋଜନା ପରିଚାଳନା (Live Matcher)",
    schemesSub: "ଏଠାରେ କରାଯାଇଥିବା ପରିବର୍ତ୍ତନ ତୁରନ୍ତ SHG ଡ୍ୟାସବୋର୍ଡରେ ଦେଖାଯିବ।",
    addSchemeBtn: "ନୂଆ ଯୋଜନା ଯୋଡ଼ନ୍ତୁ",
    editBtn: "ସମ୍ପାଦନ",
    matchedShgs: "ଯୋଗ୍ୟ SHG",
    activeLabel: "ସକ୍ରିୟ",
    pausedLabel: "ବନ୍ଦ",
    shgDirTitle: "ଓଡ଼ିଶା SHG ତାଲିକା",
    shgDirSub: "ସଦସ୍ୟ ସଂଖ୍ୟା, ମାର୍ଜିନ୍ ସ୍ଥିତି ଏବଂ ଯୋଗ୍ୟ ଯୋଜନା ଦେଖନ୍ତୁ।",
    searchShgPlaceholder: "SHG ନାମ ଖୋଜନ୍ତୁ...",
    allDistricts: "ସମସ୍ତ ଜିଲ୍ଲା",
    allCategories: "ସମସ୍ତ ବର୍ଗ",
    poolsTitle: "ବଲ୍କ ପୁଲ୍ ଅର୍କେଷ୍ଟ୍ରେଟର୍",
    poolsSub: "କଞ୍ଚାମାଲ ପୁଲ୍ ଲକ୍ କରି ପାଇକାରୀ ଅର୍ଡର ପଠାନ୍ତୁ।",
    lockPoolBtn: "ପୁଲ୍ ଲକ୍ କରି ପାଇକାରୀ ଅର୍ଡର ପଠାନ୍ତୁ",
    poolLockedBadge: "ପାଇକାରୀ ଅର୍ଡର ପଠାଯାଇଛି",
    drawerClose: "ବନ୍ଦ କରନ୍ତୁ",
    saveSchemeBtn: "ଯୋଜନା ସେଭ୍ କରନ୍ତୁ",
  },
  hi: {
    brandSub: "CLF कमांड सेंटर",
    navOverview: "कमांड समीक्षा",
    navSchemes: "सरकारी योजना प्रबंधन",
    navShgs: "SHG निर्देशिका",
    navPools: "बल्क पूल प्रबंधन",
    signOut: "साइन आउट",
    exitDemo: "डेमो बंद",
    kpiShgs: "सक्रिय SHG",
    kpiSavings: "क्लस्टर बल्क बचत",
    kpiMoq: "MOQ अनलॉक दर",
    kpiSchemes: "सक्रिय सरकारी योजनाएँ",
    districtTitle: "ज़िला वितरण",
    advisoryTitle: "ओडिया / हिन्दी मंडी सलाह प्रसारित करें",
    advisorySub: "सभी 48 क्लस्टर SHG लीडर्स को तुरंत भाव और खरीद अलर्ट भेजें।",
    advisoryPlaceholder:
      "उदा: अगले सप्ताह रागी और सरसों के तेल का भाव बढ़ेगा — आज ही बल्क पूल लॉक करें।",
    advisoryBtn: "सलाह भेजें",
    advisorySent: "सभी 48 SHG लीडर्स को सलाह भेजी गई।",
    schemesTitle: "सरकारी योजना प्रबंधक (Live Matcher)",
    schemesSub: "यहाँ किए गए बदलाव तुरंत SHG डैशबोर्ड में दिखाई देंगे।",
    addSchemeBtn: "नई योजना जोड़ें",
    editBtn: "संपादित करें",
    matchedShgs: "पात्र SHG",
    activeLabel: "सक्रिय",
    pausedLabel: "रुका हुआ",
    shgDirTitle: "ओडिशा SHG निर्देशिका",
    shgDirSub: "क्लस्टर में सदस्य संख्या, मार्जिन और योजना पात्रता देखें।",
    searchShgPlaceholder: "SHG नाम खोजें...",
    allDistricts: "सभी ज़िले",
    allCategories: "सभी श्रेणियाँ",
    poolsTitle: "बल्क पूल ऑर्केस्ट्रेटर",
    poolsSub: "कच्चे माल के पूल लॉक करें और मंडी में थोक ऑर्डर भेजें।",
    lockPoolBtn: "पूल लॉक करें और थोक ऑर्डर भेजें",
    poolLockedBadge: "थोक ऑर्डर भेजा गया",
    drawerClose: "बंद करें",
    saveSchemeBtn: "योजना सेव करें",
  },
} as const;

const DISTRICT_COUNTS = [
  { district: "Khordha", count: 18, pct: 38 },
  { district: "Puri", count: 13, pct: 27 },
  { district: "Pipili", count: 9, pct: 19 },
  { district: "Cuttack", count: 8, pct: 16 },
];

export default function AdminCommandCenterPage() {
  const router = useRouter();
  const {
    isAuthenticated,
    loading: authLoading,
    role,
    isDemoMode,
    displayName,
    signOut,
  } = useAuth();

  const { lang, toggleLang } = useLang();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeView, setActiveView] = useState<AdminView>("overview");

  const [schemes, setSchemes] = useState<GovtScheme[]>(() => loadSchemes());
  const [editingScheme, setEditingScheme] = useState<GovtScheme | null>(null);
  const [isSchemeDrawerOpen, setIsSchemeDrawerOpen] = useState(false);

  const [advisoryText, setAdvisoryText] = useState("");
  const [advisoryNotice, setAdvisoryNotice] = useState<string | null>(null);

  const [shgSearch, setShgSearch] = useState("");
  const [shgDistrictFilter, setShgDistrictFilter] = useState("all");
  const [shgCategoryFilter, setShgCategoryFilter] = useState<
    EnterpriseCategory | "all"
  >("all");
  const [selectedShg, setSelectedShg] = useState<AdminShgRecord | null>(null);

  const [pools, setPools] = useState<AdminBulkPoolItem[]>(INITIAL_ADMIN_POOLS);

  const t = COPY[lang];

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      router.replace("/login");
    } else if (role !== "clf_admin") {
      router.replace(getPortalRoute(role));
    }
  }, [authLoading, isAuthenticated, role, router]);

  const activeSchemesCount = useMemo(
    () => schemes.filter((s) => s.active).length,
    [schemes]
  );

  const schemeMatchCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const scheme of schemes) {
      map[scheme.id] = ADMIN_SHG_DIRECTORY.filter(
        (shg) =>
          scoreSchemeMatch(scheme, {
            enterprise_category: shg.category,
            member_count: shg.members,
            district: shg.district,
          }).isRecommended
      ).length;
    }
    return map;
  }, [schemes]);

  const filteredShgs = useMemo(() => {
    const q = shgSearch.trim().toLowerCase();
    return ADMIN_SHG_DIRECTORY.filter((shg) => {
      if (shgDistrictFilter !== "all" && shg.district !== shgDistrictFilter) {
        return false;
      }
      if (shgCategoryFilter !== "all" && shg.category !== shgCategoryFilter) {
        return false;
      }
      if (q && !shg.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [shgSearch, shgDistrictFilter, shgCategoryFilter]);

  const handleToggleSchemeActive = (id: string) => {
    const updated = schemes.map((s) =>
      s.id === id ? { ...s, active: !s.active } : s
    );
    setSchemes(updated);
    saveSchemes(updated);
  };

  const openAddScheme = () => {
    setEditingScheme({
      id: `scheme-${Date.now()}`,
      title_en: "",
      title_or: "",
      ministry: "Dept. of Mission Shakti, Govt of Odisha",
      benefit_en: "",
      benefit_or: "",
      eligibility_en: "Active Odisha Women SHG with minimum 10 members.",
      eligibility_or: "ଅତିକମରେ ୧୦ ଜଣ ସଦସ୍ୟା ଥିବା ସକ୍ରିୟ ଓଡ଼ିଶା ମହିଳା SHG।",
      checklist_en: ["Submit SHG resolution & bank passbook at Block office"],
      checklist_or: ["ବ୍ଲକ୍ କାର୍ଯ୍ୟାଳୟରେ SHG ପ୍ରସ୍ତାବ ଓ ପାସବୁକ୍ ଦାଖଲ କରନ୍ତୁ"],
      categories: ["all"],
      min_members: 10,
      districts: ["All"],
      deadline: "Rolling",
      active: true,
    });
    setIsSchemeDrawerOpen(true);
  };

  const openEditScheme = (scheme: GovtScheme) => {
    setEditingScheme({ ...scheme });
    setIsSchemeDrawerOpen(true);
  };

  const handleSaveScheme = (e: FormEvent) => {
    e.preventDefault();
    if (!editingScheme || !editingScheme.title_en.trim()) return;
    const exists = schemes.some((s) => s.id === editingScheme.id);
    const updated = exists
      ? schemes.map((s) => (s.id === editingScheme.id ? editingScheme : s))
      : [editingScheme, ...schemes];
    setSchemes(updated);
    saveSchemes(updated);
    setIsSchemeDrawerOpen(false);
    setEditingScheme(null);
  };

  const toggleSchemeCategory = (cat: SchemeCategoryTag) => {
    if (!editingScheme) return;
    const has = editingScheme.categories.includes(cat);
    const next = has
      ? editingScheme.categories.filter((c) => c !== cat)
      : [...editingScheme.categories, cat];
    setEditingScheme({
      ...editingScheme,
      categories: next.length > 0 ? next : ["all"],
    });
  };

  const handleBroadcast = (e: FormEvent) => {
    e.preventDefault();
    if (!advisoryText.trim()) return;
    setAdvisoryNotice(t.advisorySent);
    setAdvisoryText("");
    window.setTimeout(() => setAdvisoryNotice(null), 4000);
  };

  const handleLockPool = (poolId: string) => {
    setPools((prev) =>
      prev.map((p) => (p.id === poolId ? { ...p, locked: true } : p))
    );
  };

  const handleSignOut = async () => {
    await signOut();
    router.replace("/login");
  };

  if (authLoading || !isAuthenticated || role !== "clf_admin") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#fffdee] text-[#1c1d1f]">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-[#011039] border-t-transparent" />
          <p className="mt-3 text-xs font-bold uppercase tracking-[0.18em] text-[#011039]">
            Loading Command Center...
          </p>
        </div>
      </div>
    );
  }

  const navItems: { id: AdminView; label: string; icon: typeof LayoutDashboard }[] = [
    { id: "overview", label: t.navOverview, icon: LayoutDashboard },
    { id: "orders", label: lang === "en" ? "Vendor Orders" : "ବ୍ୟବସାୟୀ ଅର୍ଡର", icon: ShoppingBag },
    { id: "transport", label: lang === "en" ? "Transport & Fleet" : "ପରିବହନ ଓ ଗାଡ଼ି", icon: Truck },
    { id: "melas", label: lang === "en" ? "Mela Manager" : "ମେଳା ପରିଚାଳନା", icon: CalendarHeart },
    { id: "schemes", label: t.navSchemes, icon: Landmark },
    { id: "shgs", label: t.navShgs, icon: Users },
    { id: "pools", label: t.navPools, icon: Layers },
  ];

  return (
    <div className="flex min-h-screen bg-[#FFFDEE] text-[#1c1d1f]">
      {/* Collapsible Deep Navy (#011039) Sidebar */}
      <aside
        className={`flex shrink-0 flex-col justify-between bg-[#011039] text-white transition-all duration-200 ${
          sidebarCollapsed ? "w-16 sm:w-20" : "w-64"
        }`}
      >
        <div>
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <div className="flex items-center gap-2 font-serif text-xl font-bold tracking-tight text-white">
                  <Building2 className="h-5 w-5 shrink-0 text-amber-300" />
                  <span className="truncate">SanghaFlow</span>
                </div>
                <p className="mt-0.5 truncate text-[11px] font-semibold uppercase tracking-[0.14em] text-amber-200/80">
                  {t.brandSub}
                </p>
              </div>
            )}
            <button
              type="button"
              onClick={() => setSidebarCollapsed((c) => !c)}
              aria-label="Toggle sidebar"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20"
            >
              {sidebarCollapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </button>
          </div>

          <nav className="mt-4 space-y-1 px-2.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveView(item.id)}
                  className={`flex min-h-[46px] w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-xs font-bold transition ${
                    active
                      ? "bg-[#993300] text-white shadow-sm"
                      : "text-slate-200 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-white/10 p-3">
          {!sidebarCollapsed && (
            <div className="mb-2.5 rounded-lg bg-white/5 px-3 py-2 text-[11px]">
              <p className="truncate font-bold text-white">{displayName}</p>
              <p className="text-amber-200/80">
                {lang === "or" ? "ଖୋର୍ଦ୍ଧା CLF କ୍ଲଷ୍ଟର" : "Khordha CLF Cluster"}
              </p>
            </div>
          )}
          <button
            type="button"
            onClick={handleSignOut}
            className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 text-xs font-bold text-white transition hover:bg-white/15"
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            {!sidebarCollapsed && (
              <span>{isDemoMode ? t.exitDemo : t.signOut}</span>
            )}
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-[#e8e4d8] bg-white/90 px-4 py-3 sm:px-8">
          <h1 className="font-serif text-xl font-bold text-[#1c1d1f] sm:text-2xl">
            {navItems.find((n) => n.id === activeView)?.label}
          </h1>

          <button
            type="button"
            onClick={toggleLang}
            className="inline-flex min-h-[38px] items-center rounded-[4px] border border-[#dcd5c0] bg-[#fffdee] px-3 py-1 text-xs font-bold text-[#1c1d1f] transition hover:border-[#993300]"
          >
            <span className={lang === "en" ? "text-[#993300]" : "text-[#444b4d]"}>
              EN
            </span>
            <span className="mx-1.5 text-[#c8c2b4]">/</span>
            <span className={lang === "or" ? "text-[#993300]" : "text-[#444b4d]"}>
              ଓଡ଼ିଆ
            </span>
          </button>
        </header>

        <main className="flex-1 space-y-6 p-4 sm:p-8">
          {/* 1. Command Overview */}
          {activeView === "overview" && (
            <>
              <AdminDualProfitBanner
                lang={lang}
                onJump={(view) => setActiveView(view)}
              />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  { label: t.kpiShgs, value: "48", accent: "text-[#011039]" },
                  { label: t.kpiSavings, value: "₹1,84,500", accent: "text-[#059669]" },
                  { label: t.kpiMoq, value: "86%", accent: "text-[#993300]" },
                  {
                    label: t.kpiSchemes,
                    value: String(activeSchemesCount),
                    accent: "text-[#011039]",
                  },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-xl border border-[#e8e4d8] bg-white p-5 shadow-[0_10px_20px_-10px_rgba(0,0,0,0.05)]"
                  >
                    <p className="text-xs font-bold uppercase tracking-[0.1em] text-[#444b4d]">
                      {kpi.label}
                    </p>
                    <p className={`mt-2 font-mono text-3xl font-bold ${kpi.accent}`}>
                      {kpi.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* District Distribution */}
                <section className="rounded-xl border border-[#e8e4d8] bg-white p-6 shadow-xs">
                  <h2 className="font-serif text-xl font-bold text-[#1c1d1f]">
                    {t.districtTitle}
                  </h2>
                  <div className="mt-4 space-y-3.5">
                    {DISTRICT_COUNTS.map((d) => (
                      <div key={d.district}>
                        <div className="flex justify-between text-xs font-bold text-[#1c1d1f]">
                          <span>{d.district}</span>
                          <span className="font-mono text-[#993300]">
                            {d.count} SHGs ({d.pct}%)
                          </span>
                        </div>
                        <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#f5f0dc]">
                          <div
                            className="h-full rounded-full bg-[#011039]"
                            style={{ width: `${d.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Broadcast Odia Mandi Advisory */}
                <section className="rounded-xl border border-[#e8e4d8] bg-white p-6 shadow-xs">
                  <div className="flex items-center gap-2">
                    <Megaphone className="h-5 w-5 text-[#993300]" aria-hidden="true" />
                    <h2 className="font-serif text-xl font-bold text-[#1c1d1f]">
                      {t.advisoryTitle}
                    </h2>
                  </div>
                  <p className="mt-1 text-xs text-[#444b4d]">{t.advisorySub}</p>

                  <form onSubmit={handleBroadcast} className="mt-4 space-y-3">
                    <textarea
                      rows={3}
                      value={advisoryText}
                      onChange={(e) => setAdvisoryText(e.target.value)}
                      placeholder={t.advisoryPlaceholder}
                      className="w-full rounded-lg border border-[#dcd5c0] bg-[#fffdee] p-3 text-sm text-[#1c1d1f] outline-none focus:border-[#993300]"
                    />
                    {advisoryNotice && (
                      <div className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-bold text-[#059669]">
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        <span>{advisoryNotice}</span>
                      </div>
                    )}
                    <button
                      type="submit"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] bg-[#993300] px-5 py-2 text-xs font-bold text-white transition hover:bg-[#903000]"
                    >
                      <Send className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.advisoryBtn}</span>
                    </button>
                  </form>
                </section>
              </div>
            </>
          )}

          {/* 2. Govt Scheme Manager */}
          {activeView === "schemes" && (
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-[#1c1d1f]">
                    {t.schemesTitle}
                  </h2>
                  <p className="text-xs text-[#444b4d]">{t.schemesSub}</p>
                </div>
                <button
                  type="button"
                  onClick={openAddScheme}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-[4px] bg-[#993300] px-4 py-2 text-xs font-bold text-white hover:bg-[#903000]"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>{t.addSchemeBtn}</span>
                </button>
              </div>

              <div className="space-y-3">
                {schemes.map((scheme) => (
                  <article
                    key={scheme.id}
                    className="flex flex-col justify-between gap-4 rounded-xl border border-[#e8e4d8] bg-white p-5 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            scheme.active
                              ? "bg-emerald-50 text-[#059669]"
                              : "bg-stone-100 text-stone-500"
                          }`}
                        >
                          {scheme.active ? t.activeLabel : t.pausedLabel}
                        </span>
                        <span className="rounded-full bg-[#fffdee] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#993300] border border-[#e8e4d8]">
                          {t.matchedShgs}: {schemeMatchCounts[scheme.id] ?? 0}
                        </span>
                      </div>
                      <h3 className="mt-2 font-serif text-lg font-bold text-[#1c1d1f]">
                        {lang === "or" ? scheme.title_or : scheme.title_en}
                      </h3>
                      <p className="text-xs text-[#444b4d]">{scheme.ministry}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleSchemeActive(scheme.id)}
                        className="min-h-[38px] rounded-lg border border-[#dcd5c0] bg-[#fffdee] px-3 text-xs font-bold text-[#1c1d1f] hover:border-[#993300]"
                      >
                        {scheme.active ? "Pause" : "Activate"}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditScheme(scheme)}
                        className="min-h-[38px] rounded-lg bg-[#011039] px-3.5 text-xs font-bold text-white hover:bg-[#0b1f5c]"
                      >
                        {t.editBtn}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* 3. SHG Directory */}
          {activeView === "shgs" && (
            <section className="space-y-4">
              <div>
                <h2 className="font-serif text-2xl font-bold text-[#1c1d1f]">
                  {t.shgDirTitle}
                </h2>
                <p className="text-xs text-[#444b4d]">{t.shgDirSub}</p>
              </div>

              <div className="flex flex-wrap gap-3">
                <div className="relative min-w-[220px] flex-1">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#444b4d]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={shgSearch}
                    onChange={(e) => setShgSearch(e.target.value)}
                    placeholder={t.searchShgPlaceholder}
                    className="min-h-[42px] w-full rounded-lg border border-[#dcd5c0] bg-white pl-9 pr-3 text-sm outline-none focus:border-[#993300]"
                  />
                </div>
                <select
                  value={shgDistrictFilter}
                  onChange={(e) => setShgDistrictFilter(e.target.value)}
                  className="min-h-[42px] rounded-lg border border-[#dcd5c0] bg-white px-3 text-xs font-bold text-[#1c1d1f]"
                >
                  <option value="all">{t.allDistricts}</option>
                  <option value="Khordha">Khordha</option>
                  <option value="Puri">Puri</option>
                  <option value="Pipili">Pipili</option>
                  <option value="Cuttack">Cuttack</option>
                </select>
                <select
                  value={shgCategoryFilter}
                  onChange={(e) =>
                    setShgCategoryFilter(
                      e.target.value as EnterpriseCategory | "all"
                    )
                  }
                  className="min-h-[42px] rounded-lg border border-[#dcd5c0] bg-white px-3 text-xs font-bold text-[#1c1d1f]"
                >
                  <option value="all">{t.allCategories}</option>
                  <option value="mango_pickle">Mango Pickle &amp; Achar</option>
                  <option value="ragi_millet">Ragi Laddu &amp; Millets</option>
                  <option value="badi_spices">Badi &amp; Spices</option>
                  <option value="handloom_crafts">Handloom &amp; Crafts</option>
                </select>
              </div>

              <div className="overflow-x-auto rounded-xl border border-[#e8e4d8] bg-white">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#e8e4d8] bg-[#fffdee] text-[11px] uppercase tracking-wider text-[#444b4d]">
                    <tr>
                      <th className="px-4 py-3">SHG Name</th>
                      <th className="px-4 py-3">District</th>
                      <th className="px-4 py-3">Enterprise</th>
                      <th className="px-4 py-3">Members</th>
                      <th className="px-4 py-3">Margin</th>
                      <th className="px-4 py-3">Savings</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f0ece0]">
                    {filteredShgs.map((shg) => (
                      <tr
                        key={shg.id}
                        onClick={() => setSelectedShg(shg)}
                        className="cursor-pointer transition hover:bg-[#fffdee]"
                      >
                        <td className="px-4 py-3.5 font-bold text-[#1c1d1f]">
                          {shg.name}
                        </td>
                        <td className="px-4 py-3.5 text-[#444b4d]">{shg.district}</td>
                        <td className="px-4 py-3.5 text-[#444b4d]">
                          {CATEGORY_LABELS[shg.category].en}
                        </td>
                        <td className="px-4 py-3.5 font-mono">{shg.members}</td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`rounded-full px-2 py-0.5 font-mono font-bold ${
                              shg.marginPct >= 20
                                ? "bg-emerald-50 text-[#059669]"
                                : "bg-amber-50 text-[#993300]"
                            }`}
                          >
                            {shg.marginPct}%
                          </span>
                        </td>
                        <td className="px-4 py-3.5 font-mono font-bold text-[#1c1d1f]">
                          ₹{shg.weeklySavingsInr.toLocaleString("en-IN")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* 4. Bulk Pool Orchestrator */}
          {activeView === "pools" && (
            <section className="space-y-4">
              <div>
                <h2 className="font-serif text-2xl font-bold text-[#1c1d1f]">
                  {t.poolsTitle}
                </h2>
                <p className="text-xs text-[#444b4d]">{t.poolsSub}</p>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {pools.map((pool) => {
                  const pct = Math.min(
                    100,
                    Math.round((pool.currentKg / pool.moqKg) * 100)
                  );
                  return (
                    <article
                      key={pool.id}
                      className="flex flex-col justify-between rounded-xl border border-[#e8e4d8] bg-white p-5"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-serif text-lg font-bold text-[#1c1d1f]">
                              {lang === "or" ? pool.material_or : pool.material_en}
                            </h3>
                            <p className="text-xs font-semibold text-[#993300]">
                              {pool.cluster} • {pool.shgCount} SHGs
                            </p>
                          </div>
                          <span className="rounded-full bg-[#fffdee] px-2.5 py-1 font-mono text-xs font-bold text-[#1c1d1f] border border-[#e8e4d8]">
                            {pct}% MOQ
                          </span>
                        </div>

                        <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-[#f5f0dc]">
                          <div
                            className={`h-full rounded-full ${
                              pct >= 100 ? "bg-[#059669]" : "bg-[#993300]"
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>

                        <div className="mt-2 flex justify-between font-mono text-xs text-[#444b4d]">
                          <span>
                            {pool.currentKg} / {pool.moqKg} kg
                          </span>
                          <span>
                            ₹{pool.retailPrice} →{" "}
                            <strong className="text-[#059669]">
                              ₹{pool.wholesalePrice}/kg
                            </strong>
                          </span>
                        </div>
                      </div>

                      <div className="mt-5">
                        {pool.locked ? (
                          <div className="flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-emerald-50 px-4 text-xs font-bold text-[#059669]">
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                            <span>{t.poolLockedBadge}</span>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleLockPool(pool.id)}
                            className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-[4px] bg-[#011039] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#0b1f5c]"
                          >
                            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{t.lockPoolBtn}</span>
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {activeView === "orders" && <AdminVendorOrdersPanel lang={lang} />}
          {activeView === "transport" && <AdminTransportPanel lang={lang} />}
          {activeView === "melas" && <AdminMelasPanel lang={lang} />}
        </main>
      </div>

      {/* Add / Edit Scheme Drawer */}
      {isSchemeDrawerOpen && editingScheme && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveScheme}
            className="flex h-full w-full max-w-lg flex-col justify-between overflow-y-auto bg-[#FFFDEE] p-6 shadow-2xl"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#e8e4d8] pb-3">
                <h3 className="font-serif text-2xl font-bold text-[#1c1d1f]">
                  Scheme Editor
                </h3>
                <button
                  type="button"
                  onClick={() => setIsSchemeDrawerOpen(false)}
                  aria-label={t.drawerClose}
                  className="rounded-full border border-[#e8e4d8] bg-white p-2 text-[#444b4d]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-[#444b4d]">
                  Title (English)
                </label>
                <input
                  type="text"
                  required
                  value={editingScheme.title_en}
                  onChange={(e) =>
                    setEditingScheme({ ...editingScheme, title_en: e.target.value })
                  }
                  className="mt-1 min-h-[42px] w-full rounded-lg border border-[#dcd5c0] bg-white px-3 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-[#444b4d]">
                  Title (Odia / ଓଡ଼ିଆ)
                </label>
                <input
                  type="text"
                  required
                  value={editingScheme.title_or}
                  onChange={(e) =>
                    setEditingScheme({ ...editingScheme, title_or: e.target.value })
                  }
                  className="mt-1 min-h-[42px] w-full rounded-lg border border-[#dcd5c0] bg-white px-3 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-[#444b4d]">
                  Ministry / Department
                </label>
                <input
                  type="text"
                  value={editingScheme.ministry}
                  onChange={(e) =>
                    setEditingScheme({ ...editingScheme, ministry: e.target.value })
                  }
                  className="mt-1 min-h-[42px] w-full rounded-lg border border-[#dcd5c0] bg-white px-3 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-[#444b4d]">
                  Benefit (English)
                </label>
                <textarea
                  rows={2}
                  value={editingScheme.benefit_en}
                  onChange={(e) =>
                    setEditingScheme({ ...editingScheme, benefit_en: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-[#dcd5c0] bg-white p-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-[#444b4d]">
                  Benefit (Easy Odia / ଓଡ଼ିଆ)
                </label>
                <textarea
                  rows={2}
                  value={editingScheme.benefit_or}
                  onChange={(e) =>
                    setEditingScheme({ ...editingScheme, benefit_or: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-[#dcd5c0] bg-white p-2.5 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-[#444b4d]">
                    Min Members
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={editingScheme.min_members}
                    onChange={(e) =>
                      setEditingScheme({
                        ...editingScheme,
                        min_members: Number(e.target.value) || 8,
                      })
                    }
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-[#dcd5c0] bg-white px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-[#444b4d]">
                    Deadline
                  </label>
                  <input
                    type="text"
                    value={editingScheme.deadline}
                    onChange={(e) =>
                      setEditingScheme({ ...editingScheme, deadline: e.target.value })
                    }
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-[#dcd5c0] bg-white px-3 text-sm"
                  />
                </div>
              </div>

              <div>
                <span className="block text-xs font-bold uppercase text-[#444b4d]">
                  Target Enterprise Categories
                </span>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {(
                    [
                      "all",
                      "mango_pickle",
                      "ragi_millet",
                      "badi_spices",
                      "handloom_crafts",
                    ] as const
                  ).map((cat) => {
                    const selected = editingScheme.categories.includes(cat);
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => toggleSchemeCategory(cat)}
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          selected
                            ? "bg-[#993300] text-white"
                            : "border border-[#dcd5c0] bg-white text-[#444b4d]"
                        }`}
                      >
                        {cat === "all" ? "All" : CATEGORY_LABELS[cat].en}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 border-t border-[#e8e4d8] pt-4">
              <button
                type="button"
                onClick={() => setIsSchemeDrawerOpen(false)}
                className="min-h-[42px] rounded-lg border border-[#dcd5c0] bg-white px-4 text-xs font-bold text-[#444b4d]"
              >
                {t.drawerClose}
              </button>
              <button
                type="submit"
                className="min-h-[42px] rounded-lg bg-[#993300] px-5 text-xs font-bold text-white hover:bg-[#903000]"
              >
                {t.saveSchemeBtn}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* SHG Detail Slide-Over Drawer */}
      {selectedShg && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="h-full w-full max-w-md overflow-y-auto bg-[#FFFDEE] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e8e4d8] pb-3">
              <div>
                <h3 className="font-serif text-2xl font-bold text-[#1c1d1f]">
                  {selectedShg.name}
                </h3>
                <p className="text-xs font-semibold text-[#993300]">
                  {selectedShg.district} • {CATEGORY_LABELS[selectedShg.category].en}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedShg(null)}
                aria-label={t.drawerClose}
                className="rounded-full border border-[#e8e4d8] bg-white p-2 text-[#444b4d]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-[#e8e4d8] bg-white p-3.5">
                <p className="text-[11px] font-bold uppercase text-[#444b4d]">
                  Members
                </p>
                <p className="mt-1 font-mono text-2xl font-bold text-[#1c1d1f]">
                  {selectedShg.members}
                </p>
              </div>
              <div className="rounded-xl border border-[#e8e4d8] bg-white p-3.5">
                <p className="text-[11px] font-bold uppercase text-[#444b4d]">
                  Margin Health
                </p>
                <p className="mt-1 font-mono text-2xl font-bold text-[#059669]">
                  {selectedShg.marginPct}%
                </p>
              </div>
            </div>

            <h4 className="mt-6 text-xs font-bold uppercase tracking-wider text-[#993300]">
              Matched Govt Schemes
            </h4>
            <div className="mt-2 space-y-2">
              {schemes
                .filter((s) => s.active)
                .map((s) =>
                  scoreSchemeMatch(s, {
                    enterprise_category: selectedShg.category,
                    member_count: selectedShg.members,
                    district: selectedShg.district,
                  })
                )
                .filter((r) => r.isRecommended)
                .map(({ scheme, scorePct }) => (
                  <div
                    key={scheme.id}
                    className="rounded-xl border border-emerald-200 bg-white p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#1c1d1f]">
                        {lang === "or" ? scheme.title_or : scheme.title_en}
                      </span>
                      <span className="font-mono text-xs font-bold text-[#059669]">
                        {scorePct}%
                      </span>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      <LiveVoiceAssistant />
    </div>
  );
}
