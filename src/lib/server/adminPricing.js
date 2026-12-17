import "server-only";
import { FieldValue } from "firebase-admin/firestore";
import { db } from "./firebaseAdmin";
import { RATE_LIST } from "@/components/checkout/rateList";
import { getPlant } from "@/components/plants/plantsModel";
import { normalizePricing, SEED_PRICING } from "@/lib/shared/pricing";

// =========================================================
// Admin: rate dekhna / badalna (Firestore config/pricing)
//   DB mein sirf ANK (w, r, bulkFrom, retailAdd, delivery). Dhaancha (kaun sa paudha, kism, crate,
//   band, special) code se — naya paudha = code + deploy. Har save se pehle purana roop
//   pricingHistory/{version} mein (galti ho to wapas laa sako).
// =========================================================

const PRICING = () => db().collection("config").doc("pricing");

// Form ke liye: paudhon ki line — naam, kism, kaun se khaane bharne hain
export function pricingShape() {
  return Object.entries(RATE_LIST.plants)
    .filter(([id]) => getPlant(id))
    .map(([id, sp]) => {
      const p = getPlant(id);
      return {
        id,
        hi: p.name.hi,
        en: p.name.en,
        off: sp.off === true,
        special: sp.special === true,
        varietyOnly: sp.varietyOnly === true,
        crate: sp.unit === "crate" ? sp.per ?? 1 : null,
        hasOwn: !sp.off && !sp.varietyOnly && sp.w != null, // paudhe ka apna (bina kism) rate
        ownR: !sp.special, // special order ka retail nahi
        varieties: Object.keys(sp.varieties ?? {}).map((vid) => {
          const v = p.varieties.find((x) => x.id === vid);
          return { id: vid, hi: v?.name.hi ?? vid, en: v?.name.en ?? vid };
        }),
      };
    });
}

// DB ka saaf roop (ya beej, agar doc hi nahi)
export async function readPricing() {
  const snap = await PRICING().get();
  const raw = snap.exists ? snap.data() : null;
  const p = raw ? normalizePricing(raw, "db") : SEED_PRICING;
  return {
    exists: snap.exists,
    pricing: numbersOf(p),
    seed: numbersOf(SEED_PRICING),
    missing: p.missing ?? [],
    version: p.version ?? 0,
    updatedAt: p.updatedAt ?? null,
    updatedBy: raw?.updatedBy ?? null,
    shape: pricingShape(),
  };
}

// Sirf ank — wahi jo DB mein rehte hain
function numbersOf(p) {
  const plants = {};
  for (const [id, pl] of Object.entries(p.plants)) {
    const varieties = {};
    for (const [vid, v] of Object.entries(pl.varieties ?? {})) varieties[vid] = { w: v.w ?? null, r: v.r ?? null };
    plants[id] = { w: pl.w ?? null, r: pl.r ?? null, varieties };
  }
  return {
    bulkFrom: p.bulkFrom,
    retailAdd: p.retailAdd,
    plants,
    delivery: {
      fruit: { perPlant: p.delivery.fruit.perPlant },
      other: {
        slab: { ...p.delivery.other.slab },
        perPlant: p.delivery.other.perPlant,
        autoMax: p.delivery.other.autoMax,
        crate: { ...p.delivery.other.crate },
      },
      crateUnit: { perCrate: p.delivery.crateUnit.perCrate },
    },
  };
}

// Admin ka bheja roop jaancho → { ok, data } | { error, bad: [...] }
// Har khaali/galat ank `bad` mein (chupchaap beej wala nahi — admin ko dikhe kya galat hai)
export function checkPricing(body) {
  const n = normalizePricing(body, "db");
  const bad = [...n.missing];
  const okInt = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
  if (!okInt(body?.bulkFrom, 1, 10_000)) bad.push("bulkFrom");
  if (!okInt(body?.retailAdd, 0, 10_000)) bad.push("retailAdd");
  const d = body?.delivery ?? {};
  if (!okInt(d.fruit?.perPlant, 0, 10_000)) bad.push("delivery.fruit.perPlant");
  if (!okInt(d.other?.perPlant, 0, 10_000)) bad.push("delivery.other.perPlant");
  if (!okInt(d.other?.autoMax, 1, 10_000)) bad.push("delivery.other.autoMax");
  if (d.crateUnit != null && !okInt(d.crateUnit.perCrate, 0, 10_000)) bad.push("delivery.crateUnit.perCrate");
  for (const k of ["price", "min", "max"]) if (!okInt(d.other?.crate?.[k], k === "price" ? 0 : 1, 100_000)) bad.push(`delivery.other.crate.${k}`);
  const slab = d.other?.slab;
  if (!slab || typeof slab !== "object" || !Object.keys(slab).length) bad.push("delivery.other.slab");
  else
    for (const [k, v] of Object.entries(slab)) {
      if (!okInt(Number(k), 1, 10_000) || !okInt(v, 0, 100_000)) bad.push(`delivery.other.slab.${k}`);
    }
  // Thok rate retail se zyada? — galti lagti hai
  const warn = [];
  for (const [id, pl] of Object.entries(n.plants)) {
    if (pl.w != null && pl.r != null && pl.w > pl.r) warn.push(id);
    for (const [vid, v] of Object.entries(pl.varieties)) if (v.w != null && v.r != null && v.w > v.r) warn.push(`${id}.${vid}`);
  }
  if (bad.length) return { error: "invalid", bad: [...new Set(bad)] };
  return { ok: true, data: numbersOf(n), warn };
}

export async function savePricing(data, admin) {
  const store = db();
  return store.runTransaction(async (tx) => {
    const snap = await tx.get(PRICING());
    const old = snap.exists ? snap.data() : null;
    const version = (Number(old?.version) || 0) + 1;
    if (old) tx.set(store.collection("pricingHistory").doc(String(version - 1)), { ...old, archivedAt: FieldValue.serverTimestamp(), archivedBy: admin.email });
    tx.set(PRICING(), {
      ...data,
      version,
      updatedAt: FieldValue.serverTimestamp(),
      updatedBy: admin.email,
    });
    return { version };
  });
}
