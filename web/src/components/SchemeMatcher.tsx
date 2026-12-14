"use client";

import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Landmark,
  Search,
  Sparkles,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { SpeakButton } from "@/components/SpeakButton";
import { useAuth, type EnterpriseCategory } from "@/lib/auth";
import type { Lang } from "@/lib/i18n";
import {
  CATEGORY_LABELS,
  loadSchemes,
  scoreSchemeMatch,
  syncSchemesFromSupabase,
  type GovtScheme,
} from "@/lib/schemesData";
import { publishLiveSystemSnapshot } from "@/lib/liveSystemContext";
import { publishVoiceContext } from "@/lib/voiceEngine";

interface SchemeMatcherProps {
  lang: Lang;
  onToggleLang?: () => void;
  effectiveOnline: boolean;
}

const COPY = {
  en: {
    heading: "Govt Scheme Matcher (ସରକାରୀ ଯୋଜନା)",
    subheading:
      "Personalized Odisha & Central schemes matched to your SHG's product, member count, and district.",
    profileBanner: "Active SHG Profile",
    membersSuffix: "Members",
    sectionATitle: "Recommended for Your SHG",
    sectionASub: "High-fit schemes based on your enterprise & team size",
    matchSuffix: "% Match",
    sectionBTitle: "All Govt Schemes in Easy Odia",
    sectionBSub: "Search, filter by enterprise, and view step-by-step application checklists",
    searchPlaceholder: "Search schemes (e.g. PMFME, Millet, Mission Shakti)...",
    allCategories: "All",
    benefitLabel: "Key Benefit",
    eligibilityLabel: "Eligibility",
    deadlineLabel: "Deadline",
    checklistBtnShow: "View Application Steps",
    checklistBtnHide: "Hide Application Steps",
    noResults: "No matching active schemes found.",
  },
  or: {
    heading: "ସରକାରୀ ଯୋଜନା ମ୍ୟାଚର୍",
    subheading:
      "ଆପଣଙ୍କ SHG ର ଉତ୍ପାଦ, ସଦସ୍ୟ ସଂଖ୍ୟା ଓ ଜିଲ୍ଲା ଅନୁଯାୟୀ ଉପଯୁକ୍ତ ଓଡ଼ିଶା ଓ କେନ୍ଦ୍ର ସରକାରୀ ଯୋଜନା।",
    profileBanner: "ଆପଣଙ୍କ SHG ପ୍ରୋଫାଇଲ୍",
    membersSuffix: "ସଦସ୍ୟା",
    sectionATitle: "ସୁପାରିଶ କରାଯାଇଥିବା ଯୋଜନା",
    sectionASub: "ଆପଣଙ୍କ ଉଦ୍ୟୋଗ ଓ ସଦସ୍ୟ ସଂଖ୍ୟା ଅନୁଯାୟୀ ସର୍ବୋତ୍ତମ ଯୋଜନା",
    matchSuffix: "% ମେଳ",
    sectionBTitle: "ସମସ୍ତ ସରକାରୀ ଯୋଜନା (ସରଳ ଓଡ଼ିଆରେ)",
    sectionBSub: "ଖୋଜନ୍ତୁ ଏବଂ ପଦକ୍ଷେପ ଅନୁଯାୟୀ ଆବେଦନ ତାଲିକା ଦେଖନ୍ତୁ",
    searchPlaceholder: "ଯୋଜନା ଖୋଜନ୍ତୁ (ଉଦା: PMFME, ମିଲେଟ୍, ମିଶନ୍ ଶକ୍ତି)...",
    allCategories: "ସବୁ",
    benefitLabel: "ମୁଖ୍ୟ ଲାଭ",
    eligibilityLabel: "ଯୋଗ୍ୟତା",
    deadlineLabel: "ଶେଷ ତାରିଖ",
    checklistBtnShow: "ଆବେଦନ ପଦକ୍ଷେପ ଦେଖନ୍ତୁ",
    checklistBtnHide: "ପଦକ୍ଷେପ ଲୁଚାନ୍ତୁ",
    noResults: "କୌଣସି ସକ୍ରିୟ ଯୋଜନା ମିଳିଲା ନାହିଁ।",
  },
  hi: {
    heading: "सरकारी योजना मैचर (Govt Schemes)",
    subheading:
      "आपके SHG के उत्पाद, सदस्य संख्या और ज़िले के अनुसार ओडिशा और केंद्र की उपयुक्त सरकारी योजनाएँ।",
    profileBanner: "सक्रिय SHG प्रोफ़ाइल",
    membersSuffix: "सदस्या",
    sectionATitle: "आपके SHG के लिए अनुशंसित",
    sectionASub: "आपके उद्यम और टीम के आकार के अनुसार सर्वोत्तम योजनाएँ",
    matchSuffix: "% मेल",
    sectionBTitle: "सभी सरकारी योजनाएँ (सरल भाषा में)",
    sectionBSub: "खोजें, श्रेणी चुनें और आवेदन के चरण देखें",
    searchPlaceholder: "योजना खोजें (जैसे PMFME, रागी, मिशन शक्ति)...",
    allCategories: "सभी",
    benefitLabel: "मुख्य लाभ",
    eligibilityLabel: "पात्रता",
    deadlineLabel: "अंतिम तिथि",
    checklistBtnShow: "आवेदन चरण देखें",
    checklistBtnHide: "चरण छुपाएँ",
    noResults: "कोई सक्रिय योजना नहीं मिली।",
  },
} as const;

export function SchemeMatcher({
  lang,
  onToggleLang,
  effectiveOnline,
}: SchemeMatcherProps) {
  const { profile } = useAuth();
  const [schemes, setSchemes] = useState<GovtScheme[]>(() => loadSchemes());
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<EnterpriseCategory | "all">(
    "all"
  );
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const t = COPY[lang];

  useEffect(() => {
    if (!effectiveOnline) return;
    let active = true;
    syncSchemesFromSupabase().then((synced) => {
      if (active) setSchemes(synced);
    });
    return () => {
      active = false;
    };
  }, [effectiveOnline]);

  useEffect(() => {
    const handleStorage = () => setSchemes(loadSchemes());
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const activeSchemes = useMemo(
    () => schemes.filter((s) => s.active),
    [schemes]
  );

  const scoredResults = useMemo(() => {
    return activeSchemes
      .map((s) => scoreSchemeMatch(s, profile))
      .sort((a, b) => b.scorePct - a.scorePct);
  }, [activeSchemes, profile]);

  const recommended = useMemo(
    () => scoredResults.filter((r) => r.isRecommended),
    [scoredResults]
  );

  useEffect(() => {
    if (scoredResults.length === 0) return;
    publishVoiceContext({
      matchedSchemes: recommended
        .slice(0, 3)
        .map((r) => `${r.scheme.title_or}: ${r.scheme.benefit_or}`),
      matchedSchemesHi: recommended
        .slice(0, 3)
        .map((r) => `${r.scheme.title_en}: ${r.scheme.benefit_en}`),
    });
    publishLiveSystemSnapshot({
      matchedSchemes: scoredResults.map((r) => ({
        id: r.scheme.id,
        titleEn: r.scheme.title_en,
        titleOr: r.scheme.title_or,
        benefitEn: r.scheme.benefit_en,
        benefitOr: r.scheme.benefit_or,
        eligibilityEn: r.scheme.eligibility_en,
        eligibilityOr: r.scheme.eligibility_or,
        scorePct: r.scorePct,
        isRecommended: r.isRecommended,
      })),
    });
  }, [recommended, scoredResults]);

  const buildSchemeOdiaSpeech = (scheme: GovtScheme) => {
    const checklistText = scheme.checklist_or
      .map((step, i) => `ପଦକ୍ଷେପ ${i + 1}: ${step}`)
      .join("। ");
    return `${scheme.title_or}। ଲାଭ: ${scheme.benefit_or}। ଯୋଗ୍ୟତା: ${scheme.eligibility_or}। ଆବେଦନ ପଦକ୍ଷେପ: ${checklistText}`;
  };

  const buildSchemeHindiSpeech = (scheme: GovtScheme) => {
    const checklistText = scheme.checklist_en
      .map((step, i) => `चरण ${i + 1}: ${step}`)
      .join("। ");
    return `${scheme.title_en}। लाभ: ${scheme.benefit_en}। पात्रता: ${scheme.eligibility_en}। आवेदन के चरण: ${checklistText}`;
  };

  const buildSchemeEnglishSpeech = (scheme: GovtScheme) => {
    return `${scheme.title_en}. Benefit: ${scheme.benefit_en}. Eligibility: ${scheme.eligibility_en}.`;
  };

  const filteredAll = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return scoredResults.filter(({ scheme }) => {
      const catOk =
        categoryFilter === "all" ||
        scheme.categories.includes("all") ||
        scheme.categories.includes(categoryFilter);
      if (!catOk) return false;
      if (!q) return true;
      return (
        scheme.title_en.toLowerCase().includes(q) ||
        scheme.title_or.toLowerCase().includes(q) ||
        scheme.ministry.toLowerCase().includes(q) ||
        scheme.benefit_en.toLowerCase().includes(q) ||
        scheme.benefit_or.toLowerCase().includes(q)
      );
    });
  }, [scoredResults, searchQuery, categoryFilter]);

  const catLabel = CATEGORY_LABELS[profile.enterprise_category];

  return (
    <div className="space-y-6">
      {/* Header + Profile Strip */}
      <section className="rounded-2xl border border-[#E5DFD3] bg-[#FFFDF8] p-4 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl font-bold text-[#1c1d1f] sm:text-3xl">
              {t.heading}
            </h2>
            <p className="mt-1 text-sm text-[#444b4d]">{t.subheading}</p>
          </div>

          {onToggleLang && (
            <button
              type="button"
              onClick={onToggleLang}
              className="inline-flex min-h-[40px] items-center rounded-lg border border-[#dcd5c0] bg-[#fffdee] px-3 py-1.5 text-xs font-bold text-[#1c1d1f] transition hover:border-[#993300]"
            >
              <span className={lang === "en" ? "text-[#993300]" : "text-[#444b4d]"}>
                EN
              </span>
              <span className="mx-1.5 text-[#c8c2b4]">/</span>
              <span className={lang === "or" ? "text-[#993300]" : "text-[#444b4d]"}>
                ଓଡ଼ିଆ
              </span>
            </button>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-[#e8e4d8] bg-[#fffdee] px-3.5 py-2.5 text-xs font-semibold text-[#1c1d1f]">
          <span className="font-bold uppercase tracking-wider text-[#993300]">
            {t.profileBanner}:
          </span>
          <span className="rounded-full bg-white px-2.5 py-1 border border-[#e8e4d8]">
            {profile.shg_name}
          </span>
          <span className="rounded-full bg-white px-2.5 py-1 border border-[#e8e4d8]">
            {lang === "or" ? catLabel.or : catLabel.en}
          </span>
          <span className="rounded-full bg-white px-2.5 py-1 border border-[#e8e4d8]">
            {profile.member_count} {t.membersSuffix}
          </span>
          <span className="rounded-full bg-white px-2.5 py-1 border border-[#e8e4d8]">
            {profile.district}
          </span>
        </div>
      </section>

      {/* Section A: Recommended for Your SHG */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-[#993300]" aria-hidden="true" />
          <div>
            <h3 className="text-lg font-extrabold text-[#1c1d1f]">
              {t.sectionATitle}
            </h3>
            <p className="text-xs text-[#444b4d]">{t.sectionASub}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {recommended.map(({ scheme, scorePct, reasonsEn, reasonsOr }) => {
            const reasons = lang === "or" ? reasonsOr : reasonsEn;
            return (
              <article
                key={scheme.id}
                className="flex flex-col justify-between rounded-2xl border-2 border-emerald-200 bg-white p-5 shadow-sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 font-mono text-xs font-extrabold text-[#059669]">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {scorePct}
                      {t.matchSuffix}
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      <SpeakButton
                        textOr={buildSchemeOdiaSpeech(scheme)}
                        textHi={buildSchemeHindiSpeech(scheme)}
                        textEn={buildSchemeEnglishSpeech(scheme)}
                        compact
                      />
                      <span className="text-[11px] font-semibold text-[#444b4d]">
                        {scheme.deadline}
                      </span>
                    </div>
                  </div>

                  <h4 className="mt-3 font-serif text-xl font-bold leading-snug text-[#1c1d1f]">
                    {lang === "or" ? scheme.title_or : scheme.title_en}
                  </h4>
                  <p className="mt-1 text-xs font-semibold text-[#993300]">
                    {scheme.ministry}
                  </p>

                  <p className="mt-3 text-sm leading-relaxed text-[#444b4d]">
                    {lang === "or" ? scheme.benefit_or : scheme.benefit_en}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[#f0ece0] pt-3">
                  {reasons.map((r) => (
                    <span
                      key={r}
                      className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-900"
                    >
                      {r}
                    </span>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Section B: All Govt Schemes in Easy Odia */}
      <section className="rounded-2xl border border-[#E5DFD3] bg-[#FFFDF8] p-4 shadow-sm sm:p-6">
        <div className="flex items-center gap-2">
          <Landmark className="h-5 w-5 text-[#993300]" aria-hidden="true" />
          <div>
            <h3 className="text-lg font-extrabold text-[#1c1d1f]">
              {t.sectionBTitle}
            </h3>
            <p className="text-xs text-[#444b4d]">{t.sectionBSub}</p>
          </div>
        </div>

        {/* Search & Category Filter */}
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#444b4d]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="min-h-[44px] w-full rounded-xl border border-[#dcd5c0] bg-white pl-9 pr-3 text-sm text-[#1c1d1f] outline-none focus:border-[#993300]"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                "all",
                "mango_pickle",
                "ragi_millet",
                "badi_spices",
                "handloom_crafts",
              ] as const
            ).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`min-h-[38px] rounded-full px-3 py-1 text-xs font-bold transition ${
                  categoryFilter === cat
                    ? "bg-[#993300] text-white"
                    : "border border-[#dcd5c0] bg-white text-[#444b4d] hover:border-[#993300]"
                }`}
              >
                {cat === "all"
                  ? t.allCategories
                  : lang === "or"
                    ? CATEGORY_LABELS[cat].or
                    : CATEGORY_LABELS[cat].en}
              </button>
            ))}
          </div>
        </div>

        {/* Scheme Accordion List */}
        <div className="mt-5 space-y-3">
          {filteredAll.length === 0 ? (
            <p className="rounded-xl border border-[#e8e4d8] bg-white p-4 text-center text-sm text-[#444b4d]">
              {t.noResults}
            </p>
          ) : (
            filteredAll.map(({ scheme, scorePct }) => {
              const isOpen = expandedId === scheme.id;
              const steps =
                lang === "or" ? scheme.checklist_or : scheme.checklist_en;
              return (
                <article
                  key={scheme.id}
                  className="rounded-xl border border-[#e8e4d8] bg-white p-4 transition hover:border-[#d2ccb8]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="max-w-2xl">
                      <h4 className="font-serif text-lg font-bold text-[#1c1d1f]">
                        {lang === "or" ? scheme.title_or : scheme.title_en}
                      </h4>
                      <p className="text-xs font-semibold text-[#993300]">
                        {scheme.ministry}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <SpeakButton
                        textOr={buildSchemeOdiaSpeech(scheme)}
                        textHi={buildSchemeHindiSpeech(scheme)}
                        textEn={buildSchemeEnglishSpeech(scheme)}
                        compact
                      />
                      <span className="rounded-full bg-[#fffdee] px-2.5 py-1 font-mono text-xs font-bold text-[#1c1d1f] border border-[#e8e4d8]">
                        {scorePct}
                        {t.matchSuffix}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-1 gap-2 text-xs leading-relaxed text-[#444b4d] sm:grid-cols-2">
                    <div>
                      <span className="font-bold text-[#1c1d1f]">
                        {t.benefitLabel}:{" "}
                      </span>
                      {lang === "or" ? scheme.benefit_or : scheme.benefit_en}
                    </div>
                    <div>
                      <span className="font-bold text-[#1c1d1f]">
                        {t.eligibilityLabel}:{" "}
                      </span>
                      {lang === "or"
                        ? scheme.eligibility_or
                        : scheme.eligibility_en}
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-[#f0ece0] pt-3">
                    <span className="text-xs font-medium text-[#444b4d]">
                      <strong className="text-[#1c1d1f]">{t.deadlineLabel}:</strong>{" "}
                      {scheme.deadline}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedId((prev) =>
                          prev === scheme.id ? null : scheme.id
                        )
                      }
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#993300] hover:underline"
                    >
                      <span>
                        {isOpen ? t.checklistBtnHide : t.checklistBtnShow}
                      </span>
                      {isOpen ? (
                        <ChevronUp className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>

                  {isOpen && (
                    <ol className="mt-3 space-y-2 rounded-lg bg-[#fffdee] p-3.5 text-xs text-[#1c1d1f] border border-[#e8e4d8]">
                      {steps.map((stepText, idx) => (
                        <li key={stepText} className="flex items-start gap-2">
                          <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#993300] font-mono text-[11px] font-bold text-white">
                            {idx + 1}
                          </span>
                          <span className="pt-0.5 leading-5">{stepText}</span>
                        </li>
                      ))}
                    </ol>
                  )}
                </article>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
