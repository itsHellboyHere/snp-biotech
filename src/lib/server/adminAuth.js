import "server-only";
import { db } from "./firebaseAdmin";
import { getSession } from "./session";
import { isAdminEmail } from "./admins";
import { fail } from "./http";

// =========================================================
// Har /api/admin route sabse pehle yahi bulata hai.
//   { admin: { uid, email, name } }  ya  { res }  (401 login nahi · 403 admin nahi) — res seedha lauta do
// Browser ka "isAdmin" sirf dikhane ke liye hai — asli jaanch yahin, har request pe.
// =========================================================

export async function requireAdmin() {
  const s = await getSession({ touch: true });
  if (!s) return { res: fail("login_required", 401) };
  const snap = await db().collection("users").doc(s.uid).get();
  const u = snap.data() ?? {};
  if (!(await isAdminEmail(u.email))) return { res: fail("forbidden", 403) };
  return { admin: { uid: s.uid, email: String(u.email ?? "").toLowerCase(), name: u.name ?? "" } };
}
