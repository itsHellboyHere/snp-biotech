"use client";

import { PLANTS as RATES } from "@/components/checkout/checkoutData";
import { setQty } from "@/components/plants/orderStore";

// "मेरी सूची" (site id + kism) ↔ server cart (checkout plantId). Kism server pe nahi jaati — sirf ginti.
const toCheckout = new Map(RATES.filter((p) => p.site && !p.test).map((p) => [p.site, p.id]));
const toSite = new Map(RATES.filter((p) => p.site && !p.test).map((p) => [p.id, p.site]));

export function toServerItems(items) {
  const sum = new Map();
  for (const it of items) {
    const id = toCheckout.get(it.id);
    if (id) sum.set(id, (sum.get(id) ?? 0) + it.qty);
  }
  return [...sum].map(([plantId, qty]) => ({ plantId, qty }));
}

// Login ke baad: server cart ke jo paudhe is phone ki list mein nahi, unhe jod do (kuch na khoye)
export function mergeServerItems(serverItems, localItems) {
  const have = new Set(localItems.map((it) => it.id));
  for (const s of serverItems ?? []) {
    const site = toSite.get(s.plantId);
    if (site && !have.has(site)) setQty(site, null, s.qty);
  }
}
