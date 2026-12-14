"use client";

import {
  ArrowLeft,
  ArrowRight,
  Lock,
  Mail,
  ShieldCheck,
  Store,
  Truck,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import {
  getPortalRoute,
  PORTAL_ACCOUNTS,
  useAuth,
  type UserRole,
} from "@/lib/auth";
import { useLang } from "@/lib/LanguageContext";

const COPY = {
  en: {
    backHome: "Back to Home",
    eyebrow: "4-PORTAL ECOSYSTEM ACCESS",
    title: "Sign in to SanghaFlow",
    subtitle:
      "Choose your portal with 1-click access or sign in with demo credentials. Works 100% offline & on Android.",
    emailLabel: "Portal Email",
    passwordLabel: "Passcode",
    signInBtn: "Sign In to Portal",
    quickEyebrow: "1-CLICK PORTAL ACCESS (OFFLINE READY)",
    quickNote: "All 4 portals share live synchronized orders, fleet tracking & melas.",
    fillHint: "Click any portal card below to enter immediately, or test credentials (passcode: 1234).",
    portals: {
      shg_leader: {
        title: "SHG Portal",
        badge: "Maa Tarini SHG • Khordha",
        desc: "Production planner, bulk pools, Mandi AI, Govt schemes, transport requests & Melas.",
        cta: "Enter SHG Portal",
      },
      vendor: {
        title: "Local Vendor Portal",
        badge: "Utkal Fresh Mart • Bhubaneswar",
        desc: "Browse SHG products, place wholesale buy orders & track live delivery vehicles.",
        cta: "Enter Vendor Portal",
      },
      transporter: {
        title: "Transport Portal",
        badge: "Odisha Rural Logistics • OD-02-AB-4521",
        desc: "List trucks/vans, receive Admin trip assignments & update live route checkpoints.",
        cta: "Enter Transport Portal",
      },
      clf_admin: {
        title: "Admin Command Center",
        badge: "SanghaFlow Central Admin",
        desc: "Assign SHGs & vehicles, manage dual-sided profit margins, Melas & Govt schemes.",
        cta: "Enter Admin Center",
      },
    },
  },
  or: {
    backHome: "ମୁଖ୍ୟ ପୃଷ୍ଠାକୁ ଫେରନ୍ତୁ",
    eyebrow: "୪-ପୋର୍ଟାଲ୍ ଇକୋସିଷ୍ଟମ୍ ପ୍ରବେଶ",
    title: "SanghaFlow ରେ ସାଇନ୍ ଇନ୍ କରନ୍ତୁ",
    subtitle:
      "୧-କ୍ଲିକ୍ ରେ ଆପଣଙ୍କ ପୋର୍ଟାଲ୍ ଖୋଲନ୍ତୁ କିମ୍ବା ଡେମୋ ଇମେଲ୍ ଓ ପାସ୍‌କୋଡ୍ ବ୍ୟବହାର କରନ୍ତୁ।",
    emailLabel: "ପୋର୍ଟାଲ୍ ଇମେଲ୍",
    passwordLabel: "ପାସ୍‌କୋଡ୍",
    signInBtn: "ପୋର୍ଟାଲ୍‌କୁ ପ୍ରବେଶ କରନ୍ତୁ",
    quickEyebrow: "୧-କ୍ଲିକ୍ ପୋର୍ଟାଲ୍ ପ୍ରବେଶ (ଅଫ୍‌ଲାଇନ୍ ସକ୍ଷମ)",
    quickNote: "ସମସ୍ତ ୪ଟି ପୋର୍ଟାଲ୍ ମଧ୍ୟରେ ଅର୍ଡର, ଗାଡ଼ି ଟ୍ରାକିଂ ଓ ମେଳା ତଥ୍ୟ ସିଧାସଳଖ ସଂଯୁକ୍ତ।",
    fillHint: "ତଳେ ଥିବା ଯେକୌଣସି ପୋର୍ଟାଲ୍ କାର୍ଡରେ କ୍ଲିକ୍ କରନ୍ତୁ (ପାସ୍‌କୋଡ୍: 1234)।",
    portals: {
      shg_leader: {
        title: "SHG ପୋର୍ଟାଲ୍",
        badge: "ମା' ତାରିଣୀ SHG • ଖୋର୍ଦ୍ଧା",
        desc: "ଉତ୍ପାଦନ ଯୋଜନା, ବଲ୍କ ପୁଲ୍, ମଣ୍ଡି AI, ସରକାରୀ ଯୋଜନା, ପରିବହନ ଏବଂ ମେଳା।",
        cta: "SHG ପୋର୍ଟାଲ୍ ଖୋଲନ୍ତୁ",
      },
      vendor: {
        title: "ସ୍ଥାନୀୟ ବ୍ୟବସାୟୀ (Vendor)",
        badge: "ଉତ୍କଳ ଫ୍ରେଶ୍ ମାର୍ଟ • ଭୁବନେଶ୍ୱର",
        desc: "SHG ଉତ୍ପାଦ ଦେଖନ୍ତୁ, ପାଇକାରୀ ଅର୍ଡର ଦିଅନ୍ତୁ ଏବଂ ଲାଇଭ୍ ଗାଡ଼ି ଟ୍ରାକ୍ କରନ୍ତୁ।",
        cta: "Vendor ପୋର୍ଟାଲ୍ ଖୋଲନ୍ତୁ",
      },
      transporter: {
        title: "ପରିବହନ (Transport) ପୋର୍ଟାଲ୍",
        badge: "ଓଡ଼ିଶା ରୁରାଲ୍ ଲଜିଷ୍ଟିକ୍ସ • OD-02-AB-4521",
        desc: "ଟ୍ରକ୍/ଭ୍ୟାନ୍ ତାଲିକାଭୁକ୍ତ କରନ୍ତୁ, ଟ୍ରିପ୍ ଗ୍ରହଣ କରନ୍ତୁ ଏବଂ ଲାଇଭ୍ ଲୋକେସନ୍ ଅପଡେଟ୍ କରନ୍ତୁ।",
        cta: "Transport ପୋର୍ଟାଲ୍ ଖୋଲନ୍ତୁ",
      },
      clf_admin: {
        title: "ଆଡମିନ୍ କମାଣ୍ଡ ସେଣ୍ଟର",
        badge: "SanghaFlow କେନ୍ଦ୍ରୀୟ ଆଡମିନ୍",
        desc: "SHG ଓ ଗାଡ଼ି ନିୟୋଜନ, ଲାଭ ହିସାବ, ମେଳା ଏବଂ ସରକାରୀ ଯୋଜନା ପରିଚାଳନା।",
        cta: "Admin ପୋର୍ଟାଲ୍ ଖୋଲନ୍ତୁ",
      },
    },
  },
  hi: {
    backHome: "होम पेज पर जाएँ",
    eyebrow: "4-पोर्टल इकोसिस्टम एक्सेस",
    title: "संघफ़्लो में साइन इन करें",
    subtitle:
      "1-क्लिक से अपना पोर्टल चुनें या डेमो पासकोड से लॉगिन करें। 100% ऑफ़लाइन और Android पर तैयार।",
    emailLabel: "पोर्टल ईमेल",
    passwordLabel: "पासकोड",
    signInBtn: "पोर्टल में प्रवेश करें",
    quickEyebrow: "1-क्लिक पोर्टल प्रवेश (ऑफ़लाइन सक्षम)",
    quickNote: "सभी 4 पोर्टल ऑर्डर, वाहन ट्रैकिंग और मेलों से जुड़े हैं।",
    fillHint: "तुरंत प्रवेश के लिए नीचे किसी भी पोर्टल कार्ड पर क्लिक करें (पासकोड: 1234)।",
    portals: {
      shg_leader: {
        title: "SHG पोर्टल",
        badge: "माँ तारिणी SHG • खोर्धा",
        desc: "उत्पादन योजना, बल्क पूल, मंडी AI, सरकारी योजनाएँ, परिवहन और मेले।",
        cta: "SHG पोर्टल खोलें",
      },
      vendor: {
        title: "स्थानीय व्यापारी (Vendor)",
        badge: "उत्कल फ्रेश मार्ट • भुवनेश्वर",
        desc: "SHG उत्पाद देखें, थोक ऑर्डर दें और लाइव डिलीवरी ट्रैक करें।",
        cta: "Vendor पोर्टल खोलें",
      },
      transporter: {
        title: "परिवहन (Transport) पोर्टल",
        badge: "ओडिशा रूरल लॉजिस्टिक्स • OD-02-AB-4521",
        desc: "ट्रक/वैन जोड़ें, ट्रिप स्वीकार करें और लाइव लोकेशन अपडेट करें।",
        cta: "Transport पोर्टल खोलें",
      },
      clf_admin: {
        title: "एडमिन कमांड सेंटर",
        badge: "SanghaFlow केंद्रीय एडमिन",
        desc: "SHG और वाहन असाइन करें, लाभ मार्जिन, मेले और सरकारी योजनाएँ प्रबंधित करें।",
        cta: "Admin पोर्टल खोलें",
      },
    },
  },
} as const;

const PORTAL_ORDER: UserRole[] = [
  "shg_leader",
  "vendor",
  "transporter",
  "clf_admin",
];

function PortalIcon({ role }: { role: UserRole }) {
  switch (role) {
    case "shg_leader":
      return <Users className="h-5 w-5 text-[#993300]" />;
    case "vendor":
      return <Store className="h-5 w-5 text-[#059669]" />;
    case "transporter":
      return <Truck className="h-5 w-5 text-[#011039]" />;
    case "clf_admin":
      return <ShieldCheck className="h-5 w-5 text-[#993300]" />;
  }
}

export default function LoginPage() {
  const router = useRouter();
  const { isAuthenticated, role, loginAsPortal, loginWithCredentials } = useAuth();
  const { lang, toggleLang } = useLang();

  const [email, setEmail] = useState("shg@sanghaflow.in");
  const [password, setPassword] = useState("1234");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthenticated) {
      router.replace(getPortalRoute(role));
    }
  }, [isAuthenticated, role, router]);

  const t = COPY[lang];

  function handleCredentialSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    const res = loginWithCredentials(email, password);
    if (!res.ok || !res.route) {
      setErrorMsg(res.error ?? "Invalid credentials");
      return;
    }
    router.push(res.route);
  }

  function handleQuickPortal(selectedRole: UserRole) {
    loginAsPortal(selectedRole);
    router.push(getPortalRoute(selectedRole));
  }

  return (
    <div className="min-h-screen bg-[#FFFDEE] text-[#1c1d1f]">
      {/* Header */}
      <header className="border-b border-[#e7e2d0] bg-[#FFFDEE]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <Link
            href="/"
            className="inline-flex min-h-[40px] items-center gap-2 rounded-[4px] border border-[#e7e2d0] bg-white px-3 py-1.5 text-xs font-bold text-[#1c1d1f] transition hover:border-[#993300] hover:text-[#993300]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{t.backHome}</span>
          </Link>

          <div className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/art/logo.png"
              alt="SanghaFlow"
              width={110}
              height={64}
              className="h-9 w-auto object-contain"
            />
            <button
              type="button"
              onClick={toggleLang}
              className="inline-flex min-h-[40px] items-center rounded-[4px] border border-[#dcd5c0] bg-white px-3 py-1.5 text-xs font-bold text-[#1c1d1f] transition hover:border-[#993300]"
            >
              <span className={lang === "en" ? "text-[#993300]" : "text-[#444b4d]"}>
                EN
              </span>
              <span className="mx-1.5 text-[#c8c2b4]">/</span>
              <span className={lang === "or" ? "text-[#993300]" : "text-[#444b4d]"}>
                ଓଡ଼ିଆ
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
        <div className="mb-8 max-w-2xl">
          <div className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#993300]">
            {t.eyebrow}
          </div>
          <h1 className="mt-2 font-serif text-3xl font-bold tracking-tight text-[#011039] sm:text-4xl">
            {t.title}
          </h1>
          <p className="mt-2 text-sm font-medium text-[#444b4d]">{t.subtitle}</p>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left: Credential Form */}
          <section className="rounded-[10px] border border-[#e7e2d0] bg-white p-6 shadow-sm lg:col-span-5">
            <h2 className="font-serif text-xl font-bold text-[#011039]">
              {t.signInBtn}
            </h2>
            <p className="mt-1 text-xs font-medium text-[#444b4d]">{t.fillHint}</p>

            <form onSubmit={handleCredentialSubmit} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#1c1d1f]">
                  {t.emailLabel}
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#444b4d]" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-[6px] border border-[#dcd5c0] bg-[#FFFDEE] py-2.5 pl-10 pr-3 text-sm font-medium text-[#1c1d1f] outline-none focus:border-[#993300]"
                    placeholder="shg@sanghaflow.in"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#1c1d1f]">
                  {t.passwordLabel}
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#444b4d]" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-[6px] border border-[#dcd5c0] bg-[#FFFDEE] py-2.5 pl-10 pr-3 text-sm font-medium text-[#1c1d1f] outline-none focus:border-[#993300]"
                    placeholder="1234"
                  />
                </div>
              </div>

              {errorMsg && (
                <div className="rounded-[6px] border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                className="inline-flex w-full min-h-[46px] items-center justify-center gap-2 rounded-[6px] bg-[#993300] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#7d2900] active:scale-[0.99]"
              >
                <span>{t.signInBtn}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {/* Quick Credential Reference */}
            <div className="mt-6 rounded-[8px] border border-[#e7e2d0] bg-[#FFFDEE] p-3.5">
              <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#444b4d]">
                {lang === "or"
                  ? "ଡେମୋ ଇମେଲ୍ (ପାସ୍‌କୋଡ୍: 1234)"
                  : "Demo Credentials (Passcode: 1234)"}
              </div>
              <div className="mt-2 space-y-1.5 font-mono text-[11px] text-[#1c1d1f]">
                {PORTAL_ORDER.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      setEmail(PORTAL_ACCOUNTS[r].email);
                      setPassword(PORTAL_ACCOUNTS[r].password);
                      setErrorMsg(null);
                    }}
                    className="flex w-full items-center justify-between rounded px-2 py-1 text-left transition hover:bg-white"
                  >
                    <span className="font-bold text-[#993300]">{r}</span>
                    <span>{PORTAL_ACCOUNTS[r].email}</span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Right: 1-Click Portal Cards */}
          <section className="lg:col-span-7">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#059669]">
                {t.quickEyebrow}
              </span>
              <span className="text-xs font-medium text-[#444b4d]">{t.quickNote}</span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {PORTAL_ORDER.map((portalRole) => {
                const copy = t.portals[portalRole];
                const acc = PORTAL_ACCOUNTS[portalRole];
                const isAdmin = portalRole === "clf_admin";

                return (
                  <button
                    key={portalRole}
                    type="button"
                    onClick={() => handleQuickPortal(portalRole)}
                    className={`group flex flex-col justify-between rounded-[10px] border p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md active:scale-[0.99] ${
                      isAdmin
                        ? "border-[#011039]/25 bg-[#011039] text-white"
                        : "border-[#e7e2d0] bg-white text-[#1c1d1f] hover:border-[#993300]"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div
                          className={`inline-flex h-10 w-10 items-center justify-center rounded-[8px] ${
                            isAdmin ? "bg-white/10" : "bg-[#FFFDEE] border border-[#e7e2d0]"
                          }`}
                        >
                          <PortalIcon role={portalRole} />
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                            isAdmin
                              ? "bg-amber-400/20 text-amber-200"
                              : "bg-[#FFFDEE] text-[#993300] border border-[#e7e2d0]"
                          }`}
                        >
                          {acc.email}
                        </span>
                      </div>

                      <h3 className="mt-4 font-serif text-xl font-bold">
                        {copy.title}
                      </h3>
                      <div
                        className={`mt-0.5 text-xs font-bold ${
                          isAdmin ? "text-emerald-300" : "text-[#059669]"
                        }`}
                      >
                        {copy.badge}
                      </div>
                      <p
                        className={`mt-2 text-xs leading-relaxed ${
                          isAdmin ? "text-slate-300" : "text-[#444b4d]"
                        }`}
                      >
                        {copy.desc}
                      </p>
                    </div>

                    <div
                      className={`mt-5 inline-flex items-center gap-1.5 text-xs font-bold ${
                        isAdmin
                          ? "text-amber-300 group-hover:text-white"
                          : "text-[#993300]"
                      }`}
                    >
                      <span>{copy.cta}</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
