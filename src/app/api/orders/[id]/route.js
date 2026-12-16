// =========================================================
// GET /api/orders/[id]            — login wala, apna order (pura)
// GET /api/orders/[id]?phone=…    — bina login: order number + wahi phone jo order mein diya tha
// Kisi aur ka order? Dono raste "not_found" (order hai ya nahi, ye bhi nahi batate)
// =========================================================

import { ID_RE } from "@/components/checkout/checkoutModel";
import { db } from "@/lib/server/firebaseAdmin";
import { getSession } from "@/lib/server/session";
import { publicOrder, phoneMatches } from "@/lib/server/orders";
import { limited } from "@/lib/server/rateLimit";
import { json, fail, clientIp, guard } from "@/lib/server/http";

export const GET = guard(async (request, { params }) => {
  const { id } = await params;
  if (!ID_RE.test(id)) return fail("not_found", 404);
  if (limited("order-lookup", clientIp(request), 30, 10 * 60 * 1000)) return fail("rate_limited", 429);

  const snap = await db().collection("orders").doc(id).get();
  const o = snap.data();
  const s = await getSession();
  if (o && s && o.uid === s.uid) return json({ ok: true, order: publicOrder(o, { full: true }) });

  const phone = new URL(request.url).searchParams.get("phone");
  if (o && phone && phoneMatches(o, phone)) return json({ ok: true, order: publicOrder(o) });
  return fail("not_found", 404);
});
