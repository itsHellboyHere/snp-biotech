import { PLANTS as RATES } from "@/components/checkout/checkoutData";

// "मेरी सूची" lines (site id + kism) → order ke liye [{plantId, qty}] (checkout id, kism milake ginti)
// Order banate waqt server isi se daam dobara ginta hai.
const toCheckout = new Map(RATES.filter((p) => p.site && !p.test).map((p) => [p.site, p.id]));

export function toServerItems(items) {
  const sum = new Map();
  for (const it of items) {
    const id = toCheckout.get(it.id);
    if (id) sum.set(id, (sum.get(id) ?? 0) + it.qty);
  }
  return [...sum].map(([plantId, qty]) => ({ plantId, qty }));
}
