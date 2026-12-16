import { PLANTS } from "@/components/checkout/checkoutData";

// =========================================================
// Cart ke items ka ek hi roop — browser aur server dono yahi maante hain:
//   [{ plantId: "guava", qty: 10 }]
// Bahar se jo bhi aaye (localStorage, request body), pehle yahan se guzarta hai.
// Galat paudha / ajeeb ginti chupchaap hat jaati hai.
// =========================================================

export const MAX_LINES = 40;
export const MAX_QTY = 9999;

const SELLABLE = new Map(PLANTS.filter((p) => !p.test).map((p) => [p.id, p]));
const BY_SITE_ID = new Map(PLANTS.filter((p) => p.site && !p.test).map((p) => [p.site, p.id]));

export const isSellable = (plantId) => SELLABLE.has(plantId);

// Plants page ("मेरी सूची") ke id → checkout ka plantId (jaise "guava" → "guava")
export const plantIdFromSite = (siteId) => BY_SITE_ID.get(siteId) ?? (SELLABLE.has(siteId) ? siteId : null);

const qtyOf = (n) => Math.min(MAX_QTY, Math.max(0, Math.floor(Number(n) || 0)));

export function cleanItems(raw) {
  const out = new Map();
  for (const x of Array.isArray(raw) ? raw : []) {
    const id = typeof x?.plantId === "string" ? x.plantId : null;
    if (!id || !SELLABLE.has(id)) continue;
    const qty = qtyOf(x.qty);
    if (!qty) continue;
    out.set(id, qty); // ek paudha do baar aaya → aakhri wala
    if (out.size >= MAX_LINES) break;
  }
  return [...out].map(([plantId, qty]) => ({ plantId, qty }));
}

// Login se pehle ka cart + server ka cart → har paudhe ki badi ginti (kuch khoye nahi, double bhi na ho)
export function mergeItems(a, b) {
  const m = new Map(cleanItems(a).map((x) => [x.plantId, x.qty]));
  for (const x of cleanItems(b)) m.set(x.plantId, Math.max(m.get(x.plantId) ?? 0, x.qty));
  return cleanItems([...m].map(([plantId, qty]) => ({ plantId, qty })));
}

export const countItems = (items) => cleanItems(items).reduce((s, x) => s + x.qty, 0);
