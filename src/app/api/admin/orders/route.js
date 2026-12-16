// =========================================================
// GET  /api/admin/orders        — naye 400 order (chhota roop) + hisaab  → { ok, orders, stats }
// POST /api/admin/orders        — admin kisi ke liye order banaye (phone / dukaan pe aaya order)
//   body: { name, phone, address{line, city, dist, state, pin}, note, items[{plantId, qty}], paid, utr, uid? }
//   uid = purana login wala grahak (CustomerPicker se) — order uske account mein
// Sirf admin (requireAdmin). Rate hamesha DB se — admin bhi total nahi bhejta.
// =========================================================

import { after } from "next/server";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { db } from "@/lib/server/firebaseAdmin";
import { requireAdmin } from "@/lib/server/adminAuth";
import { listOrders, adminRow, adminDetail, statsOf, totalsAllTime } from "@/lib/server/adminOrders";
import { isDemo, demoStore, demoTotals } from "@/lib/server/adminDemo";
import { createOrder, validateCustomer } from "@/lib/server/orders";
import { postOrderToSheet } from "@/lib/server/sheet";
import { json, fail, sameOrigin, readJson, guard } from "@/lib/server/http";

const LIST = 400; // browser ko itne naye order (khoj/filter inhi mein)

export const GET = guard(async (request) => {
  const { admin, res } = await requireAdmin();
  if (!admin) return res;
  if (isDemo(request)) {
    // DEMO: memory ka data (DB nahi) — ADMIN_DEMO=1 ya ?demo=1
    const { orders } = demoStore();
    const stats = { ...statsOf(orders), ...demoTotals() };
    return json({ ok: true, demo: true, orders: orders.slice(0, LIST).map(adminRow), total: orders.length, stats, now: Date.now() });
  }
  const [orders, totals] = await Promise.all([listOrders(LIST), totalsAllTime()]);
  return json({ ok: true, orders: orders.map(adminRow), total: null, stats: { ...statsOf(orders), ...totals }, now: Date.now() });
});

export const POST = guard(async (request) => {
  if (!sameOrigin(request)) return fail("forbidden", 403);
  const { admin, res } = await requireAdmin();
  if (!admin) return res;
  if (isDemo(request)) return fail("demo_mode", 409); // demo mein asli order nahi banta
  const { body, error } = await readJson(request, 50_000);
  if (error) return error;

  const v = validateCustomer(body);
  if (!v.ok) return fail("invalid", 422, { errors: v.errors });
  const utr = typeof body.utr === "string" ? body.utr.replace(/\D/g, "").slice(0, 12) : "";
  if (utr && utr.length !== 12) return fail("bad_utr", 422);

  // Purana login wala grahak chuna → order uske account ("मेरे ऑर्डर") mein bhi
  let uid = null;
  if (typeof body.uid === "string" && body.uid) {
    if (!/^[A-Za-z0-9_-]{6,128}$/.test(body.uid)) return fail("bad_user", 422);
    const u = await db().collection("users").doc(body.uid).get();
    if (!u.exists) return fail("bad_user", 422);
    uid = body.uid;
  }

  const r = await createOrder({ uid, customer: v.data, items: body.items, lang: "hi", utr, byAdmin: true });
  if (r.error === "empty") return fail("empty", 422);
  if (r.error) return fail(r.error, 409);

  // Kisne banaya + (agar paisa mil chuka) payment pakka — usi waqt
  const ref = db().collection("orders").doc(r.order.id);
  const now = Timestamp.now();
  const patch = { source: "admin", createdBy: admin.email, claimHash: null, updatedAt: FieldValue.serverTimestamp() };
  if (body.paid === true) {
    patch.payment = { utr: utr || null, proof: null, at: now, verifiedAt: now, verifiedBy: admin.email };
    patch.status = "paid";
    patch.history = FieldValue.arrayUnion({ status: "paid", at: now, by: admin.email, note: "admin ne order banaya — payment mil chuka" });
  }
  await ref.update(patch);
  const order = { ...r.order, ...patch, history: r.order.history, updatedAt: now };

  after(async () => {
    const s = await postOrderToSheet(order, { utr });
    await ref.update({ sheet: { ok: s.ok, error: s.error ?? null, at: FieldValue.serverTimestamp() } }).catch(() => {});
  });

  return json({ ok: true, order: adminDetail(order) });
});
