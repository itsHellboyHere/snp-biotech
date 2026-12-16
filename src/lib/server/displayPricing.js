import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { SEED_PRICING } from "@/lib/shared/pricing";
import { loadPricing } from "./pricingDb";

// =========================================================
// Pages pe dikhane wale rate — DB se, cache mein (har minute taaza, 1 ghante tak purana chal jaaye).
// DB na mile (build machine pe net band / Firebase set nahi) → beej wale rate, aur log.
// Order ka total kabhi isse nahi — wo loadPricing() se seedha DB.
// =========================================================

export async function getDisplayPricing() {
  "use cache";
  cacheLife("minutes");
  cacheTag("pricing");
  try {
    return await loadPricing({ maxAgeMs: 0, timeoutMs: 5_000 });
  } catch (e) {
    console.warn("[pricing] DB se rate nahi aaye, beej wale dikha rahe:", e.message);
    return SEED_PRICING;
  }
}
