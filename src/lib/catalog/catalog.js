// =========================================================
// SHOP CATALOG — ek hi jagah se saare paudhe, rate aur search (browser + server dono)
//
//   Paudhe ki jaankari  → components/plants/plantsData.js  (naam, photo, kismein, mahine…)
//   Rate                → Firestore config/pricing (DB = asli). applyPricing() unhe checkoutData mein bhar deta hai,
//                         isliye yahan ke bulkRate/retail getter hamesha abhi ke (DB wale) rate dete hain.
//   Dono judte hain checkoutData ke `site` se.
//
// Rate rule (checkout jaisa hi):
//   25 se kam paudhe → retail = ceil(r × 1.30 / 5) × 5     · 25 ya zyada → thok = r
// Rate nahi (gulmohar, nashpati) → sellable:false → card pe "रेट पूछें" (WhatsApp)
//
// =========================================================

import { PLANTS, CATEGORIES, normalize, getVariety, monthsText } from "@/components/plants/plantsModel";
import { PLANTS as RATES, CHECKOUT, POPULAR } from "@/components/checkout/checkoutData";
import { totals as checkoutTotals, emptyQty } from "@/components/checkout/checkoutModel";

export const bulkFrom = () => CHECKOUT.bulkFrom; // 25 (DB se)
export const retailOf = (r) => Math.ceil((r * (1 + CHECKOUT.smallPct / 100)) / 5) * 5;

const rateBySite = new Map(RATES.filter((p) => !p.test && p.site).map((p) => [p.site, p]));

export const PRODUCTS = Object.freeze(
  PLANTS.map((p) => {
    const rate = rateBySite.get(p.id);
    return Object.freeze({
      ...p,
      checkoutId: rate?.id ?? null,
      // getter — DB ka rate badle (applyPricing) to yahan bhi turant
      get bulkRate() {
        return rate?.r ?? null;
      },
      get retail() {
        return rate ? retailOf(rate.r) : null;
      },
      sellable: Boolean(rate),
      href: `/plants/${p.id}`,
    });
  }),
);

const BY_ID = new Map(PRODUCTS.map((p) => [p.id, p]));
export const getProduct = (id) => (typeof id === "string" ? BY_ID.get(id) ?? null : null);
export { getVariety, monthsText };

// Sabse zyada bikne wale — checkoutData.POPULAR ka kram (checkout id → site id)
const siteOfCheckout = new Map(RATES.filter((p) => p.site).map((p) => [p.id, p.site]));
export const BESTSELLERS = Object.freeze(
  POPULAR.map((cid) => getProduct(siteOfCheckout.get(cid))).filter((p) => p && p.sellable),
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
   items = "मेरी सूची" (orderStore) [{ id: siteId, variety, qty }] — checkout ke hi rule se */
export function cartSummary(items) {
  const qty = emptyQty();
  const idx = new Map(RATES.map((p, i) => [p.site, i]));
  let unpriced = 0;
  for (const it of items) {
    const i = idx.get(it.id);
    if (i == null || RATES[i].test) unpriced += it.qty;
    else qty[i] += it.qty;
  }
  const t = checkoutTotals(qty);
  // thok rate pe kitna lagta (bachat dikhane ke liye)
  const bulkSum = RATES.reduce((s, p, i) => s + qty[i] * p.r, 0);
  const count = t.count;
  return {
    count, // rate wale paudhe
    lines: items.length,
    unpriced,
    total: t.sum,
    bulk: t.bulk,
    toBulk: t.bulk ? 0 : Math.max(0, CHECKOUT.bulkFrom - count),
    // 25 pure hone pe kitna bachega (abhi ke paudhon pe)
    bulkSaving: t.bulk ? 0 : t.sum - bulkSum,
  };
}

// Ek paudhe ka rate, cart ki kul ginti ke hisaab se
export const unitFor = (product, cartCount) =>
  !product?.sellable ? null : cartCount >= CHECKOUT.bulkFrom ? product.bulkRate : product.retail;

export const money = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");
