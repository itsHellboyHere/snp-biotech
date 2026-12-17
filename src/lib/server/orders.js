import "server-only";
import { createHash, randomBytes, randomInt } from "node:crypto";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { STATES } from "@/components/checkout/checkoutData";
import { cleanPhone, digits } from "@/components/checkout/checkoutModel";
import { db } from "./firebaseAdmin";
import { priceOrder } from "./pricing";
import { loadPricing } from "./pricingDb";

// =========================================================
// Orders — banana, padhna, guest order ko account se jodna
//
// Firestore: orders/{SNP-DDMM-XXXXXX}
//   uid|null, phone, name, address{line, city, dist, state, pin}, note, lang,
//   items[{id, name, nameEn, qty, rate, amount}], count, bulk, plantsTotal, delivery{amount, zone, pending}, total,
//   clientTotal, priceMismatch, status, history[{status, at, by}], payment, courier, claimHash, createdAt, updatedAt
//   payment{utr, proof:"sheet"|null, at}, sheet{ok, at, error}, pricingVersion
// orderKeys/{key} → { orderId } — double-tap / dheema net retry pe ek hi order
//
// Order number browser banata hai (UPI note + WhatsApp mein pehle hi dikh chuka hota hai) → wahi id.
// Wahi id dobara aaye: phone same → wahi order (payment jaankari jud jaati hai) · phone alag → "id_taken"
// =========================================================

export const ORDER_ID_RE = /^SNP-\d{4}-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/;
const UTR_RE = /^\d{12}$/;

const ID_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // O/0, I/1 nahi
const KEY_RE = /^[A-Za-z0-9_-]{16,64}$/;
const MAX_ADDRESSES = 5;

const sha = (s) => createHash("sha256").update(String(s)).digest("base64url");
const str = (v, max) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);

// SNP-DDMM-XXXXXX, India ki tareekh se (server UTC pe chalta hai)
function newOrderId() {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", day: "2-digit", month: "2-digit" })
      .formatToParts(new Date())
      .map((p) => [p.type, p.value]),
  );
  let r = "";
  for (let i = 0; i < 6; i++) r += ID_ALPHABET[randomInt(ID_ALPHABET.length)];
  return `SNP-${parts.day}${parts.month}-${r}`;
}

// Pata + naam + phone ki jaanch. { ok, data } ya { ok:false, errors }
export function validateCustomer(body) {
  const a = body?.address ?? {};
  const data = {
    name: str(body?.name, 60),
    phone: cleanPhone(body?.phone),
    address: {
      line: str(a.line, 200),
      city: str(a.city, 60),
      dist: str(a.dist, 60),
      state: str(a.state, 40),
      pin: digits(a.pin).slice(0, 6),
    },
    note: str(body?.note, 300),
  };
  const e = {};
  if (data.name.length < 2) e.name = true;
  if (!/^[6-9]\d{9}$/.test(data.phone)) e.phone = true;
  if (data.address.line.length < 5) e.line = true;
  if (data.address.city.length < 2) e.city = true;
  if (data.address.dist.length < 2) e.dist = true;
  if (!STATES.some((s) => s.hi === data.address.state)) e.state = true;
  if (!/^[1-9]\d{5}$/.test(data.address.pin)) e.pin = true;
  return Object.keys(e).length ? { ok: false, errors: e } : { ok: true, data };
}

const sameAddress = (x, y) =>
  x.phone === y.phone && x.address?.pin === y.address?.pin && x.address?.line === y.address?.line;

// byAdmin: admin ne grahak ke liye banaya — grahak ka cart mat chhedo, history mein "admin"
// status: "new" (purana UPI / admin) · "pending_payment" (Razorpay — paisa aane tak cart nahi chhedte)
export async function createOrder({ uid, customer, items, clientTotal, key, lang, id: wantId, utr, hasShot, byAdmin = false, status = "new" }) {
  const pricing = await loadPricing({ maxAgeMs: 10_000 }); // DB ke rate — nahi mile to order NAHI (guard 503)
  const price = priceOrder(items, customer.address.pin, pricing);
  if (!price.count) return { error: "empty" };
  const payment =
    (utr && UTR_RE.test(utr)) || hasShot
      ? { utr: UTR_RE.test(utr ?? "") ? utr : null, proof: hasShot ? "sheet" : null, at: Timestamp.now() }
      : null;

  const ct = Number(clientTotal);
  const priceMismatch = Number.isFinite(ct) && ct !== price.total;
  const claimToken = uid ? null : randomBytes(24).toString("base64url");
  const store = db();
  const keyRef = KEY_RE.test(key ?? "") ? store.collection("orderKeys").doc(key) : null;

  const fixedId = ORDER_ID_RE.test(wantId ?? "") ? wantId : null;
  for (let attempt = 0; attempt < (fixedId ? 1 : 3); attempt++) {
    const id = fixedId ?? newOrderId();
    const orderRef = store.collection("orders").doc(id);
    let existingId = null;
    let collision = false;

    await store.runTransaction(async (tx) => {
      // Pehle saare reads…
      const keySnap = keyRef ? await tx.get(keyRef) : null;
      if (keySnap?.exists) {
        existingId = keySnap.data().orderId;
        return;
      }
      const orderSnap = await tx.get(orderRef);
      if (orderSnap.exists) {
        const old = orderSnap.data();
        if (fixedId && old.phone === customer.phone) {
          // Wahi order dobara (net gaya tha / screenshot baad mein) — sirf payment ki jaankari jodo
          existingId = id;
          if (payment) tx.update(orderRef, { payment: { ...(old.payment ?? {}), ...payment }, updatedAt: FieldValue.serverTimestamp() });
          return;
        }
        collision = true;
        return;
      }
      const userRef = uid ? store.collection("users").doc(uid) : null;
      const userSnap = userRef ? await tx.get(userRef) : null;

      // …phir saare writes
      const now = Timestamp.now();
      tx.create(orderRef, {
        id,
        uid: uid ?? null,
        name: customer.name,
        phone: customer.phone,
        address: customer.address,
        note: customer.note,
        lang: lang === "en" ? "en" : "hi",
        items: price.lines,
        count: price.count,
        bulk: price.bulk,
        plantsTotal: price.plantsTotal,
        delivery: price.delivery,
        total: price.total,
        clientTotal: Number.isFinite(ct) ? ct : null,
        priceMismatch,
        status,
        history: [{ status, at: now, by: byAdmin ? "admin" : uid ? "customer" : "guest" }],
        payment,
        courier: null,
        sheet: null,
        pricingVersion: price.pricingVersion,
        claimHash: claimToken ? sha(claimToken) : null,
        source: "web",
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
      if (keyRef) tx.create(keyRef, { orderId: id, expiresAt: Timestamp.fromMillis(Date.now() + 7 * 86_400_000) });
      if (uid) {
        if (!byAdmin && status === "new") tx.delete(store.collection("carts").doc(uid)); // order ban gaya (online pay → markPaid ke baad) → server cart khaali (admin ka order grahak ka cart nahi chhedta)
        const saved = { name: customer.name, phone: customer.phone, address: customer.address };
        const old = (userSnap?.data()?.addresses ?? []).filter((x) => !sameAddress(x, saved));
        tx.set(
          userRef,
          { addresses: [saved, ...old].slice(0, MAX_ADDRESSES), phone: customer.phone, updatedAt: FieldValue.serverTimestamp() },
          { merge: true },
        );
      }
    });

    if (existingId) {
      // Wahi order dobara aaya (retry). Guest ko naya claim token, kyunki purana hum nahi rakhte.
      const snap = await store.collection("orders").doc(existingId).get();
      const o = snap.data();
      let token = null;
      if (o && !o.uid && !uid) {
        token = randomBytes(24).toString("base64url");
        await snap.ref.update({ claimHash: sha(token), updatedAt: FieldValue.serverTimestamp() });
      }
      return { order: o, claimToken: token, duplicate: true };
    }
    if (collision && fixedId) return { error: "id_taken" };
    if (!collision) {
      const snap = await orderRef.get();
      return { order: snap.data(), claimToken, duplicate: false };
    }
  }
  throw new Error("order id 3 baar takraya — bahut ajeeb");
}

// Browser ko kya dikhana hai. full=true sirf order ke maalik (login) ko — pura pata bhi.
export function publicOrder(o, { full = false } = {}) {
  if (!o) return null;
  const ms = (t) => (t?.toMillis ? t.toMillis() : null);
  return {
    id: o.id,
    name: o.name,
    items: o.items,
    count: o.count,
    bulk: o.bulk,
    plantsTotal: o.plantsTotal,
    delivery: o.delivery,
    total: o.total,
    status: o.status,
    history: (o.history ?? []).map((h) => ({ status: h.status, at: ms(h.at) })),
    paymentReceived: Boolean(o.payment?.verifiedAt),
    payMethod: o.payment?.provider === "razorpay" ? (o.payment.method ?? "online") : null,
    courier: o.courier ? { name: o.courier.name, awb: o.courier.awb, url: o.courier.url } : null,
    createdAt: ms(o.createdAt),
    ...(full ? { phone: o.phone, address: o.address, note: o.note } : {}),
  };
}

export const phoneMatches = (o, phone) => Boolean(o?.phone) && o.phone === cleanPhone(phone);

// Bina login wala order → login ke baad account mein (sirf us browser se jisne order kiya, claim token se)
export async function claimOrder(id, uid, token) {
  const store = db();
  const ref = store.collection("orders").doc(id);
  return store.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) return "not_found";
    const o = snap.data();
    if (o.uid === uid) return "ok";
    if (o.uid || !o.claimHash || typeof token !== "string" || sha(token) !== o.claimHash) return "forbidden";
    tx.update(ref, { uid, claimHash: null, updatedAt: FieldValue.serverTimestamp() });
    return "ok";
  });
}

// where(uid) + orderBy(createdAt) ke liye Firestore ko composite index chahiye — wo bana nahi tha, to har
// user (0 order wala bhi) ko "Something went wrong" dikhta tha. Ab sirf uid se laao (single-field index
// apne aap hota hai) aur naya-pehle yahin sort karo. Ek user ke order gine-chune hote hain.
const tsMs = (t) => (t && typeof t.toMillis === "function" ? t.toMillis() : 0);
export async function ordersOfUser(uid, limit = 50) {
  const snap = await db().collection("orders").where("uid", "==", uid).limit(500).get();
  return snap.docs
    .map((d) => d.data())
    .filter((o) => o.status !== "pending_payment") // pay adhoora → "मेरे ऑर्डर" mein nahi (Blinkit jaisa)
    .sort((a, b) => tsMs(b.createdAt) - tsMs(a.createdAt))
    .slice(0, limit)
    .map((o) => publicOrder(o, { full: true }));
}
