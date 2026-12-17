import { RATE_LIST } from "@/components/checkout/rateList";
import { getPlant } from "@/components/plants/plantsModel";

// =========================================================
// RATE + DELIVERY ka engine — browser aur server dono pe ek hi hisaab
//
// Asli data: Firestore config/pricing (rateList.js jaisa roop). Beej: rateList.js.
//   DB se NUMBERS badalte hain (w, r, bulkFrom, retailAdd, delivery ke ank).
//   DHAANCHA code se (kaun sa paudha, kism, crate, special, band) — naya paudha/kism = code + deploy.
//
// Rate: poore order mein bulkFrom+ paudhe (countsForBulk wale) → sab pe w (thok), warna r (retail).
//       r nahi diya → w + retailAdd.
// Delivery: fal wale ₹perPlant har paudha + baaki paudhe ginti ki table (beech ki ginti ₹perPlant)
//           baaki > autoMax → crate se, pack hone ke baad (pending)
//           crate wale SKU (eucalyptus 40 ki crate) → har crate ₹crateUnit.perCrate, ginti se alag
// =========================================================

const int = (v, min, max) => {
  const n = Number(v);
  return Number.isInteger(n) && n >= min && n <= max ? n : null;
};
const MAXR = 100_000;

function cleanPlants(raw, missing) {
  const out = {};
  for (const [id, sp] of Object.entries(RATE_LIST.plants)) {
    if (!getPlant(id)) continue; // data mein paudha hi nahi
    const dp = raw?.[id] ?? {};
    const pick = (d, s, key) => {
      const v = int(d?.[key], 1, MAXR);
      if (v == null && s?.[key] != null && missing) missing.push(`${id}${s === sp ? "" : "." + s.__id}.${key}`);
      return v ?? s?.[key] ?? null;
    };
    const varieties = {};
    for (const [vid, sv] of Object.entries(sp.varieties ?? {})) {
      const dv = dp.varieties?.[vid];
      varieties[vid] = { w: pick(dv, { ...sv, __id: vid }, "w"), r: pick(dv, { ...sv, __id: vid }, "r") };
    }
    out[id] = {
      // dhaancha — sirf code se
      off: sp.off === true,
      special: sp.special === true,
      varietyOnly: sp.varietyOnly === true,
      unit: sp.unit ?? null,
      per: sp.per ?? 1,
      countsForBulk: sp.countsForBulk !== false,
      // ank — DB se (galat/khaali → beej)
      w: sp.off ? null : pick(dp, sp, "w"),
      r: sp.off || sp.special ? null : pick(dp, sp, "r"),
      varieties,
    };
  }
  return out;
}

function cleanDelivery(raw) {
  const s = RATE_LIST.delivery;
  const d = raw ?? {};
  const slab = {};
  const src = d.other?.slab && typeof d.other.slab === "object" ? d.other.slab : s.other.slab;
  for (const [k, v] of Object.entries(src)) {
    const n = int(k, 1, 10_000);
    const a = int(v, 0, MAXR);
    if (n != null && a != null) slab[n] = a;
  }
  return {
    fruit: {
      perPlant: int(d.fruit?.perPlant, 0, 10_000) ?? s.fruit.perPlant,
      plants: [...s.fruit.plants], // dhaancha — code se
    },
    other: {
      slab: Object.keys(slab).length ? slab : { ...s.other.slab },
      perPlant: int(d.other?.perPlant, 0, 10_000) ?? s.other.perPlant,
      autoMax: int(d.other?.autoMax, 1, 10_000) ?? s.other.autoMax,
      crate: {
        price: int(d.other?.crate?.price, 0, MAXR) ?? s.other.crate.price,
        min: int(d.other?.crate?.min, 1, 10_000) ?? s.other.crate.min,
        max: int(d.other?.crate?.max, 1, 10_000) ?? s.other.crate.max,
      },
    },
    crateUnit: {
      perCrate: int(d.crateUnit?.perCrate, 0, 10_000) ?? s.crateUnit.perCrate,
    },
  };
}

// DB (ya beej) se jo bhi aaye — jaancho. Galat/khaali ank → beej wala, aur `missing` mein naam (log ke liye)
export function normalizePricing(raw, source = "db") {
  const r = raw && typeof raw === "object" ? raw : {};
  const missing = source === "db" ? [] : null;
  const ms = r.updatedAt?.toMillis ? r.updatedAt.toMillis() : Number(r.updatedAt) || null;
  return {
    bulkFrom: int(r.bulkFrom, 1, 10_000) ?? RATE_LIST.bulkFrom,
    retailAdd: int(r.retailAdd, 0, 10_000) ?? RATE_LIST.retailAdd,
    plants: cleanPlants(r.plants, missing),
    delivery: cleanDelivery(r.delivery),
    missing: missing ?? [],
    source,
    version: int(r.version, 0, 1e9) ?? 0,
    updatedAt: ms,
  };
}

export const SEED_PRICING = normalizePricing(RATE_LIST, "seed");

let current = SEED_PRICING;
let appliedSig = "";
const sig = (p) => `${p.source}|${p.version}|${p.updatedAt}`;

// DB wale rate poori site pe (browser + server). Ek hi rate pe dobara kuch nahi karta.
export function applyPricing(p) {
  if (!p?.plants) return;
  const s = sig(p);
  if (s === appliedSig) return;
  current = p;
  appliedSig = s;
}
export const pricingNow = () => current;

// { w, r } | null — null = online nahi bikta (band / special / kism chune bina)
export function rateFor(plantId, varietyId = null, p = current) {
  const pl = p.plants[plantId];
  if (!pl || pl.off || pl.special) return null;
  const vr = varietyId ? pl.varieties[varietyId] : null;
  if (pl.varietyOnly && !vr) return null;
  const w = vr?.w ?? pl.w;
  if (w == null) return null;
  const r = vr?.r ?? pl.r ?? w + p.retailAdd;
  return { w, r };
}

// Ek paudhe (ya crate) ka rate — thok (bulk) ya retail
export const unitPrice = (rate, bulk) => (rate ? (bulk ? rate.w : rate.r) : null);

// Paudha "fal wala" (₹60 delivery) hai?
export const isFruitDelivery = (plantId, p = current) => p.delivery.fruit.plants.includes(plantId);

// Delivery: fruit = fal wale paudhon ki ginti · other = baaki paudhon ki ginti · crateN = crate wale SKU ki crate
//   (eucalyptus: 1 crate = 40 paudhe, par delivery crate ke hisaab se — ₹perCrate har crate, "other" mein nahi gine)
// → { amount, pending, fruit: {n, amount}, other: {n, amount|null, crates?}, crate: {n, amount, per} }
export function deliveryFor(fruitN, otherN, p = current, crateN = 0) {
  const d = p.delivery;
  const fruitAmt = fruitN * d.fruit.perPlant;
  const perCrate = d.crateUnit?.perCrate ?? 0;
  const crateAmt = crateN * perCrate;
  let otherAmt = 0;
  let pending = false;
  let crates = null;
  if (otherN > 0) {
    if (otherN > d.other.autoMax) {
      pending = true; // crate se — pack hone ke baad, paudhon ke size se crate ginke
      otherAmt = null;
      crates = { price: d.other.crate.price, min: d.other.crate.min, max: d.other.crate.max };
    } else {
      otherAmt = d.other.slab[otherN] ?? otherN * d.other.perPlant;
    }
  }
  return {
    amount: fruitAmt + (otherAmt ?? 0) + crateAmt,
    pending,
    fruit: { n: fruitN, amount: fruitAmt },
    other: { n: otherN, amount: otherAmt, crates },
    crate: { n: crateN, amount: crateAmt, per: perCrate },
  };
}

// Kism chunne ke baad hi rate pata chalega? (amrud) → sabse sasta "₹… से"
export function fromRate(plantId, p = current) {
  const pl = p.plants[plantId];
  if (!pl || pl.off || pl.special) return null;
  const all = [rateFor(plantId, null, p), ...Object.keys(pl.varieties).map((v) => rateFor(plantId, v, p))].filter(
    Boolean,
  );
  if (!all.length) return null;
  return all.reduce((a, b) => (b.r < a.r ? b : a));
}
