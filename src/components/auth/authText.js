// =========================================================
// Login / account ka saara text (hi / en)
// =========================================================

export const AT = {
  title: { hi: "ऑर्डर पक्का करें", en: "Confirm your order" },
  lead: {
    hi: "एक टैप में, बिना पासवर्ड। आपके सारे ऑर्डर और पता सेव रहेंगे।",
    en: "One tap, no password. Your orders and address stay saved.",
  },
  google: { hi: "Google से जारी रखें", en: "Continue with Google" },
  googleBusy: { hi: "Google खुल रहा है…", en: "Opening Google…" },
  googleWait: { hi: "Google वाली खिड़की में अपना खाता चुनें", en: "Pick your account in the Google window" },
  verifying: { hi: "लॉगिन हो रहा है…", en: "Signing you in…" },
  verifyingSub: { hi: "बस एक पल — आपका कार्ट और ऑर्डर जोड़ रहे हैं", en: "Just a moment — bringing in your cart and orders" },
  redirecting: { hi: "लॉगिन हो गया, आगे ले जा रहे हैं…", en: "Signed in, taking you ahead…" },
  or: { hi: "या", en: "or" },
  guestStatus: {
    hi: "बिना लॉगिन वाला ऑर्डर? नंबर + फ़ोन से देखें",
    en: "Ordered without login? Track with number + phone",
  },
  loginTitle: { hi: "लॉगिन करें", en: "Log in" },
  accountTitle: {
    hi: "अपने ऑर्डर देखने के लिए लॉगिन करें",
    en: "Log in to see your orders",
  },
  welcome: {
    hi: (n) => `नमस्ते${n ? `, ${n}` : ""}!`,
    en: (n) => `Welcome${n ? `, ${n}` : ""}!`,
  },
  loggedOut: { hi: "लॉगआउट हो गया", en: "Logged out" },
  checking: { hi: "जाँच रहे हैं…", en: "Checking…" },
  acct: {
    hello: { hi: "नमस्ते", en: "Hello" },
    orders: { hi: "मेरे ऑर्डर", en: "My orders" },
    loadingOrders: { hi: "ऑर्डर आ रहे हैं…", en: "Loading orders…" },
    noOrders: { hi: "अभी तक कोई ऑर्डर नहीं।", en: "No orders yet." },
    shop: { hi: "पौधे देखें", en: "Browse plants" },
    logout: { hi: "लॉगआउट", en: "Log out" },
    logoutAll: { hi: "सभी फ़ोन/कंप्यूटर से लॉगआउट", en: "Log out of all devices" },
    del: { hi: "खाता हटाएँ", en: "Delete account" },
    delWarn: {
      hi: "आपका नाम, ईमेल, सेव पते और कार्ट हट जाएँगे। पुराने ऑर्डर का रिकॉर्ड (बिल/डिलीवरी के लिए) रहेगा, पर आपके खाते से अलग हो जाएगा।",
      en: "Your name, email, saved addresses and cart will be removed. Past order records (for billing/delivery) stay, unlinked from your account.",
    },
    cancel: { hi: "रहने दें", en: "Cancel" },
    delYes: { hi: "हाँ, हटाएँ", en: "Yes, delete" },
    deleted: { hi: "खाता हटा दिया गया", en: "Account deleted" },
    delFail: {
      hi: "खाता नहीं हटा — फिर कोशिश करें",
      en: "Couldn't delete — try again",
    },
  },
  guest: { hi: "बिना लॉगिन ऑर्डर करें", en: "Order without login" },
  guestNote: {
    hi: "बिना लॉगिन भी पूरा ऑर्डर होता है। बाद में ऑर्डर नंबर और फ़ोन से स्टेटस देखें।",
    en: "You can order fully without login. Check status later with order number and phone.",
  },
  inAppTitle: {
    hi: (app) => `आप ${app ?? "इस ऐप"} के अंदर हैं`,
    en: (app) => `You're inside ${app ?? "an app"}`,
  },
  inAppBody: {
    hi: "यहाँ Google लॉगिन नहीं चलता। Chrome में खोलें, आपकी सूची साथ जाएगी।",
    en: "Google login doesn't work here. Open in Chrome — your list comes along.",
  },
  inAppBodyIos: {
    hi: "यहाँ Google लॉगिन नहीं चलता। ऊपर ••• दबाकर “Safari में खोलें” चुनें — लिंक कॉपी हो गया है।",
    en: "Google login doesn't work here. Tap ••• at the top and choose “Open in Safari” — link copied.",
  },
  openChrome: { hi: "Chrome में खोलें", en: "Open in Chrome" },
  copyLink: { hi: "लिंक कॉपी करें", en: "Copy link" },
  copied: { hi: "लिंक कॉपी हो गया", en: "Link copied" },
  privacy: {
    hi: ["आगे बढ़कर आप हमारी ", "गोपनीयता नीति", " से सहमत हैं।"],
    en: ["By continuing you agree to our ", "privacy policy", "."],
  },
  err: {
    cancelled: {
      hi: "लॉगिन बीच में रुक गया। फिर से कोशिश करें।",
      en: "Login was cancelled. Try again.",
    },
    network: {
      hi: "इंटरनेट धीमा है। फिर से कोशिश करें।",
      en: "Network is slow. Please try again.",
    },
    not_configured: {
      hi: "Google लॉगिन अभी चालू नहीं है। बिना लॉगिन ऑर्डर करें।",
      en: "Google login isn't set up yet. Please order without login.",
    },
    offline: {
      hi: "इंटरनेट बंद है। नेट चालू करके फिर कोशिश करें।",
      en: "You're offline. Turn on internet and try again.",
    },
    timeout: {
      hi: "सर्वर जवाब नहीं दे रहा। फिर से कोशिश करें।",
      en: "Server isn't responding. Please try again.",
    },
    rate_limited: {
      hi: "बहुत बार कोशिश हुई। 10 मिनट बाद लॉगिन करें।",
      en: "Too many attempts. Try again in 10 minutes.",
    },
    stale_token: {
      hi: "लॉगिन पुराना हो गया। फिर से Google दबाएँ।",
      en: "Login expired. Tap Google again.",
    },
    bad_token: {
      hi: "Google से पुष्टि नहीं हुई। फिर से कोशिश करें।",
      en: "Google couldn't confirm you. Try again.",
    },
    db_unavailable: {
      hi: "डेटाबेस से जुड़ नहीं पाए। कुछ सेकंड में फिर कोशिश करें।",
      en: "Couldn't reach the database. Try again in a few seconds.",
    },
    db_busy: {
      hi: "आज सर्वर पर बहुत भीड़ है। बिना लॉगिन ऑर्डर करें।",
      en: "Server is very busy today. Please order without login.",
    },
    server_error: {
      hi: "सर्वर में दिक्कत आ गई। फिर से कोशिश करें।",
      en: "Something went wrong on our side. Try again.",
    },
    generic: {
      hi: "लॉगिन नहीं हो पाया। बिना लॉगिन ऑर्डर कर सकते हैं।",
      en: "Couldn't log in. You can order without login.",
    },
  },
};

export const t = (v, lang) => (v && typeof v === "object" && "hi" in v ? (v[lang] ?? v.hi) : v);
