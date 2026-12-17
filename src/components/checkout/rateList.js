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
    litchi: { w: 320, r: 400 },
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
    // Online nahi bikte
    banana: { off: true },
    papaya: { off: true },
  },

  // 7. Delivery — paudhon ki keemat se ALAG, par ek hi payment mein judti hai
  delivery: {
    // A. Fal wale: ₹60 har paudha
    fruit: {
      perPlant: 60,
      plants: ["mango", "chikoo", "litchi", "kinnow", "mosambi", "amla", "fig", "avocado", "pomegranate"],
    },
    // B. Baaki paudhe: ginti ke hisaab se (list ki table) · beech ki ginti ₹20 har paudha
    other: {
      slab: { 1: 40, 2: 40, 3: 60, 5: 100, 8: 150, 10: 200, 13: 260, 15: 300, 20: 400, 25: 450, 50: 800 },
      perPlant: 20,
      autoMax: 50, // isse zyada → crate se (80–120 paudhe ₹900/crate, size pe) → pack hone ke baad batayenge
      crate: { price: 900, min: 80, max: 120 },
    },
    // C. Dono hon to dono alag gin ke jodo
    // D. Crate wale paudhe (eucalyptus — 40 paudhe ki ek crate): har crate ₹40 delivery.
    //    Ye upar ki "baaki paudhe" ginti mein NAHI gine jaate (warna 1 crate = 40 paudhe = ₹800 lagta)
    crateUnit: { perCrate: 40 },
  },
};
