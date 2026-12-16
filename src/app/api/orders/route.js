// =========================================================
// /api/orders
//   POST — naya order (login ya bina login)
//     body: { key, items[{plantId, qty}], name, phone, address{line, city, dist, state, pin}, note,
//             clientTotal, lang, turnstileToken }
//     → { ok, order, claimToken? }   (total SERVER ka; browser wala sirf milaya jaata hai)
//   GET — login wale ke saare orders → { ok, orders }
// =========================================================

import { getSession } from "@/lib/server/session";
import { createOrder, validateCustomer, publicOrder, ordersOfUser } from "@/lib/server/orders";
import { turnstileOk } from "@/lib/server/turnstile";
import { limited } from "@/lib/server/rateLimit";
import { json, fail, sameOrigin, readJson, clientIp, guard } from "@/lib/server/http";

export const POST = guard(async (request) => {
  if (!sameOrigin(request)) return fail("forbidden", 403);
  const ip = clientIp(request);
  if (limited("order", ip, 8, 60 * 60 * 1000)) return fail("rate_limited", 429);

  const { body, error } = await readJson(request, 30_000);
  if (error) return error;

  const s = await getSession({ touch: true });
  // Bina login → bot-jaanch (login wale Google se aaye hain, unhe nahi)
  if (!s && !(await turnstileOk(body.turnstileToken, ip))) return fail("bot_check", 403);

  const v = validateCustomer(body);
  if (!v.ok) return fail("invalid", 422, { errors: v.errors });

  const r = await createOrder({
    uid: s?.uid ?? null,
    customer: v.data,
    items: body.items,
    clientTotal: body.clientTotal,
    key: body.key,
    lang: body.lang,
  });
  if (r.error === "empty") return fail("empty", 422);

  if (r.order.priceMismatch && !r.duplicate) {
    console.warn(`[orders] ${r.order.id}: browser ka total ${r.order.clientTotal}, server ka ${r.order.total}`);
  }
  // TODO(admin step): naye order ki email Paji ko — after() se, commit ke baad

  return json({
    ok: true,
    duplicate: r.duplicate,
    order: publicOrder(r.order, { full: true }),
    priceChanged: Boolean(r.order.priceMismatch),
    ...(r.claimToken ? { claimToken: r.claimToken } : {}),
  });
});

export const GET = guard(async () => {
  const s = await getSession({ touch: true });
  if (!s) return fail("login_required", 401);
  return json({ ok: true, orders: await ordersOfUser(s.uid) });
});
