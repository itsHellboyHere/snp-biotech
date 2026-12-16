// GET /api/auth/me — kaun login hai? { ok, user|null, isAdmin, addresses }
import { db } from "@/lib/server/firebaseAdmin";
import { getSession } from "@/lib/server/session";
import { isAdminEmail } from "@/lib/server/admins";
import { json, guard } from "@/lib/server/http";

export const GET = guard(async () => {
  const s = await getSession({ touch: true });
  if (!s) return json({ ok: true, user: null, isAdmin: false, addresses: [] });
  const snap = await db().collection("users").doc(s.uid).get();
  const u = snap.data() ?? {};
  return json({
    ok: true,
    user: { name: u.displayName || u.name || "", email: u.email ?? "", photo: u.photo ?? "", phone: u.phone ?? "" },
    isAdmin: await isAdminEmail(u.email),
    addresses: Array.isArray(u.addresses) ? u.addresses : [],
  });
});
