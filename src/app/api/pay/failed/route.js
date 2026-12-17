// =========================================================
// POST /api/pay/failed — browser ne "payment.failed" dekha (bank ne mana kiya, UPI timeout…)
//   body: { id, razorpay_order_id, code, reason, payment_id? } → sirf yaad (admin ko dikhe). Order wahi, dobara pay ho sakta hai.
// Asli sach webhook/reconcile — ye sirf jaldi jaankari hai, isliye kuch bhi "paid" yahan se nahi hota.
// =========================================================

import { db } from "@/lib/server/firebaseAdmin";
import { ORDER_ID_RE } from "@/lib/server/orders";
import { noteFailure } from "@/lib/server/payments";
import { limited } from "@/lib/server/rateLimit";
import { json, fail, sameOrigin, readJson, clientIp, guard } from "@/lib/server/http";

export const POST = guard(async (request) => {
  if (!sameOrigin(request)) return fail("forbidden", 403);
  if (limited("pay-failed", clientIp(request), 30, 60 * 60 * 1000)) return fail("rate_limited", 429);
  const { body, error } = await readJson(request, 4_000);
  if (error) return error;
  const id = String(body.id ?? "");
  if (!ORDER_ID_RE.test(id)) return fail("invalid", 422);
  const snap = await db().collection("orders").doc(id).get();
  // Sirf usi Razorpay order ke liye jo hamne banaya (koi bhi kisi ke order pe galat jaankari na likhe)
  if (!snap.exists || snap.data().rzp?.orderId !== body.razorpay_order_id || snap.data().status !== "pending_payment") {
    return json({ ok: true });
  }
  await noteFailure(id, { code: body.code, reason: body.reason, paymentId: body.payment_id });
  return json({ ok: true });
});
