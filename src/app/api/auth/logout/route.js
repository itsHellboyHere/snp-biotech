// POST /api/auth/logout — body { all?: true } → "सभी फ़ोन से लॉगआउट"
import { endSession, endAllSessions, getSession } from "@/lib/server/session";
import { json, fail, sameOrigin, readJson, guard } from "@/lib/server/http";

export const POST = guard(async (request) => {
  if (!sameOrigin(request)) return fail("forbidden", 403);
  const { body, error } = await readJson(request, 1000);
  if (error) return error;
  if (body.all) {
    const s = await getSession();
    if (s) await endAllSessions(s.uid);
    else await endSession();
  } else {
    await endSession();
  }
  return json({ ok: true });
});
