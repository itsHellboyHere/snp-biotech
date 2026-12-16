import "server-only";
import { db } from "./firebaseAdmin";
import { normalizePricing } from "@/lib/shared/pricing";

// =========================================================
// Firestore config/pricing padhna — EK doc, isliye Spark plan pe sasta (har order 1 read, aur wo bhi cache se)
// =========================================================

export class PricingMissingError extends Error {
  constructor() {
    super("config/pricing doc nahi hai — `npm run db:seed-pricing -- --write` chalao");
    this.name = "PricingMissingError";
  }
}

let mem = null; // { at, value }

const withTimeout = (promise, ms) =>
  Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(Object.assign(new Error(`pricing: ${ms}ms mein jawab nahi`), { code: 4 })), ms),
    ),
  ]);

// maxAgeMs: itna purana memory wala chalega (order ke liye chhota). Galti → throw (guard 503 banata hai)
export async function loadPricing({ maxAgeMs = 15_000, timeoutMs = 6_000 } = {}) {
  if (mem && Date.now() - mem.at < maxAgeMs) return mem.value;
  const snap = await withTimeout(db().collection("config").doc("pricing").get(), timeoutMs);
  if (!snap.exists) throw new PricingMissingError();
  const value = normalizePricing(snap.data(), "db");
  if (value.missing.length)
    console.warn("[pricing] DB mein ye rate nahi/galat — beej wala lag raha:", value.missing.join(", "));
  mem = { at: Date.now(), value };
  return value;
}

// Admin ne rate badle → memory wala purana roop turant bhool jao (agla order naye rate pe)
export function forgetPricingCache() {
  mem = null;
}
