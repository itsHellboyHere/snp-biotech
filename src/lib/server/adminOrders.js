import "server-only";
import { AggregateField, FieldValue, Timestamp } from "firebase-admin/firestore";
import { db } from "./firebaseAdmin";

// =========================================================
// Admin ke liye orders — list, hisaab, status badalna, payment pakka karna
// + customer ke status page ka data (pehle Google Sheet se aata tha, ab yahin DB se)
//
// Stage (status page ke naam hi — Sheet wale): received → paid → packed → courierpaid → shipped · cancelled
//   purane order mein status "new" = received
// Crate wali delivery (delivery.pending) → pack karte waqt admin courierCharge daalta hai;
//   customer status page pe wahi QR se deta hai (courierPayment) → "courierpaid"
// =========================================================

export const STAGES = ["received", "paid", "packed", "courierpaid", "shipped", "cancelled"];
// Online pay shuru hua par paisa nahi aaya (pending_payment) — admin ki list/hisaab mein nahi (pay hote hi "paid" ban kar aata hai)
const notAbandoned = (o) => o.status !== "pending_payment" && o.status !== "expired";
export const stageOf = (o) => (o?.status === "new" || !o?.status ? "received" : o.status);

const ms = (t) => (t?.toMillis ? t.toMillis() : typeof t === "number" ? t : null);
const str = (v, max) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);
const UTR_RE = /^\d{12}$/;
const money = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");

/* ---------- Admin ki list (chhota roop) ---------- */
export function adminRow(o) {
  const stage = stageOf(o);
  return {
    id: o.id,
    name: o.name ?? "",
    phone: o.phone ?? "",
    place: [o.address?.city, o.address?.dist].filter(Boolean).join(", "),
    pin: o.address?.pin ?? "",
    count: o.count ?? 0,
    total: o.total ?? 0,
    stage,
    paid: Boolean(o.payment?.verifiedAt),
    utr: o.payment?.utr ?? null,
    proof: o.payment?.proof ?? null,
    deliveryPending: Boolean(o.delivery?.pending),
    courierCharge: o.courierCharge ?? null,
    priceMismatch: Boolean(o.priceMismatch),
    sheetOk: o.sheet ? Boolean(o.sheet.ok) : null,
    source: o.source ?? "web",
    login: Boolean(o.uid),
    createdAt: ms(o.createdAt),
    updatedAt: ms(o.updatedAt),
  };
}

/* ---------- Admin ka poora order ---------- */
export function adminDetail(o) {
  return {
    ...adminRow(o),
    address: o.address ?? {},
    note: o.note ?? "",
    adminNote: o.adminNote ?? "",
    items: (o.items ?? []).map((l) => ({
      id: l.id,
      name: l.name,
      nameEn: l.nameEn,
      qty: l.qty,
      unit: l.unit ?? "plant",
      rate: l.rate,
      amount: l.amount,
    })),
    bulk: Boolean(o.bulk),
    plantsTotal: o.plantsTotal ?? 0,
    delivery: o.delivery ?? null,
    clientTotal: o.clientTotal ?? null,
    payment: o.payment
      ? {
          utr: o.payment.utr ?? null,
          proof: o.payment.proof ?? null,
          at: ms(o.payment.at),
          verifiedAt: ms(o.payment.verifiedAt),
          verifiedBy: o.payment.verifiedBy ?? null,
          provider: o.payment.provider ?? null,
          payId: o.payment.id ?? null,
          method: o.payment.method ?? null,
        }
      : null,
    courierPayment: o.courierPayment ? { utr: o.courierPayment.utr ?? null, at: ms(o.courierPayment.at) } : null,
    courier: o.courier ? { name: o.courier.name ?? "", awb: o.courier.awb ?? "", url: o.courier.url ?? "" } : null,
    history: (o.history ?? []).map((h) => ({ status: h.status === "new" ? "received" : h.status, at: ms(h.at), by: h.by ?? "", note: h.note ?? "" })),
    sheet: o.sheet ? { ok: Boolean(o.sheet.ok), error: o.sheet.error ?? null } : null,
    payIssue: o.payIssue ? { kind: o.payIssue.kind, paymentId: o.payIssue.paymentId ?? null } : null,
    extraPayments: (o.extraPayments ?? []).map((x) => ({ id: x.id, amount: x.amount })),
    refunds: (o.refunds ?? []).map((x) => ({ id: x.id, amount: x.amount, status: x.status })),
    lang: o.lang ?? "hi",
    createdBy: o.createdBy ?? null,
  };
}

/* ---------- List: naye pehle (sirf createdAt pe sort — alag index nahi chahiye) ---------- */
export async function listOrders(limit = 400) {
  const snap = await db().collection("orders").orderBy("createdAt", "desc").limit(limit).get();
  return snap.docs.map((d) => d.data()).filter(notAbandoned);
}

/* ---------- Date ki range ke order (naye pehle) — createdAt pe hi range + sort → koi naya index nahi
   from/to = ms (to shaamil nahi). cap se zyada → { capped: true } (browser kehta hai: range chhoti karo) */
export const RANGE_CAP = 2000;
export async function listOrdersRange(from, to, cap = RANGE_CAP) {
  let q = db().collection("orders");
  if (from) q = q.where("createdAt", ">=", Timestamp.fromMillis(from));
  if (to) q = q.where("createdAt", "<", Timestamp.fromMillis(to));
  const snap = await q.orderBy("createdAt", "desc").limit(cap + 1).get();
  const list = snap.docs.map((d) => d.data()).filter(notAbandoned);
  return { list: list.slice(0, cap), capped: list.length > cap };
}

// Wahi range memory ki list pe (demo)
export function inRange(list, from, to, cap = RANGE_CAP) {
  const out = list.filter((o) => {
    const t = ms(o.createdAt) ?? 0;
    return (!from || t >= from) && (!to || t < to);
  });
  return { list: out.slice(0, cap), capped: out.length > cap };
}

// Hisaab ke liye pichhle 30 din (IST) ki shuruaat
export const statsFrom = (now = Date.now()) => istDayStart(now) - 29 * 86_400_000;

/* ---------- Ab tak ka kul (sab order) + grahak — Firestore count/sum (sasta: ~1 read / 1000 doc) ----------
   Galti ho (purana SDK / index) → null, dashboard us hisse ko chhupa deta hai */
export async function totalsAllTime() {
  try {
    const store = db();
    const [agg, users] = await Promise.all([
      store
        .collection("orders")
        .where("status", "not-in", ["cancelled", "pending_payment", "expired"])
        .aggregate({ n: AggregateField.count(), sum: AggregateField.sum("total") })
        .get(),
      store.collection("users").count().get(),
    ]);
    return {
      allTime: { orders: agg.data().n ?? 0, amount: agg.data().sum ?? 0 },
      customers: users.data().count ?? 0,
    };
  } catch (e) {
    console.warn("[admin] kul hisaab nahi mila:", e?.message);
    return { allTime: null, customers: null };
  }
}

/* ---------- Hisaab (India ka din) ---------- */
function istDayStart(now = Date.now()) {
  const ist = now + 5.5 * 3600_000;
  return ist - (ist % 86_400_000) - 5.5 * 3600_000;
}

export function statsOf(orders, now = Date.now()) {
  const today = istDayStart(now);
  const week = today - 6 * 86_400_000;
  const month = today - 29 * 86_400_000;
  const sum = (arr) => arr.reduce((s, o) => s + (o.total || 0), 0);
  const live = orders.filter((o) => stageOf(o) !== "cancelled");
  const at = (o) => ms(o.createdAt) ?? 0;
  const todayO = live.filter((o) => at(o) >= today);
  const weekO = live.filter((o) => at(o) >= week);
  const monthO = live.filter((o) => at(o) >= month);
  const st = (s) => live.filter((o) => stageOf(o) === s);

  // Pichhle 14 din — har din ke order aur rakam (chart ke liye)
  const days = [];
  for (let i = 13; i >= 0; i--) {
    const from = today - i * 86_400_000;
    const list = live.filter((o) => at(o) >= from && at(o) < from + 86_400_000);
    days.push({ day: from, orders: list.length, amount: sum(list) });
  }

  return {
    today: { orders: todayO.length, amount: sum(todayO), plants: todayO.reduce((s, o) => s + (o.count || 0), 0) },
    week: { orders: weekO.length, amount: sum(weekO) },
    month: { orders: monthO.length, amount: sum(monthO) },
    // Kaam ki line: kya baaki hai
    toVerify: st("received").filter((o) => !o.payment?.verifiedAt).length,
    withProof: st("received").filter((o) => !o.payment?.verifiedAt && (o.payment?.utr || o.payment?.proof)).length,
    toPack: st("paid").length,
    toShip: st("packed").length + st("courierpaid").length,
    waitingCharge: live.filter((o) => stageOf(o) === "packed" && o.delivery?.pending && o.courierCharge == null).length,
    pendingAmount: sum(st("received").filter((o) => !o.payment?.verifiedAt)),
    days,
    scanned: orders.length,
  };
}

/* ---------- Status badalna / payment pakka / note ----------
   action: verify · unverify · stage · note
   Galat cheez → { error } (route 422 banata hai) */
export const NEXT_OK = {
  received: ["paid", "packed", "cancelled"],
  paid: ["received", "packed", "cancelled"],
  packed: ["paid", "courierpaid", "shipped", "cancelled"],
  courierpaid: ["packed", "shipped", "cancelled"],
  shipped: ["packed", "courierpaid", "cancelled"],
  cancelled: ["received"],
};

function cleanCourier(c) {
  if (!c || typeof c !== "object") return null;
  const url = str(c.url, 300);
  return {
    name: str(c.name, 60),
    awb: str(c.awb, 60),
    url: /^https?:\/\//i.test(url) ? url : "", // sirf http/https — status page pe link banta hai
  };
}

export async function updateOrder(id, body, admin) {
  const store = db();
  const ref = store.collection("orders").doc(id);
  const by = admin.email || "admin";
  return store.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) return { error: "not_found" };
    const o = snap.data();
    const cur = stageOf(o);
    const now = Timestamp.now();
    const patch = { updatedAt: FieldValue.serverTimestamp() };
    const hist = (status, note = "") => FieldValue.arrayUnion({ status, at: now, by, note: str(note, 200) });

    switch (body?.action) {
      case "verify": {
        const utr = String(body.utr ?? "").replace(/\D/g, "");
        if (utr && !UTR_RE.test(utr)) return { error: "bad_utr" };
        patch.payment = {
          ...(o.payment ?? {}),
          utr: utr || o.payment?.utr || null,
          proof: o.payment?.proof ?? null,
          at: o.payment?.at ?? now,
          verifiedAt: now,
          verifiedBy: by,
        };
        if (cur === "received") {
          patch.status = "paid";
          patch.history = hist("paid", "payment पक्का");
        }
        break;
      }
      case "unverify": {
        if (!o.payment?.verifiedAt) return { error: "not_verified" };
        patch.payment = { ...o.payment, verifiedAt: null, verifiedBy: null };
        if (cur === "paid") {
          patch.status = "received";
          patch.history = hist("received", "payment वापस बाकी");
        }
        break;
      }
      case "stage": {
        const to = body.stage;
        if (!STAGES.includes(to)) return { error: "bad_stage" };
        if (to === cur) return { error: "same_stage" };
        if (!NEXT_OK[cur]?.includes(to)) return { error: "bad_move" };
        if (to === "packed" && o.delivery?.pending) {
          // Crate delivery ka charge — 0 bhi chalega (khud le jaayenge / maaf)
          if (body.charge !== undefined && body.charge !== null && body.charge !== "") {
            const c = Number(body.charge);
            if (!Number.isInteger(c) || c < 0 || c > 100_000) return { error: "bad_charge" };
            patch.courierCharge = c;
          }
        }
        if (to === "shipped") {
          const c = cleanCourier(body.courier);
          if (c && (c.name || c.awb || c.url)) patch.courier = c;
        }
        patch.status = to;
        patch.history = hist(to, body.note);
        break;
      }
      case "charge": {
        // Pack ke baad charge badalna (galti sudhaar)
        const c = Number(body.charge);
        if (!Number.isInteger(c) || c < 0 || c > 100_000) return { error: "bad_charge" };
        patch.courierCharge = c;
        break;
      }
      case "courier": {
        const c = cleanCourier(body.courier);
        if (!c) return { error: "bad_courier" };
        patch.courier = c;
        break;
      }
      case "note": {
        patch.adminNote = str(body.note, 500);
        break;
      }
      default:
        return { error: "bad_action" };
    }
    tx.update(ref, patch);
    return { order: { ...o, ...stripSentinels(patch, now) } };
  });
}

// Transaction ke baad browser ko turant naya roop (serverTimestamp / arrayUnion ki jagah asli maan)
function stripSentinels(patch, now) {
  const out = { ...patch, updatedAt: now };
  delete out.history;
  return out;
}

/* ---------- Customer ka status page (Sheet wale jawab jaisa roop) ----------
   {ok, name, items[], total, stage, charge, courierUtr, cutrTail, courier, tracking, link} */
export function statusView(o) {
  const stage = stageOf(o);
  const items = (o.items ?? []).map((l) => `${l.name} (${l.nameEn}) × ${l.qty} = ${money(l.amount)}`);
  const d = o.delivery;
  if (d?.amount > 0) items.push(`डिलीवरी (Delivery) = ${money(d.amount)}`);
  let charge;
  if (stage === "packed" || stage === "courierpaid" || stage === "shipped") {
    charge = d?.pending ? (o.courierCharge ?? undefined) : 0;
  }
  const cu = o.courierPayment?.utr ?? "";
  return {
    ok: true,
    name: o.name ?? "",
    items,
    total: o.total ?? 0,
    stage,
    charge,
    courierUtr: cu ? `••••${cu.slice(-4)}` : "",
    cutrTail: cu ? cu.slice(-4) : "",
    courier: o.courier?.name ?? "",
    tracking: o.courier?.awb ?? "",
    link: o.courier?.url ?? "",
    // Online pay (Razorpay)
    paid: Boolean(o.payment?.verifiedAt),
    payMethod: o.payment?.provider === "razorpay" ? (o.payment.method ?? "online") : "",
    payRef: o.payment?.provider === "razorpay" ? (o.payment.id ?? "") : "",
    amount: o.total ?? 0,
    failReason: o.status === "pending_payment" ? (o.rzp?.lastError?.reason ?? "") : "",
    createdAt: ms(o.createdAt),
  };
}

/* ---------- Customer ne crate ka courier charge diya (UTR) ---------- */
export async function courierPaid(id, utr) {
  const store = db();
  const ref = store.collection("orders").doc(id);
  return store.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) return { error: "not_found" };
    const o = snap.data();
    const stage = stageOf(o);
    if (stage !== "packed" || !(o.courierCharge > 0)) return { error: "not_due" };
    const now = Timestamp.now();
    tx.update(ref, {
      courierPayment: { utr, at: now },
      status: "courierpaid",
      history: FieldValue.arrayUnion({ status: "courierpaid", at: now, by: "customer", note: "" }),
      updatedAt: FieldValue.serverTimestamp(),
    });
    return { order: { ...o, courierPayment: { utr, at: now }, status: "courierpaid" } };
  });
}
