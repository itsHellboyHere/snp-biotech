import { getProduct, getVariety } from "@/lib/catalog/catalog";

// =========================================================
// Mere ordero ka hisaab — browser mein (server se aaye orders pe)
// DB status: new|received → paid → packed → courierpaid → shipped (→ delivered) · cancelled
// Customer ko 4 kadam: ऑर्डर मिला · पेमेंट पक्का · पैक हुआ · भेज दिया
// =========================================================

export const STEPS = ["received", "paid", "packed", "shipped"];

export const stageOf = (o) => (!o?.status || o.status === "new" ? "received" : o.status);

// Kitne kadam poore (0-3). courierpaid = pack ho chuka, bhejne ki taiyari. delivered = sab poore.
export function stepIndex(stage) {
  switch (stage) {
    case "paid":
      return 1;
    case "packed":
    case "courierpaid":
      return 2;
    case "shipped":
    case "delivered":
      return 3;
    default:
      return 0;
  }
}

export const isCancelled = (o) => stageOf(o) === "cancelled";
export const isActive = (o) => !["shipped", "delivered", "cancelled"].includes(stageOf(o));
export const isDone = (o) => ["shipped", "delivered"].includes(stageOf(o));

export const FILTERS = ["all", "active", "done", "cancelled"];
export function filterOrders(orders, f) {
  if (f === "active") return orders.filter(isActive);
  if (f === "done") return orders.filter(isDone);
  if (f === "cancelled") return orders.filter(isCancelled);
  return orders;
}

// Upar wale card ke 3 number — rad order nahi gine jaate
export function statsOf(orders) {
  const live = orders.filter((o) => !isCancelled(o));
  return {
    orders: live.length,
    plants: live.reduce((s, o) => s + (Number(o.count) || 0), 0),
    spent: live.reduce((s, o) => s + (Number(o.total) || 0), 0),
  };
}

// Line ki photo — kism ki photo, warna paudhe ki
export function lineImage(line) {
  const p = getProduct(line?.plant ?? line?.id);
  if (!p) return null;
  return getVariety(p, line?.variety)?.img || p.shot || null;
}

export const lineName = (line, lang) => (lang === "en" ? line.nameEn || line.name : line.name);

// Kadam kab poora hua — history se (admin ne jab status badla). Na mile to null.
export function stepAt(order, step) {
  const want = step === "received" ? ["new", "received"] : step === "packed" ? ["packed", "courierpaid"] : [step];
  if (step === "received" && order?.createdAt) return order.createdAt;
  const h = (order?.history ?? []).find((x) => want.includes(x.status));
  return h?.at ?? null;
}

// Khoj — order number ya paudhe ka naam (hindi/english)
export function searchOrders(orders, q) {
  const t = q.trim().toLowerCase();
  if (!t) return orders;
  return orders.filter(
    (o) =>
      o.id.toLowerCase().includes(t) ||
      (o.items ?? []).some((l) => `${l.name} ${l.nameEn ?? ""}`.toLowerCase().includes(t)),
  );
}

// Mahine ke hisaab se: [{ key, label, orders }] — naye pehle
export function byMonth(orders, lang) {
  const groups = [];
  for (const o of orders) {
    const d = new Date(o.createdAt || 0);
    const key = d.toLocaleDateString("en-CA", { year: "numeric", month: "2-digit", timeZone: "Asia/Kolkata" });
    let g = groups.find((x) => x.key === key);
    if (!g) {
      g = { key, label: monthYear(o.createdAt, lang), orders: [] };
      groups.push(g);
    }
    g.orders.push(o);
  }
  return groups;
}

export function shortDate(ms, lang) {
  if (!ms) return "";
  return new Date(ms).toLocaleDateString(LOC[lang], { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
}

// "Phir se mangaayein" — online bikne wale paudhe hi cart mein. [{id, variety, qty}]
export function reorderLines(order) {
  return (order?.items ?? [])
    .map((l) => ({ p: getProduct(l.plant ?? l.id), l }))
    .filter(({ p }) => p && !p.off && !p.special)
    .map(({ p, l }) => ({ id: p.id, variety: l.variety ?? null, qty: Math.max(1, Number(l.qty) || 1) }));
}

const LOC = { hi: "hi-IN", en: "en-IN" };
export function dateTime(ms, lang) {
  if (!ms) return "";
  const d = new Date(ms);
  const day = d.toLocaleDateString(LOC[lang], { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
  const time = d.toLocaleTimeString(LOC[lang], { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });
  return `${day} · ${time}`;
}
export function monthYear(ms, lang) {
  if (!ms) return "";
  return new Date(ms).toLocaleDateString(LOC[lang], { month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
}

// Pata ek line mein
export function addressLine(a, stateLabel) {
  if (!a) return "";
  return [a.line, a.city, a.dist !== a.city ? a.dist : null, stateLabel ?? a.state, a.pin].filter(Boolean).join(", ");
}

// Profile ke pate ↔ checkout ka form (AddressForm wale naam)
export const toForm = (x) => ({
  name: x?.name ?? "",
  phone: x?.phone ?? "",
  addr: x?.address?.line ?? "",
  city: x?.address?.city ?? "",
  dist: x?.address?.dist ?? "",
  state: x?.address?.state ?? "",
  pin: x?.address?.pin ?? "",
  note: "",
});
export const fromForm = (f) => ({
  name: f.name.trim(),
  phone: f.phone,
  address: { line: f.addr.trim(), city: f.city.trim(), dist: f.dist.trim(), state: f.state, pin: f.pin },
});
