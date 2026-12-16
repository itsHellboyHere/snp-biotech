// =========================================================
// /api/cart — login wale ka ASLI cart (Firestore carts/{uid})
//   GET → { ok, lines, updatedAt }     PUT { lines } → { ok, lines }
// Bina login: 401 login_required (browser apna localStorage cart hi rakhe)
// =========================================================

import { getSession } from "@/lib/server/session";
import { getCart, setCart } from "@/lib/server/cart";
import { limited } from "@/lib/server/rateLimit";
import { json, fail, sameOrigin, readJson, guard } from "@/lib/server/http";

export const GET = guard(async () => {
  const s = await getSession({ touch: true });
  if (!s) return fail("login_required", 401);
  return json({ ok: true, ...(await getCart(s.uid)) });
});

export const PUT = guard(async (request) => {
  if (!sameOrigin(request)) return fail("forbidden", 403);
  const s = await getSession();
  if (!s) return fail("login_required", 401);
  // Spark plan: ek user minute mein 60 se zyada likhe to ruk jaaye (browser pehle hi 0.7s rukta hai)
  if (limited("cart-put", s.uid, 60, 60 * 1000)) return fail("rate_limited", 429);
  const { body, error } = await readJson(request);
  if (error) return error;
  if (!Array.isArray(body.lines)) return fail("bad_request", 400);
  return json({ ok: true, lines: await setCart(s.uid, body.lines) });
});
