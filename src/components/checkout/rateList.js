// =========================================================
// SNP BIOTECH — RATE LIST (final, Dec 2026) — BEEJ (seed)
//
// ⚠️ ASLI rate Firestore `config/pricing` mein hain. Ye file sirf beej hai:
//     npm run db:seed-pricing -- --write   → isi file se DB bharta hai
//   Site har minute DB padhti hai; order ka total server DB ke rate se ginta hai.
//
// w = Wholesale (thok) · r = Retail. Jahan r nahi diya → r = w + retailAdd (₹80) — list ki shart 3.
// Thok rate: poore order mein bulkFrom (25) ya zyada paudhe → SAB paudhon pe w.
//   (Eucalyptus crate 25 ki ginti mein NAHI — crate khud 40 paudhon ka thok pack hai)
//
// Is file mein koi import NAHI (seed script seedha padhta hai).
// =========================================================

export const RATE_LIST = {
  bulkFrom: 25,
  retailAdd: 80,

  // id = plantsData ka paudha. varieties = kism ka apna rate (baaki kismein paudhe wala rate).
  // varietyOnly: true → kism chune bina nahi bikta (har kism ka rate alag)
  plants: {
    // 1. Amrud — sab 1.5–2 ft
    guava: {
      varietyOnly: true,
      varieties: {
        "taiwan-pink": { w: 120, r: 199 },
        "golden-8": { w: 180, r: 260 },
        "red-diamond": { w: 180, r: 260 },
        "red-king": { w: 280, r: 420 },
        "black-diamond": { w: 240, r: 320 },
        "barf-khana": { w: 160, r: 220 },
        "hisar-safeda": { w: 160, r: 220 },
      },
    },
    // 3. Fal wale
    mango: { w: 350, r: 430, varieties: { miyazaki: { w: 700, r: 800 } } }, // Normal Aam ≠ Miyazaki
    chikoo: { w: 320, r: 400 },
    litchi: { w: 320, r: 400, varieties: { longan: { w: 660, r: 740 } } }, // Longan (bhoori leechi) ka rate alag (Dec 2026)
    kinnow: { w: 130, r: 170 },
    mosambi: { w: 130, r: 210 },
    amla: { w: 210, r: 290 },
    fig: { w: 180, r: 260 },
    avocado: { w: 700, r: 780 },
    pomegranate: { w: 350, r: 420 }, // Vishal ne pakka kiya: R 420, W 350
    // 4. Nimbu — sab kismein ek rate
    lemon: { w: 160, r: 220 },
    // 5. Lakdi
    mahogany: { w: 120, r: 160 },
    sandalwood: { w: 140, r: 250 },
    neem: { w: 120, r: 160 },
    toon: { w: 110, r: 150 },
    teak: { w: 120, r: 160 },
    shisham: { w: 120, r: 160 },
    eucalyptus: { unit: "crate", per: 40, w: 720, r: 820, countsForBulk: false }, // sirf 40 ki crate
    poplar: { special: true, w: 52 }, // 12 ft — sirf Special Order (WhatsApp)
    // 6. Naye paudhe (partner ki list, 30 Dec 2026) — har kism ka apna rate
    papaya: { varietyOnly: true, varieties: { "red-baby": { w: 40, r: 55 }, "15-number": { w: 40, r: 55 } } },
    banana: { varietyOnly: true, varieties: { g9: { w: 40, r: 55 } } },
    apple: { varietyOnly: true, varieties: { "harman-99": { w: 450, r: 600 } } }, // 3–4 ft
    "dragon-fruit": {
      varietyOnly: true,
      varieties: {
        "vietnam-white": { w: 90, r: 120 },
        "american-beauty": { w: 90, r: 120 },
        "royal-red": { w: 90, r: 120 },
        "physical-graffiti": { w: 90, r: 120 },
        "yellow-dragon": { w: 90, r: 120 },
      },
    },
  },

  // 7. Delivery — paudhon ki keemat se ALAG, par ek hi payment mein judti hai (Dec 2026, partner ka naya niyam)
  //    v: 2 = naya roop. DB mein purana roop (ginti ki table / crate) mila to wo nahi, ye beej wala chalega.
  delivery: {
    v: 2,
    // A. Bade paudhe (2–4 ft) — amrud/nimbu chhod ke sab: ₹60 har paudha
    fruit: { perPlant: 60 },
    // B. Chhote paudhe (1.5–2 ft) — amrud, nimbu: ₹40 har paudha
    other: { perPlant: 40, plants: ["guava", "lemon"] },
    // C. Crate wale paudhe (eucalyptus — 40 paudhe ki ek crate): har crate ₹40 delivery
    crateUnit: { perCrate: 40 },
  },
};
