import "server-only";
import { PLANTS } from "@/components/checkout/checkoutData";
import { totals, unitRate } from "@/components/checkout/checkoutModel";
import { cleanItems } from "@/lib/shared/cartItems";
import { deliveryFor } from "@/lib/shared/delivery";

// =========================================================
// Asli hisaab SERVER pe. Browser ka bheja total kabhi nahi maante — sirf milate hain.
// Rate rule wahi jo checkout mein: 25 se kam = retail, 25+ = thok (checkoutModel.unitRate).
// =========================================================

export function priceOrder(rawItems, pin) {
  const items = cleanItems(rawItems);
  const qty = PLANTS.map(() => 0);
  for (const it of items) {
    const i = PLANTS.findIndex((p) => p.id === it.plantId);
    if (i >= 0) qty[i] = it.qty;
  }
  const t = totals(qty);
  const lines = [];
  PLANTS.forEach((p, i) => {
    if (!qty[i]) return;
    const rate = unitRate(p, t.bulkCount);
    lines.push({ id: p.id, name: p.hi, nameEn: p.en, qty: qty[i], rate, amount: qty[i] * rate });
  });
  const delivery = deliveryFor(pin, t.count);
  return {
    lines,
    count: t.count,
    bulk: t.bulk,
    plantsTotal: t.sum,
    delivery,
    total: t.sum + delivery.amount,
  };
}
