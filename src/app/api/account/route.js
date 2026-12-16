// =========================================================
// /api/account — login wale grahak ki profile
//   GET   → { ok, profile{name, googleName, email, photo, phone, createdAt, addresses} }
//   PATCH { name?, phone? } → { ok, profile }   (naam: Google wala nahi badalta, apna "displayName" banta hai)
// =========================================================

import { getSession } from "@/lib/server/session";
import { readProfile, checkProfile, updateProfile } from "@/lib/server/account";
import { limited } from "@/lib/server/rateLimit";
import { json, fail, sameOrigin, readJson, guard } from "@/lib/server/http";

export const GET = guard(async () => {
  const s = await getSession({ touch: true });
  if (!s) return fail("login_required", 401);
  const profile = await readProfile(s.uid);
  if (!profile) return fail("login_required", 401);
  return json({ ok: true, profile });
});

export const PATCH = guard(async (request) => {
  if (!sameOrigin(request)) return fail("forbidden", 403);
  const s = await getSession({ touch: true });
  if (!s) return fail("login_required", 401);
  if (limited("profile", s.uid, 30, 10 * 60 * 1000)) return fail("rate_limited", 429);
  const { body, error } = await readJson(request, 2000);
  if (error) return error;
  const c = checkProfile(body);
  if (c.errors) return fail("invalid", 422, { errors: c.errors });
  return json({ ok: true, profile: await updateProfile(s.uid, c.data) });
});
