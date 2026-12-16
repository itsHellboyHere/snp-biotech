// =========================================================
// SHOP CATALOG — ek hi jagah se saare paudhe, rate aur search (browser + server dono)
//
//   Paudhe ki jaankari  → components/plants/plantsData.js  (naam, photo, kismein, size…)
//   Rate                → Firestore config/pricing (beej: checkout/rateList.js) → lib/shared/pricing.js
//                         Har (paudha, kism) ka thok (w) + retail (r). Getter = hamesha abhi ka (DB) rate.
//
// Card pe: kism se rate badalta hai (amrud) → "₹199 से" · crate (eucalyptus) → "₹820 / क्रेट"
//          special (poplar) → "स्पेशल ऑर्डर" · band (kela, papita) / rate nahi → WhatsApp
// =========================================================

import { PLANTS, CATEGORIES, normalize, getVariety, monthsText } from "@/components/plants/plantsModel";
import { PLANTS as SKUS, CHECKOUT, POPULAR, RATE_LIST_PLANTS, skuFor } from "@/components/checkout/checkoutData";
import { totals as checkoutTotals, emptyQty } from "@/components/checkout/checkoutModel";
import { rateFor, fromRate } from "@/lib/shared/pricing";

export const bulkFrom = () => CHECKOUT.bulkFrom; // 25 (DB se)

export const PRODUCTS = Object.freeze(
  PLANTS.map((p) => {
    const rl = RATE_LIST_PLANTS[p.id] ?? null;
    const varietyPriced = Boolean(rl?.varietyOnly || Object.keys(rl?.varieties ?? {}).length);
    return Object.freeze({
      ...p,
      off: rl?.off === true, // online nahi bikta (kela, papita)
      special: rl?.special === true, // sirf Special Order (poplar)
      varietyOnly: rl?.varietyOnly === true, // kism chune bina cart mein nahi (amrud)
      priceFrom: varietyPriced, // kism se rate badalta hai → "₹… से"
      unit: rl?.unit ?? null, // "crate"
      per: rl?.per ?? 1,
      // getter — DB ka rate badle (applyPricing) to yahan bhi turant. Kism wale paudhe pe sabse sasta.
      get bulkRate() {
        return fromRate(p.id)?.w ?? null;
      },
      get retail() {
        return fromRate(p.id)?.r ?? null;
      },
      get sellable() {
        return fromRate(p.id) != null;
      },
      href: `/plants/${p.id}`,
    });
  }),
);

// Ek kism ka rate { w, r } | null
export const priceOf = (product, variety = null) => (product ? rateFor(product.id, variety) : null);

const BY_ID = new Map(PRODUCTS.map((p) => [p.id, p]));
export const getProduct = (id) => (typeof id === "string" ? BY_ID.get(id) ?? null : null);
export { getVariety, monthsText };

// Sabse zyada bikne wale — checkoutData.POPULAR ka kram (SKU → paudha, ek paudha ek baar)
const siteOfSku = new Map(SKUS.map((x) => [x.id, x.site]));
export const BESTSELLERS = Object.freeze(
  [...new Set(POPULAR.map((cid) => siteOfSku.get(cid)).filter(Boolean))]
    .map((id) => getProduct(id))
    .filter((p) => p && p.sellable),
);

export const CATEGORY_LIST = CATEGORIES; // [{ id, label{hi,en}, count }]
export const productsIn = (cat) => (cat && cat !== "all" ? PRODUCTS.filter((p) => p.category === cat) : PRODUCTS);

// Home / nav ke gol photo wale shortcut — category ya seedha paudha
export const SHORTCUTS = Object.freeze(
  [
    { key: "mango", href: "/plants/mango", label: { hi: "आम", en: "Mango" }, img: "/plants/mango-dasheri.webp" },
    { key: "guava", href: "/plants/guava", label: { hi: "अमरूद", en: "Guava" }, img: "/plants/guava-lalit.webp" },
    { key: "citrus", href: "/plants?cat=citrus", label: { hi: "नींबू वर्गीय", en: "Citrus" }, img: "/plants/kinnow.webp" },
    { key: "litchi", href: "/plants/litchi", label: { hi: "लीची", en: "Litchi" }, img: "/plants/litchi.webp" },
    { key: "fruit", href: "/plants?cat=fruit", label: { hi: "सब फलदार", en: "All fruit" }, img: "/plants/checkout/pomegranate.webp" },
    { key: "timber", href: "/plants?cat=timber", label: { hi: "इमारती लकड़ी", en: "Timber" }, img: "/plants/teak.webp" },
    { key: "shade", href: "/plants?cat=shade", label: { hi: "छायादार", en: "Shade" }, img: "/plants/neem.webp" },
    { key: "flower", href: "/plants?cat=flower", label: { hi: "फूल वाले", en: "Flowering" }, img: "/plants/gulmohar.webp" },
  ].filter((s) => !s.href.startsWith("/plants/") || getProduct(s.href.split("/").pop())),
);

/* ---------- Search ----------
   "aam", "आम", "dasheri", "kela", "sheesham" — naam, Hinglish aka aur kismein sab mein.
   Naam se shuru hone wale upar, phir naam mein kahin bhi, phir baaki. */
export function searchProducts(query, { limit = 50 } = {}) {
  const words = normalize(query).split(" ").filter(Boolean);
  if (!words.length) return [];
  const scored = [];
  for (const p of PRODUCTS) {
    if (!words.every((w) => p.haystack.includes(w))) continue;
    const names = [p.name.hi, p.name.en, ...p.aka].map(normalize);
    const q = words.join(" ");
    const score = names.some((n) => n.startsWith(q)) ? 0 : names.some((n) => n.includes(q)) ? 1 : 2;
    scored.push([score + (p.sellable ? 0 : 0.5), p.order, p]);
  }
  return scored.sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, limit).map((x) => x[2]);
}

// Kis kism se match hua? ("dasheri" → mango ki dasheri) — search result mein dikhane ke liye
export function matchedVariety(product, query) {
  const q = normalize(query);
  if (!q) return null;
  return product.varieties.find((v) => normalize(v.name.hi).includes(q) || normalize(v.name.en).includes(q)) ?? null;
}

/* ---------- Cart ka hisaab ----------
   items = "मेरी सूची" (orderStore) [{ id: siteId, variety, qty }] — checkout ke hi rule se (SKU + DB rate) */
export function cartSummary(items) {
  const qty = emptyQty();
  const idx = new Map(SKUS.map((x, i) => [x.id, i]));
  let unpriced = 0;
  for (const it of items) {
    const sku = skuFor(it.id, it.variety);
    const i = sku ? idx.get(sku.id) : null;
    if (i == null) unpriced += it.qty;
    else qty[i] += it.qty;
  }
  const t = checkoutTotals(qty);
  // sab thok rate pe kitna lagta (bachat dikhane ke liye)
  const bulkSum = SKUS.reduce((s, x, i) => s + qty[i] * (x.r ?? 0), 0);
  return {
    count: t.count, // rate wale paudhe (crate × 40 bhi)
    units: t.units,
    bulkCount: t.bulkCount, // 25 ki ginti mein aane wale
    lines: items.length,
    unpriced,
    total: t.sum, // sirf paudhe
    delivery: t.delivery,
    grand: t.grand, // paudhe + delivery
    bulk: t.bulk,
    toBulk: t.bulk ? 0 : Math.max(0, CHECKOUT.bulkFrom - t.bulkCount),
    // 25 pure hone pe kitna bachega (abhi ke paudhon pe)
    bulkSaving: t.bulk ? 0 : t.sum - bulkSum,
  };
}

// Ek paudhe (kism) ka rate, cart ki thok-ginti ke hisaab se · null = rate nahi
export function unitFor(product, variety, bulkCount) {
  const rt = priceOf(product, variety);
  return rt ? (bulkCount >= CHECKOUT.bulkFrom ? rt.w : rt.r) : null;
}

export const money = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");
