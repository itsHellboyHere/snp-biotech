// =========================================================
// POST /api/pay/create — "पेमेंट करें" dabaya
//   Header: Idempotency-Key (browser: cart + pata + user ka hash) — wahi key = wahi order, wahi Razorpay order
//   body: { items[{plantId, qty}], name, phone, address{line, city, dist, state, pin}, note, lang, clientTotal, turnstileToken?, fax_ref }
//   → { ok, id, total, priceChanged, paid?, claimToken?, checkout{ key, orderId, amount, currency, prefill } }
// Rakam SERVER ki (DB rate) — browser ka total sirf milaane ke liye.
// =========================================================

import { getSession } from "@/lib/server/session";
import { validateCustomer } from "@/lib/server/orders";
import { startPayment } from "@/lib/server/payments";
import { rzpConfigured, rzpKeyId, RazorpayError } from "@/lib/server/razorpay";
import { turnstileOk } from "@/lib/server/turnstile";
import { limited } from "@/lib/server/rateLimit";
import { json, fail, sameOrigin, readJson, clientIp, guard } from "@/lib/server/http";

const KEY_RE = /^[A-Za-z0-9_-]{16,64}$/;

export const POST = guard(async (request) => {
  if (!sameOrigin(request)) return fail("forbidden", 403);
  const ip = clientIp(request);
  if (limited("pay-create", ip, 30, 60 * 60 * 1000)) return fail("rate_limited", 429);
  if (!rzpConfigured()) return fail("pay_not_configured", 503);

  const key = request.headers.get("idempotency-key") ?? "";
  if (!KEY_RE.test(key)) return fail("bad_key", 400);

  const { body, error } = await readJson(request, 20_000);
  if (error) return error;
  if (typeof body.fax_ref === "string" && body.fax_ref.trim()) return fail("bot_check", 403); // chhupa field bhara = bot

  const s = await getSession({ touch: true });
  if (!s && !(await turnstileOk(body.turnstileToken, ip))) return fail("bot_check", 403);

  const v = validateCustomer(body);
  if (!v.ok) return fail("invalid", 422, { errors: v.errors });

  let r;
  try {
    r = await startPayment({
      uid: s?.uid ?? null,
      customer: v.data,
      items: body.items,
      key,
      lang: body.lang,
      clientTotal: body.clientTotal,
    });
  } catch (e) {
    if (e instanceof RazorpayError) {
      console.error("[pay/create]", e.message);
      return fail(e.code, 502, { retry: e.code === "pay_unreachable" });
    }
    throw e;
  }
  if (r.error === "empty") return fail("empty", 422);
  if (r.error) return fail(r.error, 409, { id: r.order?.id });

  const o = r.order;
  const base = {
    ok: true,
    id: o.id,
    total: o.total,
    priceChanged: Boolean(o.priceMismatch),
    ...(r.claimToken ? { claimToken: r.claimToken } : {}),
  };
  if (r.paid) return json({ ...base, paid: true });

  return json({
    ...base,
    checkout: {
      key: rzpKeyId(),
      orderId: o.rzp.orderId,
      amount: o.rzp.amount,
      currency: "INR",
      prefill: { name: o.name, contact: `+91${o.phone}` },
    },
  });
});
