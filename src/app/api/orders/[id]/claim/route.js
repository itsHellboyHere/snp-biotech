// POST /api/orders/[id]/claim { token } — "इस ऑर्डर को Google से जोड़ें" (guest order → login account)
import { ID_RE } from "@/components/checkout/checkoutModel";
import { getSession } from "@/lib/server/session";
import { claimOrder } from "@/lib/server/orders";
import { json, fail, sameOrigin, readJson, guard } from "@/lib/server/http";

export const POST = guard(async (request, { params }) => {
  if (!sameOrigin(request)) return fail("forbidden", 403);
  const { id } = await params;
  if (!ID_RE.test(id)) return fail("not_found", 404);
  const s = await getSession();
  if (!s) return fail("login_required", 401);
  const { body, error } = await readJson(request, 1000);
  if (error) return error;
  const r = await claimOrder(id, s.uid, body.token);
  if (r === "ok") return json({ ok: true });
  return fail(r, r === "not_found" ? 404 : 403);
});
