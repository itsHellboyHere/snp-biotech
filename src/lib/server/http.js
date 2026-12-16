import "server-only";
import { NextResponse } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { NotConfiguredError } from "./firebaseAdmin";

// =========================================================
// Route handlers ke chhote helpers: JSON jawab, same-origin jaanch, body padhna, IP
// =========================================================

export const json = (data, status = 200) =>
  NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });

export const fail = (error, status, extra) => json({ ok: false, error, ...extra }, status);

// Doosri website hamare API pe POST na kar sake (cookie SameSite=Lax ke upar ek aur deewar)
export function sameOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return true; // kuch purane Android browser POST pe origin nahi bhejte
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  try {
    return Boolean(host) && new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function readJson(request, maxBytes = 20_000) {
  const raw = await request.text();
  if (raw.length > maxBytes) return { error: fail("too_large", 413) };
  try {
    return { body: JSON.parse(raw || "{}") };
  } catch {
    return { error: fail("bad_json", 400) };
  }
}

export const clientIp = (request) =>
  (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "local";

// Firestore (gRPC) ke error: 14 UNAVAILABLE / 4 DEADLINE_EXCEEDED → db_unavailable · 8 RESOURCE_EXHAUSTED (Spark ka din ka quota) → db_busy
function dbErrorCode(e) {
  const c = e?.code;
  if (c === 14 || c === 4 || c === "unavailable" || c === "deadline-exceeded") return "db_unavailable";
  if (c === 8 || c === "resource-exhausted") return "db_busy";
  return null;
}

// Har route isi se lipta hai: Firebase set nahi → 503 (crash nahi), baaki error → 500 + log
export function guard(handler) {
  return async (request, ctx) => {
    try {
      return await handler(request, ctx);
    } catch (e) {
      unstable_rethrow(e); // Next ke apne signals (prerender, redirect…) Next ko hi wapas
      if (e instanceof NotConfiguredError) {
        console.error("[api]", e.message);
        return fail("not_configured", 503);
      }
      if (e?.name === "PricingMissingError") {
        console.error("[api]", e.message);
        return fail("pricing_missing", 503);
      }
      const db = dbErrorCode(e);
      if (db) {
        console.error("[api] firestore", e.code, e.message);
        return fail(db, 503, { retry: true });
      }
      console.error("[api]", e);
      return fail("server_error", 500);
    }
  };
}
