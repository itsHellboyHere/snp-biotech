import "server-only";
import { PLANTS } from "@/components/checkout/checkoutData";
import { totals, unitRate, emptyQty } from "@/components/checkout/checkoutModel";
import { cleanItems } from "@/lib/shared/cartItems";

// =========================================================
// Asli hisaab SERVER pe, DB ke rate se (pricing = loadPricing()). Browser ka total kabhi nahi maante — sirf milate hain.
// Wahi functions jo checkout mein (checkoutModel.totals) — bas pricing DB wala, saaf-saaf bheja hua.
//   items = [{ plantId: SKU id, qty }]  (crate wale SKU mein qty = crate)
// =========================================================

export function priceOrder(rawItems, _pin, pricing) {
  const want = new Map(cleanItems(rawItems).map((x) => [x.plantId, x.qty]));
  const qty = emptyQty();
  PLANTS.forEach((p, i) => {
    if (!p.test) qty[i] = want.get(p.id) ?? 0;
  });
  const t = totals(qty, pricing);
  const lines = [];
  PLANTS.forEach((p, i) => {
    const q = qty[i];
    if (!q) return;
    const rate = unitRate(p, t.bulkCount, pricing);
    if (!rate) return; // rate hi nahi (DB mein band) — line nahi
    lines.push({
      id: p.id,
      plant: p.plant,
      variety: p.variety,
      name: p.hi,
      nameEn: p.en,
      qty: q,
      unit: p.unit ?? "plant",
      rate,
      amount: q * rate,
    });
  });
  const plantsTotal = lines.reduce((s, l) => s + l.amount, 0);
  return {
    lines,
    count: t.count,
    bulk: t.bulk,
    plantsTotal,
    delivery: t.delivery,
    total: plantsTotal + t.delivery.amount,
    pricingVersion: pricing.version,
  };
}
