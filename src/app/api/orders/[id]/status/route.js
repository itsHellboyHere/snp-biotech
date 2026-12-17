// =========================================================
// GET /api/orders/[id]/status — customer ka status page (order number se, jaise pehle Sheet deta tha)
//   DB mein order nahi (purana, sirf Sheet mein) → 404 { fallback: true } → browser Sheet se poochhe
// Jaankari utni hi jitni Sheet deti thi: naam, paudhe, kul, stage, courier — pata/phone nahi.
// =========================================================

import { ID_RE } from "@/components/checkout/checkoutModel";
import { db } from "@/lib/server/firebaseAdmin";
import { statusView } from "@/lib/server/adminOrders";
import { limited } from "@/lib/server/rateLimit";
import { reconcile } from "@/lib/server/payments";
import { json, fail, clientIp, guard } from "@/lib/server/http";

export const GET = guard(async (request, { params }) => {
  const { id } = await params;
  if (!ID_RE.test(id)) return fail("not_found", 404);
  if (limited("order-status", clientIp(request), 60, 10 * 60 * 1000)) return fail("rate_limited", 429);
  const snap = await db().collection("orders").doc(id).get();
  if (!snap.exists) return fail("not_found", 404, { fallback: true });
  // Online pay adhoora dikh raha → Razorpay se seedha poochho (verify/webhook chook gaye hon to bhi paid aa jaaye)
  let o = snap.data();
  if (o.status === "pending_payment") o = await reconcile(o);
  return json(statusView(o));
});
