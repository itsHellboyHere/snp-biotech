// =========================================================
// POST /api/pay/verify — Razorpay checkout ke handler ke baad (browser)
//   body: { id (SNP order), razorpay_order_id, razorpay_payment_id, razorpay_signature }
//   Signature = HMAC_SHA256(order_id|payment_id, key_secret) — mila tabhi paid. → { ok, id, status }
// Browser pe bharosa nahi: rakam/order Razorpay order se milaate hain (markPaid), aur webhook bhi yahi karta hai.
// =========================================================

import { after } from "next/server";
import { ORDER_ID_RE } from "@/lib/server/orders";
import { markPaid, copyPaidToSheet } from "@/lib/server/payments";
import { checkoutSignatureOk } from "@/lib/server/razorpay";
import { db } from "@/lib/server/firebaseAdmin";
import { limited } from "@/lib/server/rateLimit";
import { json, fail, sameOrigin, readJson, clientIp, guard } from "@/lib/server/http";

const PAY_RE = /^pay_[A-Za-z0-9]{6,40}$/;
const ORD_RE = /^order_[A-Za-z0-9]{6,40}$/;

export const POST = guard(async (request) => {
  if (!sameOrigin(request)) return fail("forbidden", 403);
  if (limited("pay-verify", clientIp(request), 60, 60 * 60 * 1000)) return fail("rate_limited", 429);
  const { body, error } = await readJson(request, 4_000);
  if (error) return error;

  const id = String(body.id ?? "");
  const rzpOrderId = String(body.razorpay_order_id ?? "");
  const paymentId = String(body.razorpay_payment_id ?? "");
  const sig = String(body.razorpay_signature ?? "");
  if (!ORDER_ID_RE.test(id) || !ORD_RE.test(rzpOrderId) || !PAY_RE.test(paymentId)) return fail("invalid", 422);
  if (!checkoutSignatureOk(rzpOrderId, paymentId, sig)) {
    console.warn(`[pay/verify] ${id}: signature galat`);
    return fail("bad_signature", 400);
  }

  // Signature sahi = Razorpay ne ye payment is order pe pakka kiya. Rakam = order ki (Orders API mein tay thi).
  const snap = await db().collection("orders").doc(id).get();
  if (!snap.exists) return fail("not_found", 404);
  // (Razorpay order hamesha isi order ke total se banta hai — SNP order ka total kabhi nahi badalta)
  const amount = (snap.data().total ?? 0) * 100;

  const r = await markPaid({ orderId: id, rzpOrderId, paymentId, amount, via: "verify" });
  if (r.error) {
    console.error(`[pay/verify] ${id}:`, r.error);
    return fail(r.error, 409);
  }
  if (r.first) after(() => copyPaidToSheet(r.order));
  return json({ ok: true, id, status: r.order.status });
});
