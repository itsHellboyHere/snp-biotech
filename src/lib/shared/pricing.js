import { CHECKOUT, PLANTS } from "@/components/checkout/checkoutData";

// =========================================================
// RATE — asli jagah Firestore: config/pricing
//   { bulkFrom: 25, smallPct: 30, rates: { guava: 120, lemon: 160, … }, version, updatedAt }
//   rates = 25+ wala thok rate (r). 25 se kam = ceil(r × (1 + smallPct%) / 5) × 5
//
// checkoutData.js ke rate ab sirf BEEJ (seed) hain: `npm run db:seed-pricing` inhe DB mein daalta hai.
// Site DB ke rate dikhati hai (applyPricing), order ka total server DB ke rate se ginta hai.
// =========================================================

const SELL = PLANTS.filter((p) => !p.test && !p.fixed);
const IDS = new Set(SELL.map((p) => p.id));
const MAX_RATE = 100_000;

export const SEED_PRICING = Object.freeze({
  bulkFrom: CHECKOUT.bulkFrom,
  smallPct: CHECKOUT.smallPct,
  rates: Object.freeze(Object.fromEntries(SELL.map((p) => [p.id, p.r]))),
  missing: Object.freeze([]),
  source: "seed",
  version: 0,
  updatedAt: null,
});

const intIn = (v, min, max) => {
  const n = Number(v);
  return Number.isInteger(n) && n >= min && n <= max ? n : null;
};

// DB se jo bhi aaye — jaancho. Galat/missing rate → beej wala (aur `missing` mein naam, taaki log ho)
export function normalizePricing(raw, source = "db") {
  const r = raw && typeof raw === "object" ? raw : {};
  const rates = {};
  const missing = [];
  for (const id of IDS) {
    const v = intIn(r.rates?.[id], 1, MAX_RATE);
    if (v == null) missing.push(id);
    rates[id] = v ?? SEED_PRICING.rates[id];
  }
  const ms = r.updatedAt?.toMillis ? r.updatedAt.toMillis() : Number(r.updatedAt) || null;
  return {
    bulkFrom: intIn(r.bulkFrom, 1, 10_000) ?? SEED_PRICING.bulkFrom,
    smallPct: intIn(r.smallPct, 0, 300) ?? SEED_PRICING.smallPct,
    rates,
    missing,
    source,
    version: intIn(r.version, 0, 1e9) ?? 0,
    updatedAt: ms,
  };
}

// 25 se kam wala rate
export const smallRate = (r, p) => Math.ceil((r * (1 + p.smallPct / 100)) / 5) * 5;
export const unitRateWith = (r, bulk, p) => (bulk ? r : smallRate(r, p));

const sig = (p) => `${p.source}|${p.version}|${p.bulkFrom}|${p.smallPct}|${JSON.stringify(p.rates)}`;
let applied = "";

// DB ke rate poori site ke data mein bhar do (checkout, catalog, cart sab isi data se padhte hain).
// Browser aur server dono pe — ek hi rate sabko, isliye ek jagah badalna kaafi.
export function applyPricing(p) {
  if (!p?.rates) return;
  const s = sig(p);
  if (s === applied) return;
  for (const plant of PLANTS) {
    if (!plant.fixed && Number.isInteger(p.rates[plant.id])) plant.r = p.rates[plant.id];
  }
  CHECKOUT.bulkFrom = p.bulkFrom;
  CHECKOUT.smallPct = p.smallPct;
  applied = s;
}
