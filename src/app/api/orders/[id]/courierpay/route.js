// =========================================================
// POST /api/orders/[id]/courierpay — crate delivery ka charge diya: { utr }
//   Screenshot pehle jaisa Sheet (Drive) mein jaata hai — browser khud bhejta hai. Yahan sirf DB.
// =========================================================

import { ID_RE } from "@/components/checkout/checkoutModel";
import { courierPaid, statusView } from "@/lib/server/adminOrders";
import { limited } from "@/lib/server/rateLimit";
import { json, fail, sameOrigin, readJson, clientIp, guard } from "@/lib/server/http";

export const POST = guard(async (request, { params }) => {
  if (!sameOrigin(request)) return fail("forbidden", 403);
  const { id } = await params;
  if (!ID_RE.test(id)) return fail("not_found", 404);
  if (limited("courierpay", clientIp(request), 10, 60 * 60 * 1000)) return fail("rate_limited", 429);
  const { body, error } = await readJson(request);
  if (error) return error;
  const utr = String(body.utr ?? "").replace(/\D/g, "");
  if (!/^\d{12}$/.test(utr)) return fail("bad_utr", 422);
  const r = await courierPaid(id, utr);
  if (r.error === "not_found") return fail("not_found", 404, { fallback: true });
  if (r.error) return fail(r.error, 409);
  return json(statusView(r.order));
});
