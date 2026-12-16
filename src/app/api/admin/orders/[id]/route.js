// =========================================================
// GET   /api/admin/orders/[id]  — poora order (pata, items, payment, history)
// PATCH /api/admin/orders/[id]  — { action: verify|unverify|stage|charge|courier|note, ... }
// =========================================================

import { ORDER_ID_RE } from "@/lib/server/orders";
import { db } from "@/lib/server/firebaseAdmin";
import { requireAdmin } from "@/lib/server/adminAuth";
import { adminDetail, updateOrder } from "@/lib/server/adminOrders";
import { isDemo, demoStore, demoUpdate } from "@/lib/server/adminDemo";
import { json, fail, sameOrigin, readJson, guard } from "@/lib/server/http";

const ID_OK = (id) => ORDER_ID_RE.test(id) || /^SNP-\d{4}-[A-Z0-9]{6}$/.test(id);

export const GET = guard(async (request, { params }) => {
  const { admin, res } = await requireAdmin();
  if (!admin) return res;
  const { id } = await params;
  if (!ID_OK(id)) return fail("not_found", 404);
  if (isDemo(request)) {
    const o = demoStore().byId.get(id);
    return o ? json({ ok: true, demo: true, order: adminDetail(o) }) : fail("not_found", 404);
  }
  const snap = await db().collection("orders").doc(id).get();
  if (!snap.exists) return fail("not_found", 404);
  return json({ ok: true, order: adminDetail(snap.data()) });
});

export const PATCH = guard(async (request, { params }) => {
  if (!sameOrigin(request)) return fail("forbidden", 403);
  const { admin, res } = await requireAdmin();
  if (!admin) return res;
  const { id } = await params;
  if (!ID_OK(id)) return fail("not_found", 404);
  const { body, error } = await readJson(request);
  if (error) return error;
  if (isDemo(request)) {
    const d = demoUpdate(id, body, admin); // sirf memory
    if (d.error === "not_found") return fail("not_found", 404);
    if (d.error) return fail(d.error, 422);
    return json({ ok: true, demo: true, order: adminDetail(d.order) });
  }
  const r = await updateOrder(id, body, admin);
  if (r.error === "not_found") return fail("not_found", 404);
  if (r.error) return fail(r.error, 422);
  // History asli (serverTimestamp wali) — dobara padh ke bhejo
  const snap = await db().collection("orders").doc(id).get();
  return json({ ok: true, order: adminDetail(snap.data()) });
});
