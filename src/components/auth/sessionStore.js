"use client";

import { useSyncExternalStore } from "react";
import { toast } from "sonner";
import { clearOrder } from "@/components/plants/orderStore";
import { fetchMe, logout as apiLogout } from "./authClient";
import { resetCartSync } from "./cartSync";
import { resetAccount } from "@/components/account/ordersStore";
import { errorText } from "@/components/feedback/apiErrors";

// =========================================================
// Login hai ya nahi — poori site ke liye ek chhota store (/api/auth/me se)
//   status: "loading" | "in" | "out" | "error"
//   "error" = pata hi nahi chal paaya (net/server) — logout NAHI maana jaata; retry() se dobara
// Login / logout ke baad header, cart, account sab turant badal jaate hain.
// =========================================================

const EMPTY = Object.freeze({
  status: "loading",
  user: null,
  isAdmin: false,
  addresses: [],
  error: null,
});
const OUT = Object.freeze({
  status: "out",
  user: null,
  isAdmin: false,
  addresses: [],
  error: null,
});
let state = EMPTY;
let started = false;
let inflight = null;
const listeners = new Set();
const set = (next) => {
  state = Object.freeze(next);
  listeners.forEach((l) => l());
};

export function refreshSession() {
  if (inflight) return inflight;
  inflight = fetchMe()
    .then((r) => {
      if (r.ok) {
        set(
          r.user
            ? {
                status: "in",
                user: r.user,
                isAdmin: Boolean(r.isAdmin),
                addresses: r.addresses ?? [],
                error: null,
              }
            : OUT,
        );
      } else if (r.error === "not_configured") {
        set(OUT); // login abhi chalu hi nahi — site bina login chalti rahe
      } else if (state.status === "in") {
        // pehle se login tha, abhi net gaya — user ko bahar mat phenko
      } else {
        set({ ...EMPTY, status: "error", error: r.error });
      }
      return state;
    })
    .finally(() => {
      inflight = null;
    });
  return inflight;
}

// Pehle sync band, PHIR phone ka cart saaf — warna khaali cart DB mein likh ke asli cart mit jaata
function dropLocal() {
  resetCartSync();
  clearOrder();
  resetAccount(); // pichhle user ke orders/profile memory se bhi
}

// Login ke turant baad (server ka jawab haath mein hai — dobara fetch nahi)
export function setSignedIn({ user, isAdmin }) {
  resetAccount(); // naya login — purane orders na dikhein
  set({
    status: "in",
    user,
    isAdmin: Boolean(isAdmin),
    addresses: state.addresses,
    error: null,
  });
  refreshSession(); // saved pate bhi aa jaayein
}

// Profile page se naam/phone/pate badle → header, checkout sab turant naya dekhein (dobara fetch nahi)
export function patchSession({ user, addresses }) {
  if (state.status !== "in") return;
  set({
    ...state,
    user: user ? { ...state.user, ...user } : state.user,
    addresses: addresses ?? state.addresses,
  });
}

// { ok } | { ok:false, error } — fail hua to login bana rehta hai (bataya jaata hai, chupchaap nahi)
export async function signOut(all = false) {
  const r = await apiLogout(all);
  if (!r.ok && r.error !== "login_required") return r;
  dropLocal(); // Flipkart jaisa: logout = is phone se cart saaf (shared phone pe agla aadmi na dekhe). DB mein cart rehta hai.
  set(OUT);
  return { ok: true };
}

// Account mita diya — session server pe pehle hi khatam
export function forgetUser() {
  dropLocal();
  set(OUT);
}

function onExpired() {
  if (state.status !== "in") return;
  dropLocal();
  set(OUT);
  const { title, sub } = errorText("login_required");
  toast.warning(title, { id: "session", description: sub });
}

function subscribe(fn) {
  listeners.add(fn);
  if (!started && typeof window !== "undefined") {
    started = true;
    window.addEventListener("snp:session-expired", onExpired);
    // net wapas aaya aur pehle pata nahi chala tha → dobara poocho
    window.addEventListener("online", () => state.status === "error" && refreshSession());
    refreshSession();
  }
  return () => listeners.delete(fn);
}

export function useSession() {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => EMPTY,
  );
}
