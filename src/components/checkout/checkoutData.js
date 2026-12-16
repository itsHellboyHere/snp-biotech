// =========================================================
// Checkout ka saara business data — partner ke order.html / status.html (CONFIG) se, bina badle.
// Google Sheet backend (Code.gs) isi format ko samajhta hai — yahan kuch badlo to dono
// jagah (Sheet + ye file) saath badlo.
//
// Rate kaise lagta hai:
//   kul paudhe >= bulkFrom (25)  → bulk rate (r)
//   kul paudhe <  bulkFrom       → r + 30%, agle 5 rupaye tak upar (ceil(r * 1.30 / 5) * 5)
// =========================================================

export const CHECKOUT = {
  whatsapp: "919568555404", // WhatsApp, bina "+" ke
  phoneDisplay: "9568555404",
  upiId: "9568555404@ybl",
  upiPhone: "9568555404", // "मोबाइल नंबर पर भेजें" wala number (isi UPI se juda)
  // Bank transfer (IMPS/NEFT) — null = checkout pe chhupa rahega. Client details de to yahan bharo:
  // bank: { name: "NETR PAL SO RAM KUMAR", account: "XXXXXXXXXXXX", ifsc: "PUNB0XXXXXX", bank: "Punjab National Bank" },
  bank: null,
  galleryQrMax: 2000, // gallery se QR scan karke ek baar mein itna hi (NPCI) — isse badi rakam pe "QR फ़ोटो सेव करें" nahi
  payeeName: "NETR PAL SO RAM KUMAR",
  udyam: "UDYAM-UP-59-0127324",
  minOrder: 0, // 0 = koi minimum nahi
  bulkFrom: 25,
  smallPct: 30,
  bigNote: 100000, // isse upar: "UPI ki roz ki limit" wala note
  maxTotal: 1000000, // isse upar: order block, call karne ko kaho
  // Google Apps Script Web app (Deploy → Manage deployments → New version; "New deployment" se URL badal jaata hai)
  sheetUrl:
    "https://script.google.com/macros/s/AKfycbz3Upz4yLuI0ZPzIcVFSxUbckzskTaBE0bQVzMcCj3FutE5d3FarXt31I4o3i0VVRlw/exec",
  extraTerms: [], // refund / cancellation ki shartein — client se approve hone ke baad yahan { hi, en }
};

export const GROUPS = [
  { id: "fruit", name: { hi: "फलदार पौधे", en: "Fruit plants" } },
  { id: "timber", name: { hi: "लकड़ी के पौधे", en: "Timber plants" } },
];

// r = bulk rate (25+ paudhe) · img = photo (/plants/real = nursery ki asli, /plants/checkout = Muse se bani) · site = "मेरी सूची" wala id
export const PLANTS = [
  { id: "guava", g: "fruit", hi: "अमरूद", en: "Guava", r: 120, img: "/plants/guava-taiwan.webp", site: "guava" },
  { id: "lemon", g: "fruit", hi: "नींबू", en: "Lemon", r: 160, img: "/plants/real/lemon-1.webp", site: "lemon" },
  { id: "kinnow", g: "fruit", hi: "किन्नू", en: "Kinnow", r: 130, img: "/plants/real/kinnow-1.webp", site: "kinnow" },
  { id: "chikoo", g: "fruit", hi: "चीकू", en: "Chikoo", r: 320, img: "/plants/real/chikoo-1.webp", site: "chikoo" },
  { id: "litchi", g: "fruit", hi: "लीची", en: "Litchi", r: 320, img: "/plants/real/litchi-1.webp", site: "litchi" },
  { id: "mosambi", g: "fruit", hi: "मौसमी", en: "Mosambi", r: 130, img: "/plants/real/mosambi-1.webp", site: "mosambi" },
  { id: "mango", g: "fruit", hi: "आम", en: "Mango", r: 350, img: "/plants/real/mango-1.webp", site: "mango" },
  { id: "papaya", g: "fruit", hi: "पपीता", en: "Papaya", r: 35, img: "/plants/checkout/papaya.webp", site: "papaya" },
  { id: "banana", g: "fruit", hi: "केला", en: "Banana", r: 35, img: "/plants/checkout/banana.webp", site: "banana" },
  { id: "pomegranate", g: "fruit", hi: "अनार", en: "Pomegranate", r: 220, img: "/plants/checkout/pomegranate.webp", site: "pomegranate" },
  { id: "amla", g: "fruit", hi: "आंवला", en: "Amla", r: 210, img: "/plants/amla.webp", site: "amla" },
  { id: "fig", g: "fruit", hi: "अंजीर", en: "Fig", r: 180, img: "/plants/checkout/fig.webp", site: "fig" },
  { id: "avocado", g: "fruit", hi: "एवोकाडो", en: "Avocado", r: 700, img: "/plants/checkout/avocado.webp", site: "avocado" },
  { id: "eucalyptus", g: "timber", hi: "यूकेलिप्टस", en: "Eucalyptus", r: 18, img: "/plants/checkout/eucalyptus.webp", site: "eucalyptus" },
  { id: "poplar", g: "timber", hi: "पॉपलर", en: "Poplar", r: 52, img: "/plants/checkout/poplar.webp", site: "poplar" },
  { id: "mahogany", g: "timber", hi: "महोगनी", en: "Mahogany", r: 110, img: "/plants/checkout/mahogany.webp", site: "mahogany" },
  { id: "sandalwood", g: "timber", hi: "चंदन", en: "Sandalwood", r: 190, img: "/plants/checkout/sandalwood.webp", site: "sandalwood" },
  { id: "neem", g: "timber", hi: "नीम", en: "Neem", r: 120, img: "/plants/neem.webp", site: "neem" },
  { id: "toon", g: "timber", hi: "तून", en: "Toon", r: 110, img: "/plants/checkout/toon.webp", site: "toon" },
  { id: "teak", g: "timber", hi: "सागवान", en: "Teak", r: 80, img: "/plants/teak.webp", site: "teak" },
  { id: "shisham", g: "timber", hi: "शीशम", en: "Shisham", r: 120, img: "/plants/checkout/shisham.webp", site: "shisham" },
  // ⚠️ SIRF LIVE TEST KE LIYE (₹1) — tabhi dikhta hai jab link mein ?test=1 ho (phone/desktop dono):
  //    snpbiotech.in/order?test=1  · band karna: ?test=0  · test ke baad ye line + Code.gs ka 'Test plant' hata do
  // { id: "test", g: "test", hi: "टेस्ट पौधा", en: "Test plant", r: 1, fixed: true, test: true },
];

export const TEST_KEY = "snp:test"; // sessionStorage — ?test=1 ek baar khola to us tab mein yaad (adhoore order mein test paudha ho to bhi on)

// "आपके लिए सुझाव" — sabse zyada bikne wale pehle (photo wale paudhe upar)
export const POPULAR = ["guava", "lemon", "mango", "amla", "kinnow", "litchi", "mosambi", "chikoo", "teak", "neem",
  "papaya", "banana", "pomegranate", "mahogany", "eucalyptus", "poplar", "sandalwood", "fig", "toon", "shisham", "avocado"];


// Sheet mein Hindi naam hi jaata hai (partner ke page jaisa) — dropdown mein dono
export const STATES = [
  { hi: "उत्तर प्रदेश", en: "Uttar Pradesh" },
  { hi: "उत्तराखंड", en: "Uttarakhand" },
  { hi: "दिल्ली", en: "Delhi" },
  { hi: "हरियाणा", en: "Haryana" },
  { hi: "पंजाब", en: "Punjab" },
  { hi: "राजस्थान", en: "Rajasthan" },
  { hi: "मध्य प्रदेश", en: "Madhya Pradesh" },
  { hi: "बिहार", en: "Bihar" },
  { hi: "झारखंड", en: "Jharkhand" },
  { hi: "छत्तीसगढ़", en: "Chhattisgarh" },
  { hi: "गुजरात", en: "Gujarat" },
  { hi: "महाराष्ट्र", en: "Maharashtra" },
  { hi: "हिमाचल प्रदेश", en: "Himachal Pradesh" },
  { hi: "जम्मू और कश्मीर", en: "Jammu and Kashmir" },
  { hi: "पश्चिम बंगाल", en: "West Bengal" },
  { hi: "ओडिशा", en: "Odisha" },
  { hi: "असम", en: "Assam" },
  { hi: "कर्नाटक", en: "Karnataka" },
  { hi: "तेलंगाना", en: "Telangana" },
  { hi: "आंध्र प्रदेश", en: "Andhra Pradesh" },
  { hi: "तमिलनाडु", en: "Tamil Nadu" },
  { hi: "केरल", en: "Kerala" },
  { hi: "गोवा", en: "Goa" },
  { hi: "अन्य राज्य या केंद्र शासित प्रदेश", en: "Other state or union territory" },
];

export const SESSION_KEY = "snp_order_state"; // partner ke page wala hi naam
