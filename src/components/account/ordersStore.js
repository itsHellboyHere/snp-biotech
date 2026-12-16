"use client";

import { useSyncExternalStore } from "react";
import { fetchOrders, fetchProfile } from "@/components/auth/authClient";

// =========================================================
// Mere orders + profile — ek chhota store. /account aur /account/orders dono yahi padhte hain,
// to page badalne pe dobara fetch nahi (bas 60 sec purana ho to chupchaap taaza).
//   orders: null = aa rahe · [] = koi nahi        error: "db_unavailable"… (khaali list NAHI)
//   profile: null = abhi nahi aaya (session wala naam/email kaam chalata hai)
// Logout / dusra user → reset()
// =========================================================

const STALE_MS = 60_000;
const EMPTY = Object.freeze({ orders: null, error: null, profile: null, at: 0 });

let state = EMPTY;
let inflight = null;
const listeners = new Set();
const set = (patch) => {
  state = Object.freeze({ ...state, ...patch });
  listeners.forEach((l) => l());
};

export function loadAccount({ force = false } = {}) {
  if (inflight) return inflight;
  if (!force && state.orders && Date.now() - state.at < STALE_MS) return Promise.resolve(state);
  if (force || state.error) set({ error: null, ...(state.error ? { orders: null } : {}) });
  inflight = Promise.all([fetchOrders(), fetchProfile()])
    .then(([o, p]) => {
      if (o.ok) set({ orders: o.orders ?? [], error: null, at: Date.now() });
      else if (o.error !== "login_required") set({ error: o.error, orders: state.orders });
      if (p.ok) set({ profile: p.profile });
      return state;
    })
    .finally(() => {
      inflight = null;
    });
  return inflight;
}

// Profile badla (naam/phone) → yahan bhi
export function setProfile(profile) {
  set({ profile: state.profile ? { ...state.profile, ...profile } : profile });
}

export function resetAccount() {
  state = EMPTY;
  listeners.forEach((l) => l());
}

export function useAccount() {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => state,
    () => EMPTY,
  );
}
