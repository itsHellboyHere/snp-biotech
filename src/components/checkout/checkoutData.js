// =========================================================
// Checkout ka saara business data — partner ke order.html / status.html (CONFIG) se.
//
// RATE ab yahan NAHI: Firestore config/pricing (beej: rateList.js) → lib/shared/pricing.js
// Yahan PLANTS = bechne layak "SKU" (paudha + kism), har ek ka rate getter se, abhi ke (DB) rate se:
//   r  = thok (w) · rr = retail · unit "crate" = per paudhe ek crate (eucalyptus 40)
// Thok: poore order mein bulkFrom (25)+ paudhe → sab pe r, warna rr.
// =========================================================

import { PLANTS as CATALOG } from "@/components/plants/plantsModel";
import { RATE_LIST } from "./rateList";
import { pricingNow, rateFor } from "@/lib/shared/pricing";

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
  // thok kitne paudhon se — DB (config/pricing) se, abhi ka
  get bulkFrom() {
    return pricingNow().bulkFrom;
  },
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

// ---------- SKU: har bechne layak (paudha, kism) ek line ----------
// Kism wale paudhe: har kism alag line (order mein "आम दशहरी" likha jaaye, "आम" nahi).
// Jis paudhe ka rate kism pe nahi tikta (aam, nimbu…) uski "bina kism" line bhi (card se seedha jodna).
// Amrud (varietyOnly): sirf kism wali lines — kism chune bina nahi bikta.
// Band (off) / Special order (poplar) — yahan nahi (site pe WhatsApp). Kela, papita Dec 2026 se online.
const GROUP_OF = { fruit: "fruit", citrus: "fruit", timber: "timber", shade: "timber", flower: "timber" };
const joinName = (plant, v) => (v.includes(plant) ? v : `${plant} ${v}`);

function makeSku(p, v, rl) {
  const variety = v?.id ?? null;
  const unit = rl.unit ?? null;
  const crate = unit === "crate";
  return {
    id: variety ? `${p.id}-${variety}` : p.id,
    plant: p.id,
    variety,
    site: p.id, // "मेरी सूची" ka paudha id
    g: GROUP_OF[p.category] ?? "fruit",
    hi: (v ? joinName(p.name.hi, v.name.hi) : p.name.hi) + (crate ? ` (क्रेट · ${rl.per} पौधे)` : ""),
    en: (v ? joinName(p.name.en, v.name.en) : p.name.en) + (crate ? ` (crate · ${rl.per} plants)` : ""),
    img: v?.img ?? p.shot,
    unit,
    per: rl.per ?? 1, // ek unit mein kitne paudhe (crate = 40)
    countsForBulk: rl.countsForBulk !== false,
    // abhi ka (DB) rate
    get r() {
      return rateFor(p.id, variety)?.w ?? null;
    },
    get rr() {
      return rateFor(p.id, variety)?.r ?? null;
    },
  };
}

function buildSkus() {
  const out = [];
  for (const p of CATALOG) {
    const rl = RATE_LIST.plants[p.id];
    if (!rl || rl.off || rl.special) continue;
    if (!rl.varietyOnly) out.push(makeSku(p, null, rl));
    for (const v of p.varieties) {
      if (rl.varietyOnly && !rl.varieties?.[v.id]) continue; // list mein nahi wali kism nahi bikti
      out.push(makeSku(p, v, rl));
    }
  }
  return out;
}

export const PLANTS = buildSkus();
export const RATE_LIST_PLANTS = RATE_LIST.plants; // dhaancha (off / special / crate) catalog ke liye
// ⚠️ SIRF LIVE TEST KE LIYE (₹1) — tabhi dikhta hai jab link mein ?test=1 ho:
//    PLANTS.push({ id: "test", g: "test", hi: "टेस्ट पौधा", en: "Test plant", r: 1, rr: 1, fixed: true, test: true, per: 1, countsForBulk: false });

const SKU_BY_ID = new Map(PLANTS.map((s) => [s.id, s]));
export const getSku = (id) => SKU_BY_ID.get(id) ?? null;

// "मेरी सूची" ki line (paudha, kism) → checkout SKU · null = abhi nahi bik sakta (amrud bina kism / band / special)
export function skuFor(plantId, variety = null) {
  if (variety && SKU_BY_ID.has(`${plantId}-${variety}`)) return SKU_BY_ID.get(`${plantId}-${variety}`);
  return SKU_BY_ID.get(plantId) ?? null;
}

export const TEST_KEY = "snp:test"; // sessionStorage — ?test=1 ek baar khola to us tab mein yaad (adhoore order mein test paudha ho to bhi on)

// "आपके लिए सुझाव" — sabse zyada bikne wale pehle (SKU id)
export const POPULAR = ["guava-taiwan-pink", "lemon", "mango", "amla", "kinnow", "litchi", "mosambi", "chikoo", "teak",
  "neem", "pomegranate", "mahogany", "eucalyptus", "sandalwood", "fig", "toon", "shisham", "avocado", "mango-miyazaki",
  "guava-red-king", "dragon-fruit-vietnam-white", "apple-harman-99", "papaya-red-baby", "banana-g9", "litchi-longan"];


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

// v2 (Dec 2026): PLANTS ab SKU list hai — purana save (paudhon ke kram se) galat jagah na bhare
export const SESSION_KEY = "snp_order_state_v2";
