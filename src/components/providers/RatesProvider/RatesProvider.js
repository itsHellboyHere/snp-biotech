"use client";

import { applyPricing } from "@/lib/shared/pricing";

// Server ne DB se rate diye → browser ke data mein bhar do, BACCHON ke render se pehle.
// (applyPricing ek hi rate pe dobara kuch nahi karta — isliye render mein chalana surakshit)
export default function RatesProvider({ pricing, children }) {
  applyPricing(pricing);
  return children;
}
