"use client";

import { Capacitor } from "@capacitor/core";
import {
  ArrowRight,
  CheckCircle2,
  Download,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useLang } from "@/lib/LanguageContext";

function subscribeReducedMotion(callback: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

type LegalModalType = "privacy" | "terms" | null;

const APK_RELEASES_URL =
  "https://github.com/chandan3669/sanghaflow/releases/latest/download/SanghaFlow.apk";

const COPY = {
  en: {
    statusPill: "OFFLINE-FIRST • 2G/3G/5G READY",
    signIn: "Sign In",
    launchApp: "Get Started",
    nav: [
      { label: "THE STORY", href: "#story" },
      { label: "HOW IT WORKS", href: "#how-it-works" },
      { label: "BULK POOLS", href: "#bulk-pools" },
      { label: "MANDI AI", href: "#mandi-ai" },
      { label: "ANDROID APK", href: "#android-apk" },
    ],
    heroTitleTop: "SanghaFlow",
    heroTitlePrefix: "Intelligence that ",
    heroTitleAccent: "Empowers",
    quoteLine2:
      "“Plan together, buy wholesale, sell at the right mandi price—every SHG rupee protected.”",
    subHeadline:
      "From Mango Pickles to Millet Laddus & Handlooms — SanghaFlow pools rural buying power, predicts mandi prices, and protects every SHG's profit before it is even made.",
    primaryCta: "Get Started",
    secondaryCta: "Explore Platform",
    productsHeading: "WHAT OUR SHGS MAKE",
    products: [
      {
        image: "/art/pickle.webp",
        alt: "Clay jar and green mangoes illustration",
        title: "Mango Pickle",
        subtitle: "Raw mango, mustard oil & spice mix pooling",
      },
      {
        image: "/art/millet.webp",
        alt: "Brass plate with ragi laddus illustration",
        title: "Ragi Laddu & Millet Cookies",
        subtitle: "Ragi flour & jaggery wholesale sourcing",
      },
      {
        image: "/art/spices.webp",
        alt: "Folk art spices and ingredients illustration",
        title: "Badi, Urad Papad & Turmeric",
        subtitle: "Urad dal, raw turmeric & spice mix MOQs",
      },
      {
        image: "/art/handloom.webp",
        alt: "Handloom fabric with wooden shuttle illustration",
        title: "Handloom & Crafts",
        subtitle: "Thread, dye & rural artisan cooperatives",
      },
    ],
    impact: [
      {
        value: "10–25%",
        label: "Wholesale Raw Material Cost Saved",
      },
      {
        value: "₹4,204+",
        label: "Verified Cluster Savings per Cycle",
      },
      {
        value: "4.37 MB",
        label: "Offline-Ready Android App (Works on 2G/3G)",
      },
    ],
    modulesEyebrow: "COOPERATIVE ARCHITECTURE",
    modulesHeading: "Built for Maushis & CLF Coordinators",
    modulesSub:
      "Every screen is engineered for low-literacy thumb comfort, intermittent village connectivity, and transparent wholesale math.",
    modules: [
      {
        id: "how-it-works",
        chapter: "01",
        title: "Maushi Planner & Margin Guard",
        body: "48px+ thumb steppers, Auto-BOM raw material decomposition, and live Margin Guard before production begins.",
        badgeLabel: "Healthy Margin ≥20%",
        badgeTone: "emerald" as const,
        metaLeft: "Low <15% Alert",
        metaRight: "Auto-BOM Active",
      },
      {
        id: "bulk-pools",
        chapter: "02",
        title: "CLF Cooperative Bulk Pooling",
        body: "Pools micro-orders across Khordha, Puri, Pipili & Cuttack SHGs to unlock 100% wholesale MOQs with zero duplicate sync.",
        badgeLabel: "100% MOQ UNLOCKED",
        badgeTone: "emerald" as const,
        metaLeft: "4 Odisha Clusters",
        metaRight: "Idempotent Sync",
      },
      {
        id: "mandi-ai",
        chapter: "03",
        title: "Explainable Odia AI Mandi Forecaster",
        body: "LightGBM + exact Tree SHAP next-week mandi forecasts translated into natural Odia (ଓଡ଼ିଆ) & English.",
        badgeLabel: "LOCK BULK POOL NOW",
        badgeTone: "terracotta" as const,
        metaLeft: "Tree SHAP Verified",
        metaRight: "HOLD / WAIT Signal",
      },
      {
        id: "govt-schemes",
        chapter: "04",
        title: "Govt Scheme Matcher (ସରକାରୀ ଯୋଜନା)",
        body: "Matches each SHG's profile (product category, member count, district) with eligible Odisha & Central schemes (Mission Shakti, PMFME, Odisha Millet Mission, NRLM) and explains benefits & eligibility in simple Odia (ଓଡ଼ିଆ).",
        badgeLabel: "Odia Eligibility Guide",
        badgeTone: "emerald" as const,
        metaLeft: "Mission Shakti • PMFME",
        metaRight: "Odisha Millet • NRLM",
      },
    ],
    apkHeadline: "Install SanghaFlow on Any Budget Android Phone",
    apkSub:
      "Designed to run smoothly on entry-level Android devices in rural Odisha with zero signal dependencies.",
    apkBullets: [
      "IndexedDB Offline Queue",
      "Idempotent Sync",
      "Bilingual EN / ଓଡ଼ିଆ",
      "100% Free for SHGs",
    ],
    apkDownloadBtn: "Download SanghaFlow.apk (4.37 MB)",
    qrTitle: "Scan to Install APK",
    qrSub: "Official Android Build • v1.0",
    qrStatus: "100% MOQ UNLOCKED",
    footerTagline: "Algorithm • Logic • Data • Response • Optimization",
    footerEvent: "ICDCIT 2027 • Track 2: Smart Rural Economy",
    footerLinks: {
      privacy: "Privacy Policy",
      terms: "Terms & Conditions",
    },
    legal: {
      privacyTitle: "Privacy Policy",
      privacyBody:
        "SanghaFlow stores SHG production plans locally in your device's IndexedDB so you can work without internet. Cooperative pool quantities are synced only when you choose to go online, using idempotent keys to prevent duplicate orders. No personal data is sold or shared with third-party advertisers.",
      termsTitle: "Terms & Conditions",
      termsBody:
        "SanghaFlow is provided free of charge for Women Self-Help Groups (SHGs) and Cluster Level Federations (CLFs). Mandi price forecasts and SHAP explanations are advisory decision-support tools; final procurement and pricing decisions remain with the SHG and CLF coordinators.",
      close: "Close",
    },
  },
  or: {
    statusPill: "ଅଫ୍‌ଲାଇନ୍-ପ୍ରଥମ • 2G/3G/5G ପ୍ରସ୍ତୁତ",
    signIn: "ସାଇନ୍ ଇନ୍",
    launchApp: "ଆରମ୍ଭ କରନ୍ତୁ",
    nav: [
      { label: "କାହାଣୀ", href: "#story" },
      { label: "କିପରି କାମ କରେ", href: "#how-it-works" },
      { label: "ବଲ୍କ ପୁଲ୍", href: "#bulk-pools" },
      { label: "ମଣ୍ଡି AI", href: "#mandi-ai" },
      { label: "ଆଣ୍ଡ୍ରଏଡ୍ APK", href: "#android-apk" },
    ],
    heroTitleTop: "SanghaFlow",
    heroTitlePrefix: "ବୁଦ୍ଧିମତ୍ତା ଯାହା ",
    heroTitleAccent: "ସଶକ୍ତ କରେ",
    quoteLine2:
      "“ଏକାଠି ଯୋଜନା, ପାଇକାରୀ କ୍ରୟ ଓ ସଠିକ୍ ମଣ୍ଡି ଦର—ପ୍ରତିଟି SHG ଟଙ୍କା ସୁରକ୍ଷିତ।”",
    subHeadline:
      "ଆମ୍ବ ଆଚାର ଠାରୁ ମାଣ୍ଡିଆ ଲଡୁ ଓ ହସ୍ତତନ୍ତ ପର୍ଯ୍ୟନ୍ତ — ସଂଘଫ୍ଲୋ ଗ୍ରାମୀଣ ମହିଳା ଗୋଷ୍ଠୀଙ୍କ ଏକତ୍ର କ୍ରୟ ଶକ୍ତି ବଢ଼ାଏ ଓ ଲାଭ ସୁରକ୍ଷିତ ରଖେ।",
    primaryCta: "ଆରମ୍ଭ କରନ୍ତୁ",
    secondaryCta: "ପ୍ଲାଟଫର୍ମ ଦେଖନ୍ତୁ",
    productsHeading: "ଆମ SHG ଗୁଡ଼ିକ କ’ଣ ତିଆରି କରନ୍ତି",
    products: [
      {
        image: "/art/pickle.webp",
        alt: "ମାଟି ହାଣ୍ଡି ଓ କଞ୍ଚା ଆମ୍ବ ଚିତ୍ର",
        title: "ଆମ୍ବ ଆଚାର (Mango Pickle)",
        subtitle: "କଞ୍ଚା ଆମ୍ବ, ସୋରିଷ ତେଲ ଓ ମସଲା ବଲ୍କ କ୍ରୟ",
      },
      {
        image: "/art/millet.webp",
        alt: "ପିତ୍ତଳ ଥାଳିରେ ମାଣ୍ଡିଆ ଲଡୁ ଚିତ୍ର",
        title: "ମାଣ୍ଡିଆ ଲଡୁ ଓ ମିଲେଟ୍",
        subtitle: "ଓଡ଼ିଶା ମିଲେଟ୍ ମିଶନ୍ ଶସ୍ୟ ସଂଗ୍ରହ",
      },
      {
        image: "/art/spices.webp",
        alt: "ଲୋକକଳା ଶୈଳୀରେ ମସଲା ଓ ଡାଲି ଚିତ୍ର",
        title: "ବଡ଼ି, ପାମ୍ପଡ଼ ଓ ମସଲା",
        subtitle: "ଡାଲି, ହଳଦୀ ଓ ଲଙ୍କା ପାଇକାରୀ MOQ",
      },
      {
        image: "/art/handloom.webp",
        alt: "କାଠ ତନ୍ତ ଓ ହସ୍ତତନ୍ତ କପଡ଼ା ଚିତ୍ର",
        title: "ହସ୍ତତନ୍ତ ଓ ହସ୍ତଶିଳ୍ପ",
        subtitle: "ସୂତା, ରଙ୍ଗ ଓ ଗ୍ରାମୀଣ କାରିଗର ସମବାୟ",
      },
    ],
    impact: [
      {
        value: "10–25%",
        label: "ପାଇକାରୀ କଞ୍ଚାମାଲ ଖର୍ଚ୍ଚ ସଞ୍ଚୟ",
      },
      {
        value: "₹4,204+",
        label: "ପ୍ରତି ଚକ୍ରରେ ପ୍ରମାଣିତ କ୍ଲଷ୍ଟର ସଞ୍ଚୟ",
      },
      {
        value: "4.37 MB",
        label: "ଅଫ୍‌ଲାଇନ୍ ଆଣ୍ଡ୍ରଏଡ୍ ଆପ୍ (2G/3G ରେ ଚାଲେ)",
      },
    ],
    modulesEyebrow: "ସମବାୟ ପ୍ରଣାଳୀ",
    modulesHeading: "ମାଉସୀ ଓ CLF ସଂଯୋଜକଙ୍କ ପାଇଁ ନିର୍ମିତ",
    modulesSub:
      "ପ୍ରତିଟି ସ୍କ୍ରିନ୍ ସହଜ ସ୍ପର୍ଶ, ଦୁର୍ବଳ ନେଟୱାର୍କ ଏବଂ ସ୍ୱଚ୍ଛ ପାଇକାରୀ ହିସାବ ପାଇଁ ପ୍ରସ୍ତୁତ।",
    modules: [
      {
        id: "how-it-works",
        chapter: "01",
        title: "ମାଉସୀ ପ୍ଲାନର୍ ଓ ମାର୍ଜିନ୍ ଗାର୍ଡ",
        body: "୪୮px+ ବଡ଼ ବଟନ୍, ଅଟୋ-BOM କଞ୍ଚାମାଲ ହିସାବ ଏବଂ ଉତ୍ପାଦନ ପୂର୍ବରୁ ଲାଇଭ୍ ମାର୍ଜିନ୍ ସୁରକ୍ଷା।",
        badgeLabel: "ସୁସ୍ଥ ମାର୍ଜିନ୍ ≥20%",
        badgeTone: "emerald" as const,
        metaLeft: "କମ୍ <15% ସତର୍କତା",
        metaRight: "ଅଟୋ-BOM ସକ୍ରିୟ",
      },
      {
        id: "bulk-pools",
        chapter: "02",
        title: "CLF ସମବାୟ ବଲ୍କ ପୁଲିଂ",
        body: "ଖୋର୍ଦ୍ଧା, ପୁରୀ, ପିପିଲି ଓ କଟକ SHG ଅର୍ଡରକୁ ଏକାଠି କରି ୧୦୦% ପାଇକାରୀ MOQ ଖୋଲେ।",
        badgeLabel: "୧୦୦% MOQ ଅନଲକ୍",
        badgeTone: "emerald" as const,
        metaLeft: "୪ଟି ଓଡ଼ିଶା କ୍ଲଷ୍ଟର",
        metaRight: "ଶୂନ୍ୟ ଡୁପ୍ଲିକେଟ୍ ସିଙ୍କ୍",
      },
      {
        id: "mandi-ai",
        chapter: "03",
        title: "ବ୍ୟାଖ୍ୟାଯୋଗ୍ୟ ଓଡ଼ିଆ AI ମଣ୍ଡି ପୂର୍ବାନୁମାନ",
        body: "LightGBM + Tree SHAP ଆଗାମୀ ସପ୍ତାହର ମଣ୍ଡି ଦର ଓଡ଼ିଆ ଓ ଇଂରାଜୀରେ ସହଜରେ ବୁଝାଏ।",
        badgeLabel: "ଏବେ ବଲ୍କ ପୁଲ୍ ଲକ୍ କରନ୍ତୁ",
        badgeTone: "terracotta" as const,
        metaLeft: "Tree SHAP ପ୍ରମାଣିତ",
        metaRight: "WAIT / ଅପେକ୍ଷା ସଙ୍କେତ",
      },
      {
        id: "govt-schemes",
        chapter: "04",
        title: "ସରକାରୀ ଯୋଜନା ମ୍ୟାଚର୍ (Govt Scheme Matcher)",
        body: "ପ୍ରତିଟି SHG ର ଉତ୍ପାଦ, ସଦସ୍ୟ ସଂଖ୍ୟା ଓ ଜିଲ୍ଲା ଅନୁଯାୟୀ ମିଶନ୍ ଶକ୍ତି, PMFME, ଓଡ଼ିଶା ମିଲେଟ୍ ମିଶନ୍ ଓ NRLM ଯୋଜନାର ଯୋଗ୍ୟତା ଓ ଲାଭ ସରଳ ଓଡ଼ିଆରେ ବୁଝାଏ।",
        badgeLabel: "ଓଡ଼ିଆ ଯୋଗ୍ୟତା ଗାଇଡ୍",
        badgeTone: "emerald" as const,
        metaLeft: "Mission Shakti • PMFME",
        metaRight: "Odisha Millet • NRLM",
      },
    ],
    apkHeadline: "ଯେକୌଣସି ସାଧାରଣ ଆଣ୍ଡ୍ରଏଡ୍ ଫୋନରେ SanghaFlow ଇନଷ୍ଟଲ୍ କରନ୍ତୁ",
    apkSub:
      "ଗ୍ରାମୀଣ ଓଡ଼ିଶାର କମ୍ ଦାମୀ ଆଣ୍ଡ୍ରଏଡ୍ ଫୋନରେ ବିନା ଇଣ୍ଟରନେଟରେ ସୁରୁଖୁରୁରେ ଚାଲିବା ପାଇଁ ନିର୍ମିତ।",
    apkBullets: [
      "IndexedDB ଅଫ୍‌ଲାଇନ୍ କ୍ୟୁ",
      "Idempotent ସିଙ୍କ୍",
      "ଦ୍ୱିଭାଷୀ EN / ଓଡ଼ିଆ",
      "SHG ପାଇଁ ୧୦୦% ମାଗଣା",
    ],
    apkDownloadBtn: "SanghaFlow.apk ଡାଉନଲୋଡ୍ (4.37 MB)",
    qrTitle: "APK ପାଇଁ ସ୍କାନ୍ କରନ୍ତୁ",
    qrSub: "ଅଫିସିଆଲ୍ ଆଣ୍ଡ୍ରଏଡ୍ ବିଲ୍ଡ • v1.0",
    qrStatus: "୧୦୦% MOQ ଅନଲକ୍",
    footerTagline: "Algorithm • Logic • Data • Response • Optimization",
    footerEvent: "ICDCIT 2027 • Track 2: Smart Rural Economy",
    footerLinks: {
      privacy: "ଗୋପନୀୟତା ନୀତି",
      terms: "ନିୟମ ଓ ସର୍ତ୍ତାବଳୀ",
    },
    legal: {
      privacyTitle: "ଗୋପନୀୟତା ନୀତି (Privacy Policy)",
      privacyBody:
        "SanghaFlow ଆପଣଙ୍କ SHG ଉତ୍ପାଦନ ଯୋଜନାକୁ ଆପଣଙ୍କ ଫୋନର IndexedDB-ରେ ସୁରକ୍ଷିତ ରଖେ যাতে ଆପଣ ବିନା ଇଣ୍ଟରନେଟରେ କାମ କରିପାରିବେ। କୌଣସି ବ୍ୟକ୍ତିଗତ ତଥ୍ୟ ବିଜ୍ଞାପନଦାତାଙ୍କୁ ବିକ୍ରି କରାଯାଏ ନାହିଁ।",
      termsTitle: "ନିୟମ ଓ ସର୍ତ୍ତାବଳୀ (Terms & Conditions)",
      termsBody:
        "ମହିଳା ସ୍ୱୟଂ ସହାୟକ ଗୋଷ୍ଠୀ (SHG) ଏବଂ CLF ସଂଯୋଜକଙ୍କ ପାଇଁ SanghaFlow ସମ୍ପୂର୍ଣ୍ଣ ମାଗଣା। ମଣ୍ଡି ଦର ପୂର୍ବାନୁମାନ କେବଳ ସହାୟକ ସୂଚନା; ଚୂଡ଼ାନ୍ତ କ୍ରୟ ଓ ବିକ୍ରୟ ନିଷ୍ପତ୍ତି SHG ସଦସ୍ୟଙ୍କ ଅଧୀନରେ ରହିବ।",
      close: "ବନ୍ଦ କରନ୍ତୁ",
    },
  },
} as const;

export default function LandingPage() {
  const router = useRouter();
  const { lang, toggleLang } = useLang();
  const [legalModal, setLegalModal] = useState<LegalModalType>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const heroOverlayRef = useRef<HTMLDivElement | null>(null);
  const dockedLogoRef = useRef<HTMLImageElement | null>(null);

  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );

  // 3-second intro animation state: "center" -> "docking" -> "done"
  const [introPhase, setIntroPhase] = useState<"center" | "docking" | "done">("center");
  const [dockTransform, setDockTransform] = useState<{
    dx: number;
    dy: number;
    scale: number;
  } | null>(null);

  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }

    const dockTimer = window.setTimeout(() => {
      const targetEl = dockedLogoRef.current;
      if (targetEl) {
        const rect = targetEl.getBoundingClientRect();
        const targetCenterX = rect.left + rect.width / 2;
        // Compensate for header's initial -80px slide-down offset
        const targetCenterY = rect.top + 80 + rect.height / 2;
        const viewCenterX = window.innerWidth / 2;
        const viewCenterY = window.innerHeight / 2;
        const introSize = window.innerWidth >= 640 ? 224 : 176;
        const scale = rect.height > 0 ? rect.height / introSize : 0.25;

        setDockTransform({
          dx: targetCenterX - viewCenterX,
          dy: targetCenterY - viewCenterY,
          scale,
        });
      }
      setIntroPhase("docking");
    }, 4000);

    const doneTimer = window.setTimeout(() => {
      setIntroPhase("done");
    }, 4850);

    return () => {
      window.clearTimeout(dockTimer);
      window.clearTimeout(doneTimer);
    };
  }, [prefersReducedMotion]);

  const effectivePhase = prefersReducedMotion ? "done" : introPhase;
  const isContentVisible = effectivePhase !== "center";

  // Scroll-scrubbed video playback with smooth rAF interpolation
  useEffect(() => {
    const video = videoRef.current;
    const track = trackRef.current;
    if (!video || !track) return;

    let rafId = 0;
    let targetProgress = 0;
    let currentProgress = 0;

    const handleLoadedMetadata = () => {
      video.pause();
      if (Number.isFinite(video.duration) && video.duration > 0) {
        video.currentTime = currentProgress * video.duration;
      }
    };

    const computeTargetProgress = () => {
      const totalScrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      // Start scrubbing immediately as user scrolls down from the top
      const scrolled = Math.max(0, window.scrollY);
      targetProgress = Math.min(1, Math.max(0, scrolled / totalScrollable));
    };

    const syncOverlay = (progress: number) => {
      const overlay = heroOverlayRef.current;
      if (!overlay) return;
      // Fade out smoothly across the first 38% of the hero track as the hands enter
      const fadeProgress = Math.min(1, Math.max(0, progress / 0.38));
      const easedFade = fadeProgress * fadeProgress * (3 - 2 * fadeProgress);
      const opacity = Math.max(0, 1 - easedFade);
      const liftY = prefersReducedMotion ? 0 : -48 * easedFade;
      overlay.style.opacity = opacity.toFixed(3);
      overlay.style.transform = `translate3d(0, ${liftY.toFixed(1)}px, 0)`;
      overlay.style.visibility = opacity <= 0.01 ? "hidden" : "visible";
    };

    const tick = () => {
      const diff = targetProgress - currentProgress;
      if (Math.abs(diff) > 0.0004) {
        currentProgress += diff * 0.1;
        syncOverlay(currentProgress);
        if (
          !video.seeking &&
          video.readyState >= 2 &&
          Number.isFinite(video.duration) &&
          video.duration > 0
        ) {
          const nextTime = currentProgress * video.duration;
          if (Math.abs(video.currentTime - nextTime) > 0.008) {
            video.currentTime = nextTime;
          }
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    video.pause();
    video.addEventListener("loadedmetadata", handleLoadedMetadata);
    window.addEventListener("scroll", computeTargetProgress, { passive: true });
    window.addEventListener("resize", computeTargetProgress, { passive: true });
    computeTargetProgress();
    currentProgress = targetProgress;
    syncOverlay(currentProgress);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      video.removeEventListener("loadedmetadata", handleLoadedMetadata);
      window.removeEventListener("scroll", computeTargetProgress);
      window.removeEventListener("resize", computeTargetProgress);
    };
  }, [prefersReducedMotion]);

  // Inside Capacitor Android APK, skip the marketing landing page and open the app directly
  useEffect(() => {
    if (typeof window !== "undefined" && Capacitor.isNativePlatform()) {
      router.replace("/dashboard");
    }
  }, [router]);

  const t = COPY[lang === "or" ? "or" : "en"];

  return (
    <div className="min-h-screen bg-[#fffdee] text-[#1c1d1f]">
      {/* 3-Second Intro Overlay (Phase 1: 0.0s-2.8s center, Phase 2: 2.8s-3.65s dock to top-left) */}
      {effectivePhase !== "done" && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center"
        >
          {/* Warm Parchment Backdrop that fades out as logo docks */}
          <div
            className="absolute inset-0 bg-[#fffdee] transition-opacity duration-[650ms] ease-out"
            style={{ opacity: effectivePhase === "docking" ? 0 : 1 }}
          />

          {/* Center-to-Top-Left Animated Logo */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/art/logo.png"
            alt=""
            width={224}
            height={224}
            style={{
              transform:
                effectivePhase === "docking" && dockTransform
                  ? `translate3d(${dockTransform.dx}px, ${dockTransform.dy}px, 0) scale(${dockTransform.scale})`
                  : "translate3d(0, 0, 0) scale(1)",
              transition: "transform 850ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
            className="animate-editorial-enter relative z-10 h-44 w-auto object-contain sm:h-56"
          />
        </div>
      )}

      {/* 1. Single-Row Sticky Heritage Header (slides down on Phase 3) */}
      <header
        style={{
          transform: isContentVisible
            ? "translate3d(0, 0, 0)"
            : "translate3d(0, -80px, 0)",
          opacity: isContentVisible ? 1 : 0,
          transition:
            "transform 700ms cubic-bezier(0.22, 1, 0.36, 1), opacity 600ms ease-out",
        }}
        className="sticky top-0 z-40 w-full border-b border-[#e2dcc8] bg-[#f5f0dc]/95 backdrop-blur-sm"
      >
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          {/* Left: Brand Emblem */}
          <Link
            href="/"
            aria-label="SanghaFlow Home"
            className="group flex shrink-0 items-center"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={dockedLogoRef}
              src="/art/logo.png"
              alt="SanghaFlow Heritage Emblem"
              width={180}
              height={110}
              style={{ opacity: effectivePhase === "done" ? 1 : 0 }}
              className="h-12 w-auto object-contain transition-transform duration-300 group-hover:scale-[1.03] sm:h-14"
            />
          </Link>

          {/* Center: Pipe-Separated Navigation */}
          <nav
            aria-label="Primary sections"
            className="order-3 flex w-full flex-wrap items-center justify-center gap-y-1 border-t border-[#e2dcc8] pt-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#444b4d] lg:order-2 lg:w-auto lg:border-t-0 lg:pt-0 lg:text-[11px]"
          >
            {t.nav.map((item, idx) => (
              <span key={item.href} className="inline-flex items-center">
                {idx > 0 && (
                  <span className="mx-2.5 select-none text-[#cfc8b2] xl:mx-3.5" aria-hidden="true">
                    |
                  </span>
                )}
                <a
                  href={item.href}
                  className="py-1 transition duration-200 hover:text-[#993300]"
                >
                  {item.label}
                </a>
              </span>
            ))}
          </nav>

          {/* Right: Language Toggle, Sign In & Primary CTA */}
          <div className="order-2 flex items-center gap-2.5 lg:order-3 sm:gap-3">
            <button
              type="button"
              onClick={toggleLang}
              aria-label="Toggle language between English and Odia"
              className="inline-flex min-h-[36px] items-center rounded-[4px] border border-[#dcd5c0] bg-[#fffdee] px-2.5 py-1 text-xs font-semibold tracking-wide text-[#1c1d1f] transition duration-200 hover:border-[#993300] hover:text-[#993300] sm:px-3"
            >
              <span className={lang === "en" ? "font-bold text-[#993300]" : "text-[#444b4d]"}>
                EN
              </span>
              <span className="mx-1.5 text-[#c8c2b4]">/</span>
              <span className={lang === "or" ? "font-bold text-[#993300]" : "text-[#444b4d]"}>
                ଓଡ଼ିଆ
              </span>
            </button>

            <Link
              href="/login"
              className="hidden min-h-[36px] items-center px-2 text-xs font-semibold tracking-wide text-[#444b4d] transition duration-200 hover:text-[#993300] sm:inline-flex"
            >
              {t.signIn}
            </Link>

            <Link
              href="/login"
              className="inline-flex min-h-[36px] items-center rounded-[4px] bg-[#903000] px-3.5 py-1.5 text-xs font-bold tracking-wide text-white transition duration-200 hover:bg-[#993300] sm:px-4"
            >
              {t.launchApp}
            </Link>
          </div>
        </div>
      </header>

      <main
        style={{
          opacity: isContentVisible ? 1 : 0,
          transition: "opacity 700ms ease-out 150ms",
        }}
        className={isContentVisible ? "" : "pointer-events-none"}
      >
        {/* 2. Hero Storytelling Centerpiece (Scroll-Scrubbed Sticky Stage) */}
        <section id="story" className="bg-[#fffdee]">
          <div ref={trackRef} className="relative h-[220vh]">
            <div className="sticky top-[96px] flex min-h-[calc(100vh-96px)] flex-col items-center justify-center overflow-hidden bg-[#fffdee] py-4 lg:top-[76px] lg:min-h-[calc(100vh-76px)]">
              {/* Full-Bleed Scroll-Driven Video + Centered Reference Title Behind Hands */}
              <div className="relative w-full bg-[#fffdee]">
                {/* Centered Editorial Title (matches site serif + terracotta theme, fades out smoothly on scroll) */}
                <div
                  ref={heroOverlayRef}
                  className="pointer-events-none absolute inset-0 z-0 flex flex-col items-center justify-center px-6 text-center will-change-[opacity,transform]"
                >
                  <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#993300] sm:text-xs">
                    {t.heroTitleTop}
                  </p>
                  <h1 className="mt-2 max-w-4xl font-serif text-3xl font-semibold leading-[1.12] tracking-tight text-[#1c1d1f] sm:text-5xl lg:text-[56px]">
                    <span>{t.heroTitlePrefix}</span>
                    <span className="italic text-[#993300]">{t.heroTitleAccent}</span>
                  </h1>
                </div>

                <video
                  ref={videoRef}
                  src="/art/hero-hands.mp4"
                  muted
                  playsInline
                  preload="auto"
                  aria-label="Rural artisan hand with sewing needle and thread connecting with an AI robotic hand"
                  style={{
                    maskImage:
                      "linear-gradient(to bottom, transparent 0%, black 14%, black 86%, transparent 100%)",
                    WebkitMaskImage:
                      "linear-gradient(to bottom, transparent 0%, black 14%, black 86%, transparent 100%)",
                  }}
                  className="relative z-10 block h-[48vh] w-full object-cover object-center brightness-[1.04] contrast-[1.02] mix-blend-multiply will-change-transform [transform:translateZ(0)] sm:h-[58vh]"
                />

                {/* Soft top/bottom parchment feathering */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 z-20 h-16 bg-gradient-to-b from-[#fffdee] via-[#fffdee]/60 to-transparent"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-16 bg-gradient-to-t from-[#fffdee] via-[#fffdee]/60 to-transparent"
                />
              </div>

              {/* Quote, Sub-headline & Dual CTAs */}
              <div className="mx-auto flex max-w-6xl flex-col items-center px-4 text-center sm:px-6">
                <blockquote className="mt-3 max-w-3xl font-serif text-lg italic leading-snug text-[#993300] sm:mt-4 sm:text-2xl sm:leading-tight">
                  <p>{t.quoteLine2}</p>
                </blockquote>

                <p className="mt-3 max-w-2xl text-sm font-medium leading-6 text-[#444b4d] sm:text-base">
                  {t.subHeadline}
                </p>

                <div className="mt-6 flex w-full flex-col items-center justify-center gap-3.5 sm:w-auto sm:flex-row sm:gap-4">
                  <Link
                    href="/login"
                    className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-[4px] bg-[#993300] px-7 py-3 text-sm font-bold tracking-wide text-white shadow-[0_15px_25px_-10px_rgba(0,0,0,0.08)] transition duration-200 hover:bg-[#903000] active:scale-[0.99] sm:w-auto"
                  >
                    <span>{t.primaryCta}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>

                  <a
                    href="#how-it-works"
                    className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-[4px] border border-[#1c1d1f] bg-transparent px-7 py-3 text-sm font-bold tracking-wide text-[#1c1d1f] transition duration-200 hover:bg-[#1c1d1f] hover:text-[#fffdee] active:scale-[0.99] sm:w-auto"
                  >
                    <span>{t.secondaryCta}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2.5 What Our SHGs Make (4-Column Editorial Product Grid) */}
        <section
          id="shg-products"
          aria-label="What Our SHGs Make"
          className="border-t border-[#e8e4d8] bg-[#fffdee] py-14 sm:py-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="flex items-center justify-center gap-4">
              <span
                className="h-px max-w-[120px] flex-1 bg-[#e2dcc8]"
                aria-hidden="true"
              />
              <h2 className="text-center text-[11px] font-bold uppercase tracking-[0.22em] text-[#993300]">
                {t.productsHeading}
              </h2>
              <span
                className="h-px max-w-[120px] flex-1 bg-[#e2dcc8]"
                aria-hidden="true"
              />
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {t.products.map((item) => (
                <article
                  key={item.image}
                  className="flex flex-col items-center rounded-[10px] border border-[#e8e4d8] bg-white p-5 text-center shadow-[0_15px_25px_-10px_rgba(0,0,0,0.05)] transition duration-200 hover:border-[#d2ccb8]"
                >
                  <div className="flex aspect-square w-full items-center justify-center overflow-hidden p-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.image}
                      alt={item.alt}
                      width={400}
                      height={400}
                      className="h-full w-full object-contain mix-blend-multiply"
                    />
                  </div>
                  <h3 className="mt-3 font-serif text-lg font-semibold text-[#993300]">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs leading-5 text-[#444b4d]">
                    {item.subtitle}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 3. Editorial Impact Strip (3 Minimalist Parchment Columns) */}
        <section
          aria-label="Verified Cooperative Impact"
          className="border-y border-[#e8e4d8] bg-[#fffdee]"
        >
          <div className="mx-auto grid max-w-5xl grid-cols-1 divide-y divide-[#e8e4d8] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {t.impact.map((stat) => (
              <div key={stat.value} className="px-6 py-8 text-center sm:py-10">
                <div className="font-mono text-3xl font-bold tracking-tight text-[#993300] sm:text-4xl">
                  {stat.value}
                </div>
                <p className="mt-2 text-xs font-semibold uppercase tracking-[0.08em] text-[#444b4d] sm:text-[13px]">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Three Core Modules ("Built for Maushis & CLF Coordinators") */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#993300]">
              {t.modulesEyebrow}
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-[#1c1d1f] sm:text-4xl">
              {t.modulesHeading}
            </h2>
            <p className="mt-3 text-sm leading-7 text-[#444b4d] sm:text-[15px]">
              {t.modulesSub}
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
            {t.modules.map((mod) => (
              <article
                key={mod.id}
                id={mod.id}
                className="flex flex-col justify-between rounded-[10px] border border-[#e8e4d8] bg-white p-7 shadow-[0_15px_25px_-10px_rgba(0,0,0,0.05)] transition duration-200 hover:border-[#d2ccb8]"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-2xl font-bold text-[#993300]">
                      {mod.chapter}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-[50px] px-3 py-1 font-mono text-[11px] font-semibold ${
                        mod.badgeTone === "emerald"
                          ? "bg-emerald-50 text-[#059669]"
                          : "bg-amber-50 text-[#993300]"
                      }`}
                    >
                      {mod.badgeTone === "emerald" ? (
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      {mod.badgeLabel}
                    </span>
                  </div>

                  <h3 className="mt-5 font-serif text-2xl font-semibold leading-snug text-[#1c1d1f]">
                    {mod.title}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-[#444b4d]">{mod.body}</p>
                </div>

                {/* Crisp Micro-Preview Footer */}
                <div className="mt-6 flex items-center justify-between border-t border-[#f0ece0] pt-4 font-mono text-[11px] font-medium text-[#444b4d]">
                  <span>{mod.metaLeft}</span>
                  <span className="text-[#059669]">{mod.metaRight}</span>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 5. Heritage Warm-Parchment Android APK & Offline Tech Band */}
        <section
          id="android-apk"
          className="border-t border-[#e8e4d8] bg-[#f7f3e3] text-[#1c1d1f]"
        >
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-12">
            {/* Left Copy & Download Actions */}
            <div className="lg:col-span-7">
              <h2 className="font-serif text-3xl font-semibold leading-tight text-[#1c1d1f] sm:text-4xl">
                {t.apkHeadline}
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-7 text-[#444b4d] sm:text-base">
                {t.apkSub}
              </p>

              <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {t.apkBullets.map((bullet) => (
                  <li
                    key={bullet}
                    className="flex items-center gap-2.5 text-sm font-medium text-[#1c1d1f]"
                  >
                    <ShieldCheck
                      className="h-4 w-4 shrink-0 text-[#059669]"
                      aria-hidden="true"
                    />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <a
                  href={APK_RELEASES_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-[4px] bg-[#993300] px-6 py-3 text-sm font-bold tracking-wide text-white shadow-[0_15px_25px_-10px_rgba(0,0,0,0.08)] transition duration-200 hover:bg-[#903000] active:scale-[0.99]"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>{t.apkDownloadBtn}</span>
                </a>
              </div>
            </div>

            {/* Right QR Code Card + Status Preview */}
            <div className="flex justify-center lg:col-span-5 lg:justify-end">
              <div className="w-full max-w-xs rounded-[10px] border border-[#e8e4d8] bg-white p-6 text-center text-[#1c1d1f] shadow-[0_15px_25px_-10px_rgba(0,0,0,0.05)]">
                <div className="inline-flex items-center gap-1.5 rounded-[50px] bg-emerald-50 px-3 py-1 font-mono text-[11px] font-bold text-[#059669]">
                  <span className="h-2 w-2 rounded-full bg-[#059669]" aria-hidden="true" />
                  {t.qrStatus}
                </div>

                <div className="mt-4 flex justify-center rounded-[4px] border border-[#e8e4d8] bg-[#fffdee] p-4">
                  <QRCodeSVG
                    value={APK_RELEASES_URL}
                    size={164}
                    bgColor="#fffdee"
                    fgColor="#1c1d1f"
                    level="M"
                  />
                </div>

                <h3 className="mt-4 font-serif text-xl font-semibold text-[#1c1d1f]">
                  {t.qrTitle}
                </h3>
                <p className="mt-1 font-mono text-xs text-[#444b4d]">{t.qrSub}</p>
                <p className="mt-2 rounded-[6px] bg-[#fffdee] px-2.5 py-1.5 text-[11px] font-medium leading-relaxed text-[#444b4d] border border-[#e8e4d8]">
                  {lang === "or"
                    ? "ଫୋନ୍ କ୍ୟାମେରାରେ ସ୍କାନ୍ → ଡାଉନଲୋଡ୍ → Unknown Sources ଅନୁମତି ଦିଅନ୍ତୁ"
                    : "Scan with phone camera → Tap Download → Allow Install from Unknown Sources"}
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 6. Gaatha-Inspired Architectural Footer */}
      <footer className="border-t border-[#e8e4d8] bg-[#fffdee]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-4 py-10 text-center sm:flex-row sm:px-6 sm:text-left">
          <div className="flex flex-col items-center gap-4 sm:flex-row">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/art/logo.png"
              alt="SanghaFlow Logo"
              width={110}
              height={74}
              className="h-14 w-auto object-contain"
            />
            <div>
              <div className="text-sm font-bold tracking-wide text-[#1c1d1f]">
                Team ALDRO —{" "}
                <span className="font-medium text-[#444b4d]">{t.footerTagline}</span>
              </div>
              <div className="mt-1 font-mono text-xs font-medium text-[#993300]">
                {t.footerEvent}
              </div>
            </div>
          </div>

          <nav
            aria-label="Footer legal links"
            className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#444b4d]"
          >
            <button
              type="button"
              onClick={() => setLegalModal("privacy")}
              className="transition hover:text-[#993300]"
            >
              {t.footerLinks.privacy}
            </button>
            <span className="select-none text-[#d2ccb8]" aria-hidden="true">
              |
            </span>
            <button
              type="button"
              onClick={() => setLegalModal("terms")}
              className="transition hover:text-[#993300]"
            >
              {t.footerLinks.terms}
            </button>
          </nav>
        </div>
      </footer>

      {/* Privacy Policy & Terms Modal */}
      {legalModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-modal-title"
        >
          <div className="relative w-full max-w-lg rounded-[10px] border border-[#e8e4d8] bg-[#fffdee] p-6 text-[#1c1d1f] shadow-xl">
            <button
              type="button"
              onClick={() => setLegalModal(null)}
              aria-label={t.legal.close}
              className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#e8e4d8] bg-white text-[#444b4d] transition hover:border-[#993300] hover:text-[#993300]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <h3
              id="legal-modal-title"
              className="pr-10 font-serif text-2xl font-semibold text-[#1c1d1f]"
            >
              {legalModal === "privacy" ? t.legal.privacyTitle : t.legal.termsTitle}
            </h3>
            <p className="mt-4 text-sm leading-7 text-[#444b4d]">
              {legalModal === "privacy" ? t.legal.privacyBody : t.legal.termsBody}
            </p>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="inline-flex min-h-[40px] items-center rounded-[4px] bg-[#903000] px-5 py-2 text-xs font-bold tracking-wide text-white transition hover:bg-[#993300]"
              >
                {t.legal.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
