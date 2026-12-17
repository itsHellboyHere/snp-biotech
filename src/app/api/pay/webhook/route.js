// =========================================================
// POST /api/pay/webhook — Razorpay ka server-to-server sandesh (browser band ho gaya ho tab bhi paid pakka)
//   Dashboard → Webhooks: https://snpbiotech.in/api/pay/webhook
//   Events: payment.captured · order.paid · payment.failed · refund.processed · refund.failed
//   X-Razorpay-Signature = HMAC_SHA256(raw body, RAZORPAY_WEBHOOK_SECRET)
//   X-Razorpay-Event-Id → webhookEvents/{id}: wahi event dobara aaye to chhod do (Razorpay retry karta hai)
// Jawab hamesha jaldi 2xx (warna Razorpay baar-baar bhejta hai); galat signature → 400.
// =========================================================

import { after } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { db } from "@/lib/server/firebaseAdmin";
import { markPaid, noteFailure, orderIdForRzp, copyPaidToSheet } from "@/lib/server/payments";
import { webhookSignatureOk } from "@/lib/server/razorpay";
import { json, fail, guard } from "@/lib/server/http";

const EVENT_RE = /^[A-Za-z0-9_-]{6,64}$/;

export const POST = guard(async (request) => {
  const raw = await request.text();
  if (raw.length > 200_000) return fail("too_large", 413);
  if (!webhookSignatureOk(raw, request.headers.get("x-razorpay-signature"))) {
    console.warn("[pay/webhook] signature galat");
    return fail("bad_signature", 400);
  }
  let ev;
  try {
    ev = JSON.parse(raw);
  } catch {
    return fail("bad_json", 400);
  }

  const eventId = request.headers.get("x-razorpay-event-id") ?? "";
  const store = db();
  if (EVENT_RE.test(eventId)) {
    try {
      await store
        .collection("webhookEvents")
        .doc(eventId)
        .create({ event: ev.event ?? "", at: FieldValue.serverTimestamp() });
    } catch (e) {
      if (e?.code === 6 || e?.code === "already-exists") return json({ ok: true, duplicate: true });
      throw e;
    }
  }

  const pay = ev.payload?.payment?.entity;
  const ord = ev.payload?.order?.entity;
  const rzpOrderId = pay?.order_id ?? ord?.id ?? null;

  switch (ev.event) {
    case "payment.captured":
    case "order.paid": {
      if (!pay?.id || !rzpOrderId) break;
      if (pay.status && pay.status !== "captured") break;
      const id = await orderIdForRzp(rzpOrderId);
      if (!id) {
        console.warn(`[pay/webhook] ${rzpOrderId}: hamara order nahi mila`);
        break;
      }
      const r = await markPaid({
        orderId: id,
        rzpOrderId,
        paymentId: pay.id,
        amount: pay.amount,
        currency: pay.currency,
        method: pay.method,
        via: "webhook",
      });
      if (r.error) console.error(`[pay/webhook] ${id}:`, r.error);
      else if (r.first) after(() => copyPaidToSheet(r.order));
      break;
    }
    case "payment.failed": {
      const id = rzpOrderId ? await orderIdForRzp(rzpOrderId) : null;
      if (id) await noteFailure(id, { code: pay?.error_code, reason: pay?.error_description, paymentId: pay?.id });
      break;
    }
    case "refund.processed":
    case "refund.failed": {
      const rf = ev.payload?.refund?.entity;
      const p = await store
        .collection("payments")
        .doc(String(rf?.payment_id ?? "-"))
        .get();
      if (p.exists) {
        await store
          .collection("orders")
          .doc(p.data().orderId)
          .update({
            refunds: FieldValue.arrayUnion({
              id: rf.id,
              amount: rf.amount,
              status: ev.event === "refund.processed" ? "processed" : "failed",
              at: Date.now(),
            }),
            updatedAt: FieldValue.serverTimestamp(),
          })
          .catch(() => {});
      }
      break;
    }
    default:
      break;
  }
  return json({ ok: true });
});
