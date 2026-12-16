import { skuFor } from "@/components/checkout/checkoutData";

// "मेरी सूची" lines (paudha + kism) → order ke liye [{plantId: SKU id, qty}]
// Order banate waqt server isi se daam (DB ke rate) dobara ginta hai. Bina SKU wali line (amrud bina kism) chhoot jaati hai.
export function toServerItems(items) {
  const sum = new Map();
  for (const it of items) {
    const sku = skuFor(it.id, it.variety);
    if (sku) sum.set(sku.id, (sum.get(sku.id) ?? 0) + it.qty);
  }
  return [...sum].map(([plantId, qty]) => ({ plantId, qty }));
}
