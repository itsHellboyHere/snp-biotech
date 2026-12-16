import "server-only";
import { createHmac, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { Timestamp, FieldValue } from "firebase-admin/firestore";
import { db } from "./firebaseAdmin";

// =========================================================
// Apna session (Firebase ka nahi): random id → httpOnly cookie, aur Firestore mein sessions/{hash}
//
// - Cookie mein sirf random id. DB mein us id ka HMAC (SESSION_SECRET se) — DB leak ho to bhi
//   koi cookie nahi bana sakta.
// - 30 din, sliding: roz pehli baar aane pe 30 din aage badh jaata hai.
// - Revocable: "लॉगआउट" = ek doc delete, "सभी फ़ोन से लॉगआउट" = us uid ke saare docs delete.
//
// Env: SESSION_SECRET = kam se kam 32 akshar ka random (Mac pe: openssl rand -base64 48)
// =========================================================

export const SESSION_COOKIE = "snp_sid";
const MAX_AGE_S = 30 * 24 * 60 * 60;
const SLIDE_AFTER_MS = 24 * 60 * 60 * 1000;
const SID_RE = /^[A-Za-z0-9_-]{43}$/; // 32 random bytes, base64url

let warned = false;
function secret() {
  const s = process.env.SESSION_SECRET;
  if (s && s.length >= 32) return s;
  if (process.env.NODE_ENV === "production") throw new Error("SESSION_SECRET (32+ akshar) set nahi hai");
  if (!warned) {
    warned = true;
    console.warn("[session] SESSION_SECRET nahi hai — sirf dev ke liye kachcha secret use ho raha hai");
  }
  return "dev-only-secret-do-not-use-in-production-000";
}

const docId = (sid) => createHmac("sha256", secret()).update(sid).digest("base64url");
const ref = (sid) => db().collection("sessions").doc(docId(sid));

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
  maxAge: MAX_AGE_S,
});

// Login ke baad (route handler mein hi bulao — cookie set hoti hai)
export async function startSession(uid, userAgent = "") {
  const sid = randomBytes(32).toString("base64url");
  const now = Date.now();
  await ref(sid).set({
    uid,
    ua: String(userAgent).slice(0, 200),
    createdAt: FieldValue.serverTimestamp(),
    lastSeenAt: Timestamp.fromMillis(now),
    expiresAt: Timestamp.fromMillis(now + MAX_AGE_S * 1000),
  });
  (await cookies()).set(SESSION_COOKIE, sid, cookieOptions());
  return sid;
}

// { uid, sid } ya null. touch=true sirf route handlers se (wahi cookie dobara set kar sakte hain).
export async function getSession({ touch = false } = {}) {
  const jar = await cookies();
  const sid = jar.get(SESSION_COOKIE)?.value;
  if (!sid || !SID_RE.test(sid)) return null;

  const snap = await ref(sid).get();
  if (!snap.exists) return null;
  const s = snap.data();
  const now = Date.now();
  if (!s.expiresAt || s.expiresAt.toMillis() <= now) {
    await snap.ref.delete().catch(() => {});
    return null;
  }
  if (touch && now - (s.lastSeenAt?.toMillis() ?? 0) > SLIDE_AFTER_MS) {
    await snap.ref
      .update({ lastSeenAt: Timestamp.fromMillis(now), expiresAt: Timestamp.fromMillis(now + MAX_AGE_S * 1000) })
      .catch(() => {});
    jar.set(SESSION_COOKIE, sid, cookieOptions());
  }
  return { uid: s.uid, sid };
}

export async function endSession() {
  const jar = await cookies();
  const sid = jar.get(SESSION_COOKIE)?.value;
  if (sid && SID_RE.test(sid)) await ref(sid).delete().catch(() => {});
  jar.delete(SESSION_COOKIE);
}

// "सभी फ़ोन से लॉगआउट"
export async function endAllSessions(uid) {
  const col = db().collection("sessions");
  for (;;) {
    const snap = await col.where("uid", "==", uid).limit(400).get();
    if (snap.empty) break;
    const batch = db().batch();
    snap.docs.forEach((d) => batch.delete(d.ref));
    await batch.commit();
    if (snap.size < 400) break;
  }
  (await cookies()).delete(SESSION_COOKIE);
}
