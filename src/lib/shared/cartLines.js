import { getPlant, getVariety, MAX_QTY } from "@/components/plants/plantsModel";
import { PLANTS as RATES } from "@/components/checkout/checkoutData";

// =========================================================
// Cart ki ek line — browser ("मेरी सूची") aur server (carts/{uid}) dono yahi roop maante hain:
//   [{ id: "mango", variety: "dasheri" | null, qty: 6 }]
// Bahar se jo bhi aaye (localStorage, request body, purana DB doc) pehle yahan se guzarta hai.
// Galat paudha / galat kism / ajeeb ginti chupchaap hat jaati hai.
// =========================================================

export const MAX_LINES = 60;

const clampQty = (n) => Math.min(MAX_QTY, Math.max(0, Math.floor(Number(n) || 0)));
export const lineKey = (id, variety) => `${id}|${variety ?? ""}`;

export function cleanLines(raw) {
  const out = [];
  const seen = new Set();
  for (const x of Array.isArray(raw) ? raw : []) {
    const p = getPlant(typeof x?.id === "string" ? x.id : null);
    if (!p) continue;
    const variety = typeof x.variety === "string" && getVariety(p, x.variety) ? x.variety : null;
    const qty = clampQty(x.qty);
    const k = lineKey(p.id, variety);
    if (!qty || seen.has(k)) continue;
    seen.add(k);
    out.push({ id: p.id, variety, qty });
    if (out.length >= MAX_LINES) break;
  }
  return out;
}

// Do cart → ek: har line ki badi ginti (kuch khoye nahi, double bhi na ho). Pehle wale ka kram bana rahe.
export function mergeLines(a, b) {
  const m = new Map(cleanLines(a).map((l) => [lineKey(l.id, l.variety), l]));
  for (const l of cleanLines(b)) {
    const k = lineKey(l.id, l.variety);
    const had = m.get(k);
    m.set(k, had ? { ...had, qty: Math.max(had.qty, l.qty) } : l);
  }
  return cleanLines([...m.values()]);
}

// Barabar hain? (kram se fark nahi padta)
export const linesSignature = (lines) =>
  cleanLines(lines)
    .map((l) => `${lineKey(l.id, l.variety)}=${l.qty}`)
    .sort()
    .join(",");

// Purana server roop [{plantId, qty}] → lines (pehle wale DB docs tootein nahi)
const SITE_OF = new Map(RATES.filter((p) => p.site && !p.test).map((p) => [p.id, p.site]));
export const linesFromLegacy = (items) =>
  cleanLines(
    (Array.isArray(items) ? items : []).map((x) => ({
      id: SITE_OF.get(x?.plantId) ?? x?.plantId,
      variety: null,
      qty: x?.qty,
    })),
  );
