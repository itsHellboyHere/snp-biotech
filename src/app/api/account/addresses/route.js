// =========================================================
// PUT /api/account/addresses { addresses: [{name, phone, address{line, city, dist, state, pin}}] }
//   → { ok, addresses }  — poori list badal deti hai (max 5, pehla = default). Har pata jaancha jaata hai:
//   galti → 422 { errors: [{ i, fields }] }
// =========================================================

import { getSession } from "@/lib/server/session";
import { checkAddresses, saveAddresses } from "@/lib/server/account";
import { limited } from "@/lib/server/rateLimit";
import { json, fail, sameOrigin, readJson, guard } from "@/lib/server/http";

export const PUT = guard(async (request) => {
  if (!sameOrigin(request)) return fail("forbidden", 403);
  const s = await getSession({ touch: true });
  if (!s) return fail("login_required", 401);
  if (limited("addresses", s.uid, 40, 10 * 60 * 1000)) return fail("rate_limited", 429);
  const { body, error } = await readJson(request, 8000);
  if (error) return error;
  const c = checkAddresses(body.addresses);
  if (c.error) return fail(c.error, 422);
  if (c.errors) return fail("invalid", 422, { errors: c.errors });
  return json({ ok: true, addresses: await saveAddresses(s.uid, c.data) });
});
