// =========================================================
// POST /api/auth/session — Google sign-in ke baad: Firebase ID token → hamara httpOnly session cookie
// body: { idToken, cart?: [{id, variety, qty}] }  → { ok, user, isAdmin, cart }  (cart = server pe mila hua asli cart)
// =========================================================

import { FieldValue } from "firebase-admin/firestore";
import { adminAuth, db } from "@/lib/server/firebaseAdmin";
import { startSession } from "@/lib/server/session";
import { mergeCart } from "@/lib/server/cart";
import { isAdminEmail } from "@/lib/server/admins";
import { limited } from "@/lib/server/rateLimit";
import { json, fail, sameOrigin, readJson, clientIp, guard } from "@/lib/server/http";

const MAX_TOKEN_AGE_S = 5 * 60; // purana / chura hua token dobara na chale

export const POST = guard(async (request) => {
  if (!sameOrigin(request)) return fail("forbidden", 403);
  if (limited("login", clientIp(request), 20, 10 * 60 * 1000)) return fail("rate_limited", 429);

  const { body, error } = await readJson(request);
  if (error) return error;
  if (typeof body.idToken !== "string" || body.idToken.length > 5000) return fail("bad_token", 400);

  const auth = adminAuth(); // env nahi → guard 503 deta hai (bad_token nahi)
  let t;
  try {
    t = await auth.verifyIdToken(body.idToken, true);
  } catch {
    return fail("bad_token", 401);
  }
  if (t.firebase?.sign_in_provider !== "google.com" || !t.email || t.email_verified !== true) return fail("bad_token", 401);
  if (Date.now() / 1000 - t.auth_time > MAX_TOKEN_AGE_S) return fail("stale_token", 401);

  const store = db();
  const userRef = store.collection("users").doc(t.uid);
  await store.runTransaction(async (tx) => {
    const snap = await tx.get(userRef);
    tx.set(
      userRef,
      {
        email: t.email.toLowerCase(),
        name: String(t.name ?? "").slice(0, 80),
        photo: String(t.picture ?? "").slice(0, 500),
        lastLoginAt: FieldValue.serverTimestamp(),
        ...(snap.exists ? {} : { createdAt: FieldValue.serverTimestamp(), addresses: [] }),
      },
      { merge: true },
    );
  });

  const [cart, isAdmin] = await Promise.all([mergeCart(t.uid, body.cart), isAdminEmail(t.email)]);
  await startSession(t.uid, request.headers.get("user-agent") ?? "");

  return json({ ok: true, user: { name: t.name ?? "", email: t.email, photo: t.picture ?? "" }, isAdmin, cart });
});
