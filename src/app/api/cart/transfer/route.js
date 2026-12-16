// =========================================================
// /api/cart/transfer — WhatsApp/Insta ke andar wala cart → Chrome tak
//   POST { items } → { ok, token }       (link: /order?cart=<token>)
//   GET ?t=<token> → { ok, items }       (ek hi baar, 30 minute tak)
// Login ki zaroorat nahi.
// =========================================================

import { createTransfer, takeTransfer } from "@/lib/server/cart";
import { cleanItems } from "@/lib/shared/cartItems";
import { limited } from "@/lib/server/rateLimit";
import { json, fail, sameOrigin, readJson, clientIp, guard } from "@/lib/server/http";

const TEN_MIN = 10 * 60 * 1000;

export const POST = guard(async (request) => {
  if (!sameOrigin(request)) return fail("forbidden", 403);
  if (limited("cart-transfer", clientIp(request), 10, TEN_MIN)) return fail("rate_limited", 429);
  const { body, error } = await readJson(request);
  if (error) return error;
  const items = cleanItems(body.items);
  if (!items.length) return fail("empty", 422);
  return json({ ok: true, token: await createTransfer(items) });
});

export const GET = guard(async (request) => {
  if (limited("cart-take", clientIp(request), 30, TEN_MIN)) return fail("rate_limited", 429);
  const t = new URL(request.url).searchParams.get("t");
  const items = await takeTransfer(t);
  if (!items) return fail("expired", 404);
  return json({ ok: true, items });
});
