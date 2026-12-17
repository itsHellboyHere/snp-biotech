import "server-only";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { db } from "./firebaseAdmin";
import { createOrder } from "./orders";
import { createRzpOrder, rzpOrderPayments } from "./razorpay";

// =========================================================
// Online payment (Razorpay) — ek order = paudhe + delivery = EK payment
//
//   pending_payment ──(verify / webhook / reconcile: markPaid)──▶ paid ──▶ packed ──▶ shipped
//
// Teen raste se "paid" aa sakta hai — browser ka verify, Razorpay ka webhook, status page ka reconcile.
// Teeno markPaid() bulaate hain: Firestore transaction + payments/{payment_id}.create() → do baar paid kabhi nahi.
//
// Firestore:
//   orders/{id}.rzp      { orderId, amount (paise), createdAt, lastError?, checkedAt? }
//   orders/{id}.payment  { provider:"razorpay", id, method, amount, at, verifiedAt, verifiedBy:"verify"|"webhook"|"reconcile" }
//   rzpOrders/{rzp_order_id}   → { orderId }   (webhook se order dhoondhne ke liye)
//   payments/{pay_id}          → { orderId, rzpOrderId, amount, via, at }  (ek payment ek hi baar)
//   webhookEvents/{event_id}   → { event, at }  (Razorpay wahi event dobara bheje to chhod do)
// =========================================================

export const PAY_WINDOW_MS = 30 * 60 * 1000; // pending order 30 min tak dobara usi se pay (naya order nahi)
const PAID_LIKE = ["paid", "packed", "courierpaid", "shipped", "delivered"];

const ms = (t) => (t?.toMillis ? t.toMillis() : 0);

/* ---------- 1. Order + Razorpay order (idempotent) ---------- */
// key = browser ki Idempotency-Key (cart + pata + user ka hash, 30 min ka). Wahi key → wahi order + wahi Razorpay order.
export async function startPayment({ uid, customer, items, key, lang, clientTotal }) {
  const r = await createOrder({ uid, customer, items, clientTotal, key, lang, status: "pending_payment" });
  if (r.error) return r;
  let o = r.order;

  if (PAID_LIKE.includes(o.status)) return { paid: true, order: o, claimToken: r.claimToken };
  if (o.status !== "pending_payment") return { error: "not_payable", order: o };

  // Purana Razorpay order wahi rakam ka aur 30 min ke andar → wahi (double-tap / refresh pe naya nahi)
  const fresh = o.rzp?.orderId && o.rzp.amount === o.total * 100 && Date.now() - ms(o.rzp.createdAt) < PAY_WINDOW_MS;
  if (!fresh) {
    const rz = await createRzpOrder({
      amountPaise: o.total * 100,
      receipt: o.id,
      notes: { snp_order: o.id, phone: o.phone },
    });
    const store = db();
    const ref = store.collection("orders").doc(o.id);
    // Do request ek saath aaye → jo pehle likhe wahi Razorpay order chale (doosra bekaar pada rahe, koi nuksaan nahi)
    o = await store.runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      const cur = snap.data();
      const curFresh = cur.rzp?.orderId && cur.rzp.amount === cur.total * 100 && Date.now() - ms(cur.rzp.createdAt) < 60_000;
      if (curFresh || cur.status !== "pending_payment") return cur;
      const rzp = { orderId: rz.id, amount: rz.amount, createdAt: Timestamp.now() };
      tx.update(ref, { rzp, updatedAt: FieldValue.serverTimestamp() });
      tx.set(store.collection("rzpOrders").doc(rz.id), { orderId: cur.id, at: FieldValue.serverTimestamp() });
      return { ...cur, rzp };
    });
    if (PAID_LIKE.includes(o.status)) return { paid: true, order: o, claimToken: r.claimToken };
  }
  return { order: o, claimToken: r.claimToken, duplicate: r.duplicate };
}

/* ---------- 2. Paid (verify · webhook · reconcile — teeno yahi) ---------- */
// { ok, first, order } · { error: "not_found" | "wrong_order" | "amount_mismatch" }
export async function markPaid({ orderId, rzpOrderId, paymentId, amount, currency = "INR", method, via }) {
  const store = db();
  const ref = store.collection("orders").doc(orderId);
  const payRef = store.collection("payments").doc(paymentId);

  return store.runTransaction(async (tx) => {
    const [snap, paySnap] = await Promise.all([tx.get(ref), tx.get(payRef)]);
    if (!snap.exists) return { error: "not_found" };
    const o = snap.data();
    if (o.rzp?.orderId !== rzpOrderId) {
      // Ho sakta hai purana Razorpay order (30 min baad naya bana) — rzpOrders index se pakka karo
      const idx = await tx.get(store.collection("rzpOrders").doc(rzpOrderId));
      if (!idx.exists || idx.data().orderId !== orderId) return { error: "wrong_order" };
    }
    if (paySnap.exists) return { ok: true, first: false, order: o }; // ye payment pehle hi gina ja chuka

    const now = Timestamp.now();
    const good = currency === "INR" && Number(amount) === o.total * 100;
    tx.create(payRef, {
      orderId,
      rzpOrderId,
      amount: Number(amount) || 0,
      currency,
      method: method ?? null,
      via,
      at: now,
      ok: good,
    });
    if (!good) {
      // Rakam alag — paid mat maano, admin ko dikhe (paisa aaya hai to wapas karna padega)
      tx.update(ref, {
        payIssue: { kind: "amount_mismatch", paymentId, amount: Number(amount) || 0, at: now },
        updatedAt: FieldValue.serverTimestamp(),
      });
      return { error: "amount_mismatch" };
    }

    if (o.payment?.verifiedAt && o.payment?.id && o.payment.id !== paymentId) {
      // Isi order pe doosra payment bhi capture ho gaya (do tab se pay) — refund ke liye admin ko jhanda
      tx.update(ref, {
        extraPayments: FieldValue.arrayUnion({ id: paymentId, amount: Number(amount), at: now }),
        updatedAt: FieldValue.serverTimestamp(),
      });
      return { ok: true, first: false, order: o, extra: true };
    }

    const late = o.status === "cancelled" || o.status === "expired";
    const patch = {
      payment: {
        provider: "razorpay",
        id: paymentId,
        rzpOrderId,
        method: method ?? null,
        amount: Number(amount),
        at: now,
        verifiedAt: now,
        verifiedBy: via,
        utr: null,
        proof: null,
      },
      "rzp.lastError": FieldValue.delete(),
      updatedAt: FieldValue.serverTimestamp(),
    };
    if (o.status === "pending_payment" || late) {
      patch.status = "paid";
      patch.history = FieldValue.arrayUnion({ status: "paid", at: now, by: via, note: late ? "late payment" : "" });
    }
    if (late) patch.payIssue = { kind: "late_payment", paymentId, at: now };
    tx.update(ref, patch);
    // Paisa aa gaya → ab login wale ka server cart khaali (pehle nahi — pay chhoda to cart bacha rahe)
    if (o.uid && !o.createdBy) tx.delete(store.collection("carts").doc(o.uid));
    return { ok: true, first: true, order: { ...o, ...patch, status: patch.status ?? o.status, payment: patch.payment } };
  });
}

/* ---------- 3. Fail (sirf yaad rakhna — order wahi rehta hai, grahak dobara pay kar sakta hai) ---------- */
export async function noteFailure(orderId, { code, reason, paymentId } = {}) {
  const ref = db().collection("orders").doc(orderId);
  await ref
    .update({
      "rzp.lastError": {
        code: String(code ?? "").slice(0, 60),
        reason: String(reason ?? "").slice(0, 200),
        paymentId: paymentId ?? null,
        at: Timestamp.now(),
      },
      updatedAt: FieldValue.serverTimestamp(),
    })
    .catch(() => {});
}

export async function orderIdForRzp(rzpOrderId) {
  if (typeof rzpOrderId !== "string" || !/^order_[A-Za-z0-9]{6,40}$/.test(rzpOrderId)) return null;
  const s = await db().collection("rzpOrders").doc(rzpOrderId).get();
  return s.exists ? s.data().orderId : null;
}

/* ---------- 4. Reconcile — verify aur webhook dono chook gaye (net gaya, tab band) to Razorpay se seedha poochho ---------- */
// Status page pending pe bulaata hai; har order pe 20 sec mein ek hi baar Razorpay tak jaate hain
export async function reconcile(o) {
  if (o?.status !== "pending_payment" || !o.rzp?.orderId) return o;
  if (Date.now() - ms(o.rzp.checkedAt) < 20_000) return o;
  const ref = db().collection("orders").doc(o.id);
  await ref.update({ "rzp.checkedAt": Timestamp.now() }).catch(() => {});
  let list;
  try {
    list = await rzpOrderPayments(o.rzp.orderId);
  } catch (e) {
    console.error(`[pay] ${o.id}: reconcile nahi hua —`, e.message);
    return o;
  }
  const cap = list.find((p) => p.status === "captured");
  if (!cap) return o;
  const r = await markPaid({
    orderId: o.id,
    rzpOrderId: o.rzp.orderId,
    paymentId: cap.id,
    amount: cap.amount,
    currency: cap.currency,
    method: cap.method,
    via: "reconcile",
  });
  return r.order ?? o;
}

/* ---------- Sheet mein copy (sirf pehli baar paid hone pe — route isse after() mein chalate hain) ---------- */
export async function copyPaidToSheet(order) {
  const { postOrderToSheet } = await import("./sheet");
  const res = await postOrderToSheet(order, { utr: order.payment?.id ? `Razorpay ${order.payment.id}` : "" });
  if (!res.ok) console.error(`[pay] ${order.id}: Sheet copy nahi gayi —`, res.error);
  await db()
    .collection("orders")
    .doc(order.id)
    .update({ sheet: { ok: res.ok, error: res.error ?? null, at: FieldValue.serverTimestamp() } })
    .catch(() => {});
}
