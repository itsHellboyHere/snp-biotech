// =========================================================
// Mera khata (profile) + mere ऑर्डर — saara text (hi / en), ek hi jagah
// =========================================================

export const AC = {
  meta: { hi: "मेरा खाता", en: "My account" },
  checking: { hi: "लॉगिन जाँच रहे हैं…", en: "Checking your login…" },
  back: { hi: "वापस", en: "Back" },
  since: { hi: (d) => `${d} से सदस्य`, en: (d) => `Member since ${d}` },
  edit: { hi: "प्रोफ़ाइल बदलें", en: "Edit profile" },
  addPhone: { hi: "WhatsApp नंबर जोड़ें", en: "Add WhatsApp number" },

  /* ---------- Profile page ---------- */
  tiles: {
    orders: { hi: "मेरे ऑर्डर", en: "My orders" },
    ordersSub: {
      hi: (n, a) => (n ? (a ? `${a} चालू · ${n} कुल` : `${n} ऑर्डर`) : "अभी कोई नहीं"),
      en: (n, a) => (n ? (a ? `${a} active · ${n} total` : `${n} order${n === 1 ? "" : "s"}`) : "None yet"),
    },
    addresses: { hi: "मेरे पते", en: "Addresses" },
    addressesSub: { hi: (n) => (n ? `${n} सेव` : "कोई नहीं"), en: (n) => (n ? `${n} saved` : "None yet") },
    help: { hi: "मदद", en: "Help" },
    helpSub: { hi: "WhatsApp पर", en: "On WhatsApp" },
  },
  active: {
    title: { hi: "चालू ऑर्डर", en: "Active order" },
    more: { hi: (n) => `+${n} और`, en: (n) => `+${n} more` },
    all: { hi: "सब देखें", en: "See all" },
  },
  sec: {
    profile: { hi: "प्रोफ़ाइल", en: "Profile" },
    addresses: { hi: "सेव पते", en: "Saved addresses" },
    addressesFoot: {
      hi: "पहला पता डिफ़ॉल्ट है — ऑर्डर करते समय अपने-आप भरता है। ज़्यादा से ज़्यादा 5।",
      en: "The first is your default — it fills itself in at checkout. Up to 5.",
    },
    prefs: { hi: "पसंद", en: "Preferences" },
    account: { hi: "खाता", en: "Account" },
    accountFoot: { hi: "Google से लॉगिन — कोई पासवर्ड नहीं।", en: "Signed in with Google — no password." },
  },
  row: {
    name: { hi: "नाम", en: "Name" },
    phone: { hi: "WhatsApp", en: "WhatsApp" },
    phoneNone: { hi: "जोड़ें", en: "Add" },
    email: { hi: "ईमेल", en: "Email" },
    addAddr: { hi: "नया पता जोड़ें", en: "Add an address" },
    full: { hi: "5 पते पूरे", en: "5 of 5 saved" },
    def: { hi: "डिफ़ॉल्ट", en: "Default" },
    theme: { hi: "थीम", en: "Theme" },
    language: { hi: "भाषा", en: "Language" },
    logout: { hi: "लॉगआउट", en: "Log out" },
    logoutAll: { hi: "सब डिवाइस से लॉगआउट", en: "Log out of all devices" },
    del: { hi: "खाता हटाएँ", en: "Delete account" },
    privacy: { hi: "गोपनीयता नीति", en: "Privacy policy" },
  },
  loggedOut: { hi: "लॉगआउट हो गए", en: "Logged out" },

  /* ---------- Profile sheet ---------- */
  prof: {
    title: { hi: "प्रोफ़ाइल बदलें", en: "Edit profile" },
    name: { hi: "आपका नाम", en: "Your name" },
    phone: { hi: "WhatsApp नंबर", en: "WhatsApp number" },
    phoneHelp: { hi: "ऑर्डर की जानकारी इसी नंबर पर भेजेंगे", en: "We send order updates to this number" },
    phonePh: { hi: "98765 43210", en: "98765 43210" },
    email: { hi: "ईमेल (Google)", en: "Email (Google)" },
    emailHelp: { hi: "Google खाते से — यहाँ नहीं बदलता", en: "From your Google account — can't change here" },
    errName: { hi: "कम से कम 2 अक्षर", en: "At least 2 letters" },
    errPhone: { hi: "10 अंकों का सही मोबाइल नंबर", en: "A valid 10-digit mobile number" },
    save: { hi: "सेव करें", en: "Save" },
    saved: { hi: "प्रोफ़ाइल सेव हो गई", en: "Profile saved" },
  },

  /* ---------- Address sheet ---------- */
  addr: {
    add: { hi: "नया पता", en: "New address" },
    edit: { hi: "पता बदलें", en: "Edit address" },
    asDefault: { hi: "इसे डिफ़ॉल्ट पता बनाएँ", en: "Make this my default" },
    save: { hi: "पता सेव करें", en: "Save address" },
    saved: { hi: "पता सेव हो गया", en: "Address saved" },
    remove: { hi: "यह पता हटाएँ", en: "Remove this address" },
    removeAsk: { hi: "पक्का हटाएँ?", en: "Remove it?" },
    removeYes: { hi: "हाँ, हटाएँ", en: "Yes, remove" },
    removed: { hi: "पता हटा दिया", en: "Address removed" },
    fix: { hi: "लाल वाले ख़ाने ठीक करें", en: "Please fix the fields in red" },
  },

  /* ---------- Confirm sheets ---------- */
  confirm: {
    allTitle: { hi: "सब डिवाइस से लॉगआउट?", en: "Log out everywhere?" },
    allBody: {
      hi: "फ़ोन, लैपटॉप — जहाँ-जहाँ आपका खाता खुला है, सब जगह से बाहर हो जाएँगे।",
      en: "You'll be signed out on every phone and laptop where your account is open.",
    },
    allYes: { hi: "हाँ, सब जगह से", en: "Yes, everywhere" },
    delTitle: { hi: "खाता हमेशा के लिए हटाएँ?", en: "Delete your account for good?" },
    delBody: {
      hi: "नाम, ईमेल, सेव पते और कार्ट मिट जाएँगे — यह वापस नहीं होगा। पुराने ऑर्डर का हिसाब (बिल/डिलीवरी) रहता है, पर खाते से अलग।",
      en: "Your name, email, saved addresses and cart are erased — this can't be undone. Past order records (billing/delivery) stay, unlinked from you.",
    },
    delYes: { hi: "हाँ, खाता हटाएँ", en: "Yes, delete account" },
    deleted: { hi: "खाता हटा दिया गया", en: "Account deleted" },
    cancel: { hi: "रहने दें", en: "Cancel" },
    close: { hi: "बंद करें", en: "Close" },
  },

  /* ---------- Orders page ---------- */
  orders: {
    title: { hi: "मेरे ऑर्डर", en: "My orders" },
    meta: { hi: "मेरे ऑर्डर", en: "My orders" },
    backTo: { hi: "मेरा खाता", en: "My account" },
    count: { hi: (n) => `${n} ऑर्डर`, en: (n) => `${n} order${n === 1 ? "" : "s"}` },
    search: { hi: "ऑर्डर नंबर या पौधे का नाम खोजें", en: "Search order no. or plant" },
    clear: { hi: "खोज साफ़ करें", en: "Clear search" },
    loading: { hi: "ऑर्डर आ रहे हैं…", en: "Loading your orders…" },
    tabs: {
      all: { hi: "सभी", en: "All" },
      active: { hi: "चालू", en: "Active" },
      done: { hi: "भेजे गए", en: "Shipped" },
      cancelled: { hi: "रद्द", en: "Cancelled" },
      label: { hi: "ऑर्डर छाँटें", en: "Filter orders" },
    },
    none: { hi: "अभी कोई ऑर्डर नहीं", en: "No orders yet" },
    noneSub: {
      hi: "आम, अमरूद, नींबू — नर्सरी से सीधे कलमी पौधे मँगाइए। आपके ऑर्डर यहीं दिखेंगे।",
      en: "Mango, guava, lemon — grafted plants straight from the nursery. Your orders will show up here.",
    },
    noMatch: { hi: "कोई ऑर्डर नहीं मिला", en: "No matching orders" },
    noMatchSub: { hi: "दूसरा नाम या ऑर्डर नंबर आज़माएँ", en: "Try another name or order number" },
    shop: { hi: "पौधे देखें", en: "Browse plants" },
    guest: { hi: "बिना लॉगिन वाला ऑर्डर? नंबर + फ़ोन से देखें", en: "Ordered without login? Track with number + phone" },
    andMore: { hi: (n) => ` और ${n} पौधे`, en: (n) => ` + ${n} more` },
    plants: { hi: (n) => `${n} पौधे`, en: (n) => `${n} plant${n === 1 ? "" : "s"}` },
    placed: { hi: (d) => `${d} को ऑर्डर किया`, en: (d) => `Ordered ${d}` },
    step: { hi: (i, n) => `कदम ${i}/${n}`, en: (i, n) => `Step ${i}/${n}` },
    courierDue: { hi: "कूरियर चार्ज बाक़ी", en: "Courier charge due" },
  },

  /* ---------- Order detail ---------- */
  od: {
    title: { hi: "ऑर्डर की जानकारी", en: "Order details" },
    backTo: { hi: "सभी ऑर्डर", en: "All orders" },
    notFound: { hi: "यह ऑर्डर आपके खाते में नहीं मिला", en: "This order isn't in your account" },
    notFoundSub: {
      hi: "बिना लॉगिन किया था? ऑर्डर नंबर और फ़ोन से स्टेटस देखें।",
      en: "Ordered without logging in? Track it with the order number and phone.",
    },
    orderNo: { hi: "ऑर्डर नंबर", en: "Order no." },
    copy: { hi: "कॉपी", en: "Copy" },
    copied: { hi: "ऑर्डर नंबर कॉपी हो गया", en: "Order number copied" },
    track: { hi: "ऑर्डर कहाँ है", en: "Where's my order" },
    items: { hi: "पौधे", en: "Plants" },
    price: { hi: "हिसाब", en: "Price details" },
    plantsTotal: { hi: (n) => `पौधे (${n})`, en: (n) => `Plants (${n})` },
    delivery: { hi: "डिलीवरी", en: "Delivery" },
    deliveryLater: { hi: "पैकिंग के बाद तय", en: "Set after packing" },
    free: { hi: "मुफ़्त", en: "Free" },
    bulk: { hi: "होलसेल रेट लगा", en: "Wholesale rate applied" },
    total: { hi: "कुल रकम", en: "Order total" },
    paid: { hi: "पेमेंट मिल गया", en: "Payment received" },
    unpaid: { hi: "पेमेंट जाँच रहे हैं", en: "Checking payment" },
    shipTo: { hi: "डिलीवरी का पता", en: "Delivery address" },
    note: { hi: "आपका नोट", en: "Your note" },
    courier: { hi: "कूरियर", en: "Courier" },
    awb: { hi: "ट्रैकिंग नंबर", en: "Tracking no." },
    courierLink: { hi: "कूरियर की साइट पर देखें", en: "Track on courier site" },
    perPlant: { hi: "प्रति पौधा", en: "each" },
    perCrate: { hi: "प्रति क्रेट", en: "per crate" },
    again: { hi: "फिर से मँगाएँ", en: "Order again" },
    againDone: { hi: "पौधे कार्ट में जुड़ गए", en: "Plants added to your cart" },
    againSub: { hi: "मात्रा बदलनी हो तो कार्ट में बदलें", en: "Change quantities in the cart" },
    againNone: { hi: "ये पौधे अभी ऑनलाइन नहीं मिल रहे", en: "These plants aren't available online right now" },
    goCart: { hi: "कार्ट देखें", en: "View cart" },
    help: { hi: "मदद", en: "Help" },
    helpMsg: {
      hi: (id) => `नमस्ते SNP Biotech, मेरे ऑर्डर ${id} के बारे में बात करनी है।`,
      en: (id) => `Hello SNP Biotech, I need help with my order ${id}.`,
    },
    payCourier: { hi: "कूरियर चार्ज भरें", en: "Pay courier charge" },
    payCourierSub: {
      hi: "पौधे पैक हो गए — भेजने से पहले कूरियर चार्ज बाक़ी है",
      en: "Your plants are packed — the courier charge is due before dispatch",
    },
    cancelled: {
      hi: "यह ऑर्डर रद्द हो गया। पैसे कटे हों तो WhatsApp पर बताइए — हम लौटा देंगे।",
      en: "This order was cancelled. If money was deducted, tell us on WhatsApp — we'll refund it.",
    },
  },

  /* 4 kadam (customer ki zubaan mein) */
  steps: {
    received: { hi: "ऑर्डर मिला", en: "Order placed" },
    paid: { hi: "पेमेंट पक्का", en: "Payment confirmed" },
    packed: { hi: "पैक हुआ", en: "Packed" },
    shipped: { hi: "भेज दिया", en: "Shipped" },
  },
  stepsSub: {
    received: { hi: "हम आपका पेमेंट जाँच रहे हैं", en: "We're checking your payment" },
    paid: { hi: "नर्सरी में पौधे चुने जा रहे हैं", en: "Plants are being picked at the nursery" },
    packed: { hi: "पौधे पैक होकर तैयार हैं", en: "Plants are packed and ready" },
    shipped: { hi: "कूरियर से आपकी ओर निकल चुके हैं", en: "On the way to you by courier" },
  },
  status: {
    received: { hi: "पेमेंट जाँच रहे हैं", en: "Checking payment" },
    paid: { hi: "पेमेंट मिला", en: "Payment received" },
    packed: { hi: "पैक हो गया", en: "Packed" },
    courierpaid: { hi: "भेजने की तैयारी", en: "Getting ready to ship" },
    shipped: { hi: "भेज दिया", en: "Shipped" },
    delivered: { hi: "पहुँच गया", en: "Delivered" },
    cancelled: { hi: "रद्द", en: "Cancelled" },
  },
};

export const tx = (o, lang) => (o == null ? "" : typeof o === "string" ? o : o[lang] ?? o.hi);
