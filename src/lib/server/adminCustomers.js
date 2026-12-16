import "server-only";
import { db } from "./firebaseAdmin";

// =========================================================
// Admin "नया ऑर्डर" — purana grahak khojo (naam / phone / email)
//   1) Login wale grahak (users/{uid}) — unke save pate; order unke account mein jud sakta hai
//   2) Bina login wale (orders, uid null) — phone se ikatthe; sirf pata bharne ke liye
//   Ek hi phone dono mein → ek hi line (login wala)
// Firestore mein text-search nahi — chhoti nursery: users (1000) + haal ke orders (500) memory mein milao
// =========================================================

const ms = (t) => (t?.toMillis ? t.toMillis() : null);
const digits = (s) => String(s ?? "").replace(/\D/g, "");
const phone10 = (s) => digits(s).slice(-10);
const low = (s) => String(s ?? "").toLowerCase();
const addrKey = (a) => `${a?.pin ?? ""}|${low(a?.line).replace(/\s+/g, " ").trim()}`;

function pushAddr(list, name, phone, address) {
  if (!address?.line || !address?.pin) return;
  if (list.some((x) => addrKey(x.address) === addrKey(address))) return;
  if (list.length < 5) list.push({ name: name ?? "", phone: phone ?? "", address });
}

const tooShort = (q) => {
  const words = low(q).split(/\s+/).filter(Boolean);
  return !words.length || (q.trim().length < 2 && digits(q).length < 2);
};

export async function searchCustomers(q, limit = 8) {
  if (tooShort(q)) return [];
  const store = db();
  const [usersSnap, ordersSnap] = await Promise.all([
    store.collection("users").limit(1000).get(),
    store.collection("orders").orderBy("createdAt", "desc").limit(500).get(),
  ]);
  return matchCustomers(
    usersSnap.docs.map((d) => ({ id: d.id, ...d.data() })),
    ordersSnap.docs.map((d) => d.data()),
    q,
    limit,
  );
}

// Saaf hisaab (DB ke bina) — users [{id, name, email, phone, photo, addresses}] + orders (naye pehle)
// Demo data bhi isi se khojta hai
export function matchCustomers(users, orderList, q, limit = 8) {
  if (tooShort(q)) return [];
  const words = low(q).split(/\s+/).filter(Boolean);
  const qDigits = digits(q);
  const byKey = new Map(); // uid:… ya phone:…
  const phoneToUid = new Map();

  for (const u of users) {
    const d = { id: u.id };
    const addresses = [];
    for (const a of Array.isArray(u.addresses) ? u.addresses : []) pushAddr(addresses, a.name, a.phone, a.address);
    const ph = phone10(u.phone || addresses[0]?.phone);
    const c = { key: `uid:${d.id}`, uid: d.id, name: u.name || addresses[0]?.name || "", email: u.email || "", phone: ph, photo: u.photo || "", addresses, orders: 0, last: null };
    byKey.set(c.key, c);
    if (ph) phoneToUid.set(ph, c.key);
  }

  for (const o of orderList) {
    const ph = phone10(o.phone);
    const key = o.uid && byKey.has(`uid:${o.uid}`) ? `uid:${o.uid}` : phoneToUid.get(ph) ?? (ph ? `phone:${ph}` : null);
    if (!key) continue;
    let c = byKey.get(key);
    if (!c) {
      c = { key, uid: null, name: o.name || "", email: "", phone: ph, photo: "", addresses: [], orders: 0, last: null };
      byKey.set(key, c);
    }
    c.orders += 1;
    const at = ms(o.createdAt);
    if (at && (!c.last || at > c.last)) c.last = at;
    if (!c.phone) c.phone = ph;
    if (!c.name) c.name = o.name || "";
    pushAddr(c.addresses, o.name, ph, o.address);
  }

  const hits = [];
  for (const c of byKey.values()) {
    const hay = `${low(c.name)} ${low(c.email)} ${c.phone} ${c.addresses.map((a) => `${low(a.address.city)} ${a.address.pin}`).join(" ")}`;
    const ok = words.every((w) => hay.includes(w) || (digits(w).length >= 3 && c.phone.includes(digits(w))));
    if (!ok) continue;
    // Pehle: phone shuru se mile · login wale · haal mein order
    const score = (qDigits.length >= 3 && c.phone.startsWith(qDigits) ? 4 : 0) + (c.uid ? 2 : 0) + (c.orders ? 1 : 0);
    hits.push({ ...c, score });
  }
  hits.sort((a, b) => b.score - a.score || (b.last ?? 0) - (a.last ?? 0));
  return hits.slice(0, limit).map(({ score: _s, key, ...c }) => ({ id: key, ...c }));
}
