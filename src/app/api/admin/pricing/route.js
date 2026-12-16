// =========================================================
// GET /api/admin/pricing — DB ke rate + form ka dhaancha
// PUT /api/admin/pricing — naye rate (poora roop). Galat ank → 422 { bad: [...] }
//   Save hote hi: site ka cache ("pricing" tag) + server memory dono turant naye
// =========================================================

import { revalidateTag } from "next/cache";
import { requireAdmin } from "@/lib/server/adminAuth";
import { readPricing, checkPricing, savePricing } from "@/lib/server/adminPricing";
import { forgetPricingCache } from "@/lib/server/pricingDb";
import { isDemo } from "@/lib/server/adminDemo";
import { json, fail, sameOrigin, readJson, guard } from "@/lib/server/http";

export const GET = guard(async () => {
  const { admin, res } = await requireAdmin();
  if (!admin) return res;
  return json({ ok: true, ...(await readPricing()) });
});

export const PUT = guard(async (request) => {
  if (!sameOrigin(request)) return fail("forbidden", 403);
  const { admin, res } = await requireAdmin();
  if (!admin) return res;
  if (isDemo(request)) return fail("demo_mode", 409); // demo mein asli rate nahi badalte
  const { body, error } = await readJson(request, 60_000);
  if (error) return error;
  const c = checkPricing(body);
  if (!c.ok) return fail("invalid", 422, { bad: c.bad });
  const { version } = await savePricing(c.data, admin);
  forgetPricingCache();
  revalidateTag("pricing", { expire: 0 });
  return json({ ok: true, version, warn: c.warn });
});
