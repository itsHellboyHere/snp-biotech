// =========================================================
// POST /api/account/delete { confirm: "DELETE" } — "मेरा खाता हटाएँ" (DPDP)
// Hatata hai: users doc (naam, email, saved pate), cart, saare sessions, Firebase Auth user.
// Orders business ka hisaab hain (GST/rasid) — rehte hain, par account se alag (uid = null).
// =========================================================

import { FieldValue } from "firebase-admin/firestore";
import { adminAuth, db } from "@/lib/server/firebaseAdmin";
import { getSession, endAllSessions } from "@/lib/server/session";
import { json, fail, sameOrigin, readJson, guard } from "@/lib/server/http";

export const POST = guard(async (request) => {
  if (!sameOrigin(request)) return fail("forbidden", 403);
  const s = await getSession();
  if (!s) return fail("login_required", 401);
  const { body, error } = await readJson(request, 1000);
  if (error) return error;
  if (body.confirm !== "DELETE") return fail("confirm_required", 400);

  const store = db();
  const orders = await store.collection("orders").where("uid", "==", s.uid).get();
  const batch = store.batch();
  orders.docs.forEach((d) => batch.update(d.ref, { uid: null, accountDeleted: true, updatedAt: FieldValue.serverTimestamp() }));
  batch.delete(store.collection("users").doc(s.uid));
  batch.delete(store.collection("carts").doc(s.uid));
  await batch.commit();

  await endAllSessions(s.uid);
  await adminAuth().deleteUser(s.uid).catch((e) => console.warn("[account] auth user delete:", e.code));
  return json({ ok: true });
});
