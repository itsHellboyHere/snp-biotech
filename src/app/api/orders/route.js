// =========================================================
// /api/orders
//   POST — naya order (login ya bina login). Firestore = ASLI, Google Sheet = copy (jawab ke baad, after())
//     body: { id?: "SNP-DDMM-XXXXXX", key?, items[{plantId, qty}], name, phone,
//             address{line, city, dist, state, pin}, note, clientTotal, lang, utr?, shot?(jpeg base64), turnstileToken? }
//     → { ok, order, duplicate, priceChanged, claimToken? }   (total SERVER ka, DB ke rate se)
//   GET — login wale ke saare orders → { ok, orders }
// =========================================================

import { getSession } from "@/lib/server/session";
import { createOrder, validateCustomer, publicOrder, ordersOfUser } from "@/lib/server/orders";
import { turnstileOk } from "@/lib/server/turnstile";
import { limited } from "@/lib/server/rateLimit";
import { after } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { db } from "@/lib/server/firebaseAdmin";
import { postOrderToSheet } from "@/lib/server/sheet";
import { json, fail, sameOrigin, readJson, clientIp, guard } from "@/lib/server/http";

const MAX_SHOT = 1_500_000; // base64 (~1.1MB jpeg) — browser pehle hi chhota karta hai
const B64_RE = /^[A-Za-z0-9+/=]+$/;

export const POST = guard(async (request) => {
  if (!sameOrigin(request)) return fail("forbidden", 403);
  const ip = clientIp(request);
  // Mobile net pe bahut log ek hi IP (CGNAT) — isliye dheela; ek order 2-3 baar bhi aata hai (screenshot baad mein)
  if (limited("order", ip, 40, 60 * 60 * 1000)) return fail("rate_limited", 429);

  const { body, error } = await readJson(request, 2_000_000);
  if (error) return error;

  // Bot ka jaal (chhupa field bhara) — "ho gaya" bolo, kuch mat likho
  if (typeof body.fax_ref === "string" && body.fax_ref.trim()) return json({ ok: true, bot: true });

  const shot = typeof body.shot === "string" && body.shot.length <= MAX_SHOT && B64_RE.test(body.shot) ? body.shot : "";
  const utr = typeof body.utr === "string" ? body.utr.replace(/\D/g, "").slice(0, 12) : "";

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
    id: body.id,
    utr,
    hasShot: Boolean(shot),
  });
  if (r.error === "empty") return fail("empty", 422);
  if (r.error === "id_taken") return fail("id_taken", 409);

  // Sheet mein copy — customer ko intezaar nahi; nateeja order doc mein (baad mein dobara bhejne ke liye)
  const order = r.order;
  after(async () => {
    const res = await postOrderToSheet(order, { utr, shot });
    if (!res.ok) console.error(`[orders] ${order.id}: Sheet copy nahi gayi —`, res.error);
    await db()
      .collection("orders")
      .doc(order.id)
      .update({ sheet: { ok: res.ok, error: res.error ?? null, at: FieldValue.serverTimestamp() } })
      .catch((e) => console.error(`[orders] ${order.id}: sheet status nahi likha —`, e.message));
  });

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
