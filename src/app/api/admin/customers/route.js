// =========================================================
// GET /api/admin/customers?q=ramesh  (ya 98765…, ya email)
//   → { ok, customers: [{ id, uid|null, name, email, phone, addresses[], orders, last }] }
// Sirf admin. "नया ऑर्डर" mein purana grahak chunne ke liye.
// =========================================================

import { requireAdmin } from "@/lib/server/adminAuth";
import { searchCustomers, matchCustomers } from "@/lib/server/adminCustomers";
import { isDemo, demoStore } from "@/lib/server/adminDemo";
import { json, guard } from "@/lib/server/http";

export const GET = guard(async (request) => {
  const { admin, res } = await requireAdmin();
  if (!admin) return res;
  const q = (new URL(request.url).searchParams.get("q") ?? "").slice(0, 60);
  if (isDemo(request)) {
    const { users, orders } = demoStore();
    return json({ ok: true, demo: true, customers: matchCustomers(users, orders, q) });
  }
  return json({ ok: true, customers: await searchCustomers(q) });
});
