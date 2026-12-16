import "server-only";
import { db } from "./firebaseAdmin";

// =========================================================
// Admin kaun hai: ADMIN_EMAILS env (comma se alag) ya Firestore admins/{email} doc.
//   ADMIN_EMAILS=paji@gmail.com,vishal@gmail.com
// Customer ka login aur admin ka login ek hi Google sign-in hai — farak sirf is list se.
// =========================================================

const envList = () =>
  (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

export async function isAdminEmail(email) {
  const e = String(email ?? "").trim().toLowerCase();
  if (!e) return false;
  if (envList().includes(e)) return true;
  const snap = await db().collection("admins").doc(e).get();
  return snap.exists;
}
