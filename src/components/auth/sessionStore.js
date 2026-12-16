"use client";

import { useSyncExternalStore } from "react";
import { fetchMe, logout as apiLogout } from "./authClient";

// =========================================================
// Login hai ya nahi — poori site ke liye ek chhota store (/api/auth/me se)
//   status: "loading" | "in" | "out"
// Login / logout ke baad refreshSession() — header, cart, account sab turant badal jaate hain.
// =========================================================

const EMPTY = Object.freeze({ status: "loading", user: null, isAdmin: false, addresses: [] });
let state = EMPTY;
let started = false;
const listeners = new Set();
const emit = () => listeners.forEach((l) => l());

export async function refreshSession() {
  const r = await fetchMe();
  state = Object.freeze(
    r.ok && r.user
      ? { status: "in", user: r.user, isAdmin: Boolean(r.isAdmin), addresses: r.addresses ?? [] }
      : { status: "out", user: null, isAdmin: false, addresses: [] },
  );
  emit();
  return state;
}

// Login ke turant baad (server ka jawab haath mein hai — dobara fetch nahi)
export function setSignedIn({ user, isAdmin }) {
  state = Object.freeze({ status: "in", user, isAdmin: Boolean(isAdmin), addresses: state.addresses });
  emit();
  refreshSession(); // saved pate bhi aa jaayein
}

export async function signOut(all = false) {
  await apiLogout(all);
  state = Object.freeze({ status: "out", user: null, isAdmin: false, addresses: [] });
  emit();
}

function subscribe(fn) {
  listeners.add(fn);
  if (!started) {
    started = true;
    refreshSession();
  }
  return () => listeners.delete(fn);
}

export function useSession() {
  return useSyncExternalStore(subscribe, () => state, () => EMPTY);
}
