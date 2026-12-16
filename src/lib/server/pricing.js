import "server-only";
import { PLANTS } from "@/components/checkout/checkoutData";
import { cleanItems } from "@/lib/shared/cartItems";
import { unitRateWith } from "@/lib/shared/pricing";
import { deliveryFor } from "@/lib/shared/delivery";

// =========================================================
// Asli hisaab SERVER pe, DB ke rate se (pricing = loadPricing()). Browser ka total kabhi nahi maante — sirf milate hain.
// 25 (bulkFrom) se kam = retail, 25+ = thok.
// =========================================================

const SELL = PLANTS.filter((p) => !p.test && !p.fixed);

export function priceOrder(rawItems, pin, pricing) {
  const qty = new Map(cleanItems(rawItems).map((x) => [x.plantId, x.qty]));
  const count = SELL.reduce((s, p) => s + (qty.get(p.id) ?? 0), 0);
  const bulk = count >= pricing.bulkFrom;
  const lines = [];
  let sum = 0;
  for (const p of SELL) {
    const q = qty.get(p.id);
    if (!q) continue;
    const rate = unitRateWith(pricing.rates[p.id], bulk, pricing);
    lines.push({ id: p.id, name: p.hi, nameEn: p.en, qty: q, rate, amount: q * rate });
    sum += q * rate;
  }
  const delivery = deliveryFor(pin, count);
  return {
    lines,
    count,
    bulk,
    plantsTotal: sum,
    delivery,
    total: sum + delivery.amount,
    pricingVersion: pricing.version,
  };
}
