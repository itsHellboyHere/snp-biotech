// =========================================================
// /api/cart — login wale ka server cart
//   GET → { ok, items }     PUT { items } → { ok, items }
// Bina login: 401 (browser apna localStorage cart hi rakhe)
// =========================================================

import { getSession } from "@/lib/server/session";
import { getCart, setCart } from "@/lib/server/cart";
import { json, fail, sameOrigin, readJson, guard } from "@/lib/server/http";

export const GET = guard(async () => {
  const s = await getSession({ touch: true });
  if (!s) return fail("login_required", 401);
  return json({ ok: true, items: await getCart(s.uid) });
});

export const PUT = guard(async (request) => {
  if (!sameOrigin(request)) return fail("forbidden", 403);
  const s = await getSession();
  if (!s) return fail("login_required", 401);
  const { body, error } = await readJson(request);
  if (error) return error;
  return json({ ok: true, items: await setCart(s.uid, body.items) });
});
