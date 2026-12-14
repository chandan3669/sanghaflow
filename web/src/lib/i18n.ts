export type Lang = "en" | "or" | "hi";

export const UI_TEXT = {
  en: {
    appName: "SanghaFlow",
    appSubtitle: "Odisha SHG Cooperative Planner",
    online: "Online",
    offline: "Offline",
    simulateOffline: "Test Offline Mode",
    simulatingOffline: "Offline Mode On",
    tabPlan: "Plan & Margin",
    tabPools: "Bulk Pools",
    tabPlanAndPools: "Plan & Bulk Pool",
    tabMandi: "Mandi AI",
    tabSchemes: "Govt Schemes",
    tabTransport: "Transport",
    tabMelas: "Melas",
    tabMelasFull: "Melas & Showcases",

    // SHG Planner
    planHeading: "Weekly Production Plan",
    planSubheading: "Choose your SHG, product & quantity to check profit and join the cluster bulk pool.",
    selectShg: "Select Your SHG",
    selectProduct: "Select Product to Make",
    targetQty: "Quantity to Produce (kg)",
    targetWeek: "Production Week",
    submitPlan: "Save & Join Bulk Pool",
    saveOffline: "Save Offline (Queue)",
    submitting: "Saving...",
    marginGuardTitle: "Margin Guard",
    marginHealthy: "HEALTHY PROFIT",
    marginTight: "TIGHT MARGIN",
    marginLow: "LOW MARGIN WARNING",
    estProfit: "Estimated Profit",
    netMargin: "Net Margin",
    wholesaleUplift: "Extra Profit with Bulk Pool",
    useWholesaleToggle: "Preview Bulk Pool Wholesale Rate",
    bomTitle: "Raw Materials Needed",
    bomSubtitle: "Includes standard preparation wastage",
    offlineQueueTitle: "Offline Sync Queue",
    pendingSyncCount: "plans waiting to sync",
    syncNow: "Sync Now",
    syncing: "Syncing...",
    noPending: "All plans saved & synced.",

    // Bulk Pools
    poolsHeading: "CLF Cluster Bulk Pools",
    poolsSubheading: "Combined raw-material demand across SHGs unlocks wholesale mandi rates.",
    filterCluster: "Cluster Block",
    allClusters: "All",
    totalSavings: "Unlocked Savings",
    retailVsPool: "Retail vs. Pooled Cost",
    unlockedPools: "MOQ Unlocked",
    nearMoqPools: "Near MOQ (≥75%)",
    moqUnlockedBadge: "MOQ UNLOCKED",
    nearMoqBadge: "NEAR MOQ",
    collectingBadge: "COLLECTING",
    shgsJoined: "SHGs joined",
    savingsLabel: "Savings",
    potentialSavingsLabel: "Potential if MOQ met",

    // Mandi AI
    mandiHeading: "Mandi Price Alert & Sourcing",
    mandiSubheading: "AI price forecast with plain-language reasons & top Odisha sourcing hubs.",
    stateLabel: "State",
    districtLabel: "District",
    commodityLabel: "Commodity",
    currentPrice: "Current Mandi Price",
    predictedPrice: "Next Week Forecast",
    whyTitle: "Why Price May Change",
    odiaCardTitle: "ଓଡ଼ିଆରେ ସୂଚନା (Odia Advice)",
    englishCardTitle: "English Explanation",
    hubsTitle: "Top Odisha Sourcing Hubs",
    loadingForecast: "Checking mandi forecast...",

    // Android APK Modal
    getApp: "Get App",
    apkModalTitle: "Download SanghaFlow Android App",
    apkModalSubtext: "Run locally on your phone — works Offline, on 2G/3G, 4G & even 5G.",
    apkScanHint: "Scan with your phone camera to install",
    apkDownloadBtn: "Download APK (Android)",
    apkViewGithub: "View on GitHub",
    apkCloseBtn: "Continue in Browser",

    // Team ALDRO Brand Footer
    aldroTitle: "TEAM ALDRO",
    aldroPillars: "Algorithm • Logic • Data • Response • Optimization",
    aldroIntro:
      "Engineering explainable AI and offline-first systems for real-world impact. SanghaFlow empowers Odisha's women SHGs with predictive mandi intelligence and cooperative bulk pooling.",
    aldroBadge: "ICDCIT 2027 • Track 2: Smart Rural Economy",
  },
  or: {
    appName: "ସଂଘଫ୍ଲୋ (SanghaFlow)",
    appSubtitle: "ଓଡ଼ିଶା SHG ମିଳିତ କଞ୍ଚାମାଲ ଯୋଜନା",
    online: "ଅନଲାଇନ୍",
    offline: "ଅଫଲାଇନ୍",
    simulateOffline: "ଅଫଲାଇନ୍ ପରୀକ୍ଷା",
    simulatingOffline: "ଅଫଲାଇନ୍ ମୋଡ୍ ଚାଲୁ",
    tabPlan: "ଯୋଜନା ଓ ଲାଭ",
    tabPools: "ମିଳିତ ପୁଲ୍",
    tabPlanAndPools: "ପ୍ରଡକ୍ସନ୍ ପ୍ଲାନ୍ ଓ ବଲ୍କ ପୁଲ୍",
    tabMandi: "ମଣ୍ଡି ସୂଚନା",
    tabSchemes: "ସରକାରୀ ଯୋଜନା",
    tabTransport: "ପରିବହନ",
    tabMelas: "ମେଳା",
    tabMelasFull: "ମେଳା ଓ ପ୍ରଦର୍ଶନୀ",

    // SHG Planner
    planHeading: "ସାପ୍ତାହିକ ଉତ୍ପାଦନ ଯୋଜନା",
    planSubheading: "ଆପଣଙ୍କ SHG, ସାମଗ୍ରୀ ଏବଂ ପରିମାଣ ବାଛନ୍ତୁ ଓ ଲାଭ ଯାଞ୍ଚ କରନ୍ତୁ।",
    selectShg: "ଆପଣଙ୍କ SHG ବାଛନ୍ତୁ",
    selectProduct: "କଅଣ ତିଆରି କରିବେ ବାଛନ୍ତୁ",
    targetQty: "ଉତ୍ପାଦନ ପରିମାଣ (କିଲୋ)",
    targetWeek: "ଉତ୍ପାଦନ ସପ୍ତାହ",
    submitPlan: "ଯୋଜନା ସେଭ୍ ଓ ପୁଲ୍ ରେ ଯୋଗ ଦିଅନ୍ତୁ",
    saveOffline: "ଅଫଲାଇନ୍ ସେଭ୍ କରନ୍ତୁ",
    submitting: "ସେଭ୍ ହେଉଛି...",
    marginGuardTitle: "ଲାଭ ସୁରକ୍ଷା (Margin Guard)",
    marginHealthy: "ଭଲ ଲାଭ",
    marginTight: "ମଧ୍ୟମ ଲାଭ",
    marginLow: "କମ୍ ଲାଭ ସତର୍କତା",
    estProfit: "ଆନୁମାନିକ ଲାଭ",
    netMargin: "ନିଟ୍ ଲାଭ ହାର",
    wholesaleUplift: "ବଲ୍କ ପୁଲ୍ ଦ୍ୱାରା ଅଧିକ ଲାଭ",
    useWholesaleToggle: "ବଲ୍କ ପୁଲ୍ ପାଇକାରୀ ଦର ଦେଖନ୍ତୁ",
    bomTitle: "ଆବଶ୍ୟକୀୟ କଞ୍ଚାମାଲ (Auto-BOM)",
    bomSubtitle: "ସାଧାରଣ କ୍ଷତି ସହିତ ହିସାବ",
    offlineQueueTitle: "ଅଫଲାଇନ୍ ସିଙ୍କ୍ ତାଲିକା",
    pendingSyncCount: "ଟି ଯୋଜନା ସିଙ୍କ୍ ପାଇଁ ଅପେକ୍ଷାରେ ଅଛି",
    syncNow: "ଏବେ ସିଙ୍କ୍ କରନ୍ତୁ",
    syncing: "ସିଙ୍କ୍ ହେଉଛି...",
    noPending: "ସବୁ ଯୋଜନା ସର୍ଭର ସହିତ ସିଙ୍କ୍ ହୋଇସାରିଛି।",

    // Bulk Pools
    poolsHeading: "CLF କ୍ଲଷ୍ଟର ବଲ୍କ ପୁଲ୍",
    poolsSubheading: "SHG ମାନଙ୍କ ମିଳିତ ଚାହିଦା ଦ୍ୱାରା ପାଇକାରୀ ଦର ମିଳେ।",
    filterCluster: "କ୍ଲଷ୍ଟର ବ୍ଲକ",
    allClusters: "ସବୁ",
    totalSavings: "ମୋଟ ସଞ୍ଚୟ",
    retailVsPool: "ଖୁଚୁରା ବନାମ ପୁଲ୍ ଖର୍ଚ୍ଚ",
    unlockedPools: "MOQ ପୂରଣ ହୋଇଛି",
    nearMoqPools: "MOQ ନିକଟତର (≥75%)",
    moqUnlockedBadge: "MOQ ପୂରଣ",
    nearMoqBadge: "ନିକଟତର",
    collectingBadge: "ସଂଗ୍ରହ ଚାଲିଛି",
    shgsJoined: "ଟି SHG ଯୋଗ ଦେଇଛନ୍ତି",
    savingsLabel: "ସଞ୍ଚୟ",
    potentialSavingsLabel: "MOQ ହେଲେ ସଞ୍ଚୟ",

    // Mandi AI
    mandiHeading: "ମଣ୍ଡି ଦର ସତର୍କତା ଓ ଉତ୍ସ",
    mandiSubheading: "AI ଦର ଅନୁମାନ ଏବଂ ଓଡ଼ିଶାର ପ୍ରମୁଖ କ୍ରୟ କେନ୍ଦ୍ର।",
    stateLabel: "ରାଜ୍ୟ",
    districtLabel: "ଜିଲ୍ଲା",
    commodityLabel: "ସାମଗ୍ରୀ",
    currentPrice: "ବର୍ତ୍ତମାନ ମଣ୍ଡି ଦର",
    predictedPrice: "ଆଗାମୀ ସପ୍ତାହ ଅନୁମାନ",
    whyTitle: "ମୁଖ୍ୟ ୨ଟି କାରଣ (Explainable AI)",
    odiaCardTitle: "ଓଡ଼ିଆରେ ପରାମର୍ଶ",
    englishCardTitle: "English Explanation",
    hubsTitle: "ଓଡ଼ିଶାର ପ୍ରମୁଖ କ୍ରୟ କେନ୍ଦ୍ର",
    loadingForecast: "ମଣ୍ଡି ଦର ଯାଞ୍ଚ ହେଉଛି...",

    // Android APK Modal
    getApp: "ଆପ୍ ନିଅନ୍ତୁ",
    apkModalTitle: "ସଂଘଫ୍ଲୋ ଆଣ୍ଡ୍ରଏଡ୍ ଆପ୍ ଡାଉନଲୋଡ୍ କରନ୍ତୁ",
    apkModalSubtext: "ଫୋନରେ ଲୋକାଲି ଚଳାନ୍ତୁ — ଅଫଲାଇନ୍, 2G/3G, 4G ଏବଂ 5G ରେ ମଧ୍ୟ କାମ କରେ।",
    apkScanHint: "ଫୋନ୍ କ୍ୟାମେରାରେ ସ୍କାନ୍ କରି ଇନଷ୍ଟଲ୍ କରନ୍ତୁ",
    apkDownloadBtn: "APK ଡାଉନଲୋଡ୍ କରନ୍ତୁ (Android)",
    apkViewGithub: "GitHub ରେ ଦେଖନ୍ତୁ",
    apkCloseBtn: "ବ୍ରାଉଜରରେ ଜାରି ରଖନ୍ତୁ",

    // Team ALDRO Brand Footer
    aldroTitle: "ଟିମ୍ ALDRO (Team ALDRO)",
    aldroPillars: "Algorithm • Logic • Data • Response • Optimization",
    aldroIntro:
      "ବାସ୍ତବ ପ୍ରଭାବ ପାଇଁ ସରଳ AI ଏବଂ ଅଫଲାଇନ୍ ସିଷ୍ଟମ୍। ସଂଘଫ୍ଲୋ ଓଡ଼ିଶାର ମହିଳା SHG ମାନଙ୍କୁ ମଣ୍ଡି ଦର ସୂଚନା ଏବଂ ମିଳିତ କ୍ରୟ ଶକ୍ତି ପ୍ରଦାନ କରେ।",
    aldroBadge: "ICDCIT 2027 • Track 2: Smart Rural Economy",
  },
  hi: {
    appName: "संघफ़्लो (SanghaFlow)",
    appSubtitle: "ओडिशा SHG सहकारी उत्पादन योजना",
    online: "ऑनलाइन",
    offline: "ऑफ़लाइन",
    simulateOffline: "ऑफ़लाइन मोड जाँचें",
    simulatingOffline: "ऑफ़लाइन मोड चालू",
    tabPlan: "योजना और लाभ",
    tabPools: "बल्क पूल",
    tabPlanAndPools: "उत्पादन और बल्क पूल",
    tabMandi: "मंडी AI",
    tabSchemes: "सरकारी योजनाएँ",
    tabTransport: "परिवहन",
    tabMelas: "मेला",
    tabMelasFull: "मेला और प्रदर्शनी",

    // SHG Planner
    planHeading: "साप्ताहिक उत्पादन योजना",
    planSubheading: "अपना SHG, उत्पाद और मात्रा चुनें, लाभ जाँचें और क्लस्टर बल्क पूल में जुड़ें।",
    selectShg: "अपना SHG चुनें",
    selectProduct: "बनाने के लिए उत्पाद चुनें",
    targetQty: "उत्पादन मात्रा (किलो)",
    targetWeek: "उत्पादन सप्ताह",
    submitPlan: "सेव करें और बल्क पूल में जुड़ें",
    saveOffline: "ऑफ़लाइन सेव करें",
    submitting: "सेव हो रहा है...",
    marginGuardTitle: "मार्जिन गार्ड (लाभ सुरक्षा)",
    marginHealthy: "अच्छा मुनाफ़ा",
    marginTight: "मध्यम मुनाफ़ा",
    marginLow: "कम मुनाफ़ा चेतावनी",
    estProfit: "अनुमानित शुद्ध लाभ",
    netMargin: "शुद्ध मार्जिन",
    wholesaleUplift: "बल्क पूल से अतिरिक्त लाभ",
    useWholesaleToggle: "बल्क पूल थोक दर देखें",
    bomTitle: "आवश्यक कच्चा माल (Auto-BOM)",
    bomSubtitle: "सामान्य तैयारी नुकसान सहित",
    offlineQueueTitle: "ऑफ़लाइन सिंक कतार",
    pendingSyncCount: "योजनाएँ सिंक के लिए प्रतीक्षारत",
    syncNow: "अभी सिंक करें",
    syncing: "सिंक हो रहा है...",
    noPending: "सभी योजनाएँ सेव और सिंक हो चुकी हैं।",

    // Bulk Pools
    poolsHeading: "CLF क्लस्टर बल्क पूल",
    poolsSubheading: "सभी SHG की संयुक्त माँग से थोक मंडी दर मिलती है।",
    filterCluster: "क्लस्टर ब्लॉक",
    allClusters: "सभी",
    totalSavings: "कुल बचत",
    retailVsPool: "खुदरा बनाम पूल लागत",
    unlockedPools: "MOQ पूर्ण",
    nearMoqPools: "MOQ के करीब (≥75%)",
    moqUnlockedBadge: "MOQ पूर्ण",
    nearMoqBadge: "करीब है",
    collectingBadge: "संग्रह जारी",
    shgsJoined: "SHG जुड़े हैं",
    savingsLabel: "बचत",
    potentialSavingsLabel: "MOQ होने पर बचत",

    // Mandi AI
    mandiHeading: "मंडी भाव अलर्ट और स्रोत",
    mandiSubheading: "AI मूल्य पूर्वानुमान, सरल कारण और प्रमुख ओडिशा खरीद केंद्र।",
    stateLabel: "राज्य",
    districtLabel: "ज़िला",
    commodityLabel: "सामग्री",
    currentPrice: "वर्तमान मंडी भाव",
    predictedPrice: "अगले सप्ताह का अनुमान",
    whyTitle: "भाव बदलने के मुख्य कारण (AI)",
    odiaCardTitle: "ओडिया सलाह (ଓଡ଼ିଆ)",
    englishCardTitle: "हिन्दी / अंग्रेज़ी विवरण",
    hubsTitle: "प्रमुख ओडिशा खरीद केंद्र",
    loadingForecast: "मंडी भाव जाँच रहे हैं...",

    // Android APK Modal
    getApp: "ऐप लें",
    apkModalTitle: "संघफ़्लो एंड्रॉइड ऐप डाउनलोड करें",
    apkModalSubtext: "फ़ोन में लोकल चलाएँ — ऑफ़लाइन, 2G/3G, 4G और 5G पर भी काम करता है।",
    apkScanHint: "इंस्टॉल करने के लिए फ़ोन कैमरे से स्कैन करें",
    apkDownloadBtn: "APK डाउनलोड करें (Android)",
    apkViewGithub: "GitHub पर देखें",
    apkCloseBtn: "ब्राउज़र में जारी रखें",

    // Team ALDRO Brand Footer
    aldroTitle: "टीम ALDRO (Team ALDRO)",
    aldroPillars: "Algorithm • Logic • Data • Response • Optimization",
    aldroIntro:
      "ज़मीनी बदलाव के लिए सरल AI और ऑफ़लाइन-प्रथम सिस्टम। संघफ़्लो ओडिशा की महिला SHG को मंडी भाव की जानकारी और सामूहिक खरीद शक्ति देता है।",
    aldroBadge: "ICDCIT 2027 • Track 2: Smart Rural Economy",
  },
} as const;

export function translateDistrict(district: string, lang: Lang): string {
  if (lang === "en") return district;
  if (lang === "hi") {
    const hiMap: Record<string, string> = {
      All: "सभी",
      "All Odisha CLFs": "सभी ओडिशा CLF",
      Khordha: "खोर्धा",
      Cuttack: "कटक",
      Puri: "पुरी",
      Pipili: "पिपिली",
      Balasore: "बालेश्वर",
      Sambalpur: "संबलपुर",
      Ganjam: "गंजाम",
      Mayurbhanj: "मयूरभंज",
      Bhubaneswar: "भुवनेश्वर",
      Odisha: "ओडिशा",
    };
    return hiMap[district] ?? district;
  }
  const map: Record<string, string> = {
    All: "ସବୁ",
    "All Odisha CLFs": "ସମସ୍ତ ଓଡ଼ିଶା CLF",
    Khordha: "ଖୋର୍ଦ୍ଧା",
    Cuttack: "କଟକ",
    Puri: "ପୁରୀ",
    Pipili: "ପିପିଲି",
    Balasore: "ବାଲେଶ୍ୱର",
    Sambalpur: "ସମ୍ବଲପୁର",
    Ganjam: "ଗଞ୍ଜାମ",
    Mayurbhanj: "ମୟୂରଭଞ୍ଜ",
    Bhubaneswar: "ଭୁବନେଶ୍ୱର",
    Odisha: "ଓଡ଼ିଶା",
  };
  return map[district] ?? district;
}

export function translateVehicleType(vehicleType: string, lang: Lang): string {
  if (lang === "en") return vehicleType;
  if (lang === "hi") {
    const hiMap: Record<string, string> = {
      "Mini Truck (Tata Ace)": "मिनी ट्रक (Tata Ace)",
      "Pickup Van": "पिकअप वैन",
      "3-Wheeler Cargo Auto": "3-पहिया कार्गो ऑटो",
      "Medium Truck": "मध्यम ट्रक",
    };
    return hiMap[vehicleType] ?? vehicleType;
  }
  const map: Record<string, string> = {
    "Mini Truck (Tata Ace)": "ମିନି ଟ୍ରକ୍ (Tata Ace)",
    "Pickup Van": "ପିକଅପ୍ ଭ୍ୟାନ୍",
    "3-Wheeler Cargo Auto": "୩-ଚକିଆ କାର୍ଗୋ ଅଟୋ",
    "Medium Truck": "ମଧ୍ୟମ ଟ୍ରକ୍",
  };
  return map[vehicleType] ?? vehicleType;
}

export function translateStatus(status: string, lang: Lang): string {
  if (lang === "en") return status.replace("_", " ");
  if (lang === "hi") {
    const hiMap: Record<string, string> = {
      pending_admin: "प्रतीक्षारत",
      pending: "प्रतीक्षारत",
      assigned: "नियुक्त",
      in_transit: "रास्ते में है",
      delivered: "पहुँच गया",
      available: "उपलब्ध",
      MOQ_UNLOCKED: "MOQ पूर्ण",
      NEAR_MOQ: "MOQ के करीब",
      COLLECTING: "संग्रह जारी",
    };
    return hiMap[status] ?? status.replace("_", " ");
  }
  const map: Record<string, string> = {
    pending_admin: "ଅପେକ୍ଷାରତ",
    pending: "ଅପେକ୍ଷାରତ",
    assigned: "ନିଯୁକ୍ତ",
    in_transit: "ରାସ୍ତାରେ ଅଛି",
    delivered: "ପହଞ୍ଚିଗଲା",
    available: "ଉପଲବ୍ଧ",
    MOQ_UNLOCKED: "MOQ ପୂରଣ",
    NEAR_MOQ: "MOQ ନିକଟତର",
    COLLECTING: "ସଂଗ୍ରହ ଚାଲିଛି",
  };
  return map[status] ?? status.replace("_", " ");
}

export function translateUnit(unit: string, lang: Lang): string {
  if (lang === "en") return unit;
  if (lang === "hi") {
    const hiMap: Record<string, string> = {
      kg: "किलो",
      L: "लीटर",
      pcs: "पीस",
      units: "यूनिट",
    };
    return hiMap[unit] ?? unit;
  }
  const map: Record<string, string> = {
    kg: "କିଲୋ",
    L: "ଲିଟର",
    pcs: "ପିସ୍",
    units: "ୟୁନିଟ୍",
  };
  return map[unit] ?? unit;
}
