"use client";

import { useSyncExternalStore } from "react";
import { getOrderItems, replaceItems } from "@/components/plants/orderStore";
import { cleanLines, mergeLines, linesSignature } from "@/lib/shared/cartLines";
import { toastError } from "@/components/feedback/apiErrors";
import { fetchCart, saveCart } from "./authClient";

// =========================================================
// Cart ka sync engine — login wale ke liye DB (Firestore carts/{uid}) hi ASLI cart hai.
//   Phone ki list ("मेरी सूची") bas tez copy: + / − turant dikhe, 0.7s baad DB mein likha jaaye.
//
//   status: "local"   — login nahi, cart sirf is phone pe
//           "loading" — DB se cart aa raha (cart page grey skeleton dikhata hai)
//           "ready"   — DB se mila hua
//           "error"   — DB se nahi aa paaya (retry button)
//   saving: DB mein likh raha · error: aakhri galti
//
// Net gaya aur badlaav DB tak nahi pahuncha → localStorage mein "dirty" nishaan.
// Agli baar page khule to DB wala cart is phone ke badlaav ke saath MILAYA jaata hai (kuch nahi khota).
// =========================================================

const DIRTY_KEY = "snp:cart-dirty";
const PUSH_DELAY = 700;

const EMPTY = Object.freeze({ status: "local", saving: false, error: null });
let state = EMPTY;
let synced = null; // DB mein abhi kya hai (signature)
let timer = null;
let seq = 0;
const listeners = new Set();
const set = (patch) => {
  state = Object.freeze({ ...state, ...patch });
  listeners.forEach((l) => l());
};

function setDirty(on) {
  try {
    if (on) localStorage.setItem(DIRTY_KEY, "1");
    else localStorage.removeItem(DIRTY_KEY);
  } catch {}
}
function isDirty() {
  try {
    return localStorage.getItem(DIRTY_KEY) === "1";
  } catch {
    return false;
  }
}

const hasPending = () => timer != null || (synced != null && linesSignature(getOrderItems()) !== synced);

// DB se cart lao. silent = peeche se (tab pe wapas aaye) — skeleton/toast nahi, aur adhoore badlaav pe nahi
export async function loadServerCart({ silent = false } = {}) {
  if (silent && (state.status !== "ready" || hasPending())) return;
  const my = ++seq;
  if (!silent) set({ status: "loading", error: null });
  const before = linesSignature(getOrderItems());
  const r = await fetchCart();
  if (my !== seq) return; // beech mein logout / naya load
  if (!r.ok) {
    if (r.error === "login_required") return; // sessionStore sambhaal leta hai
    if (silent) return;
    set({ status: "error", error: r.error });
    if (r.error !== "offline") toastError(r, { id: "cart", retry: () => loadServerCart() });
    return;
  }
  const server = cleanLines(r.lines);
  const local = getOrderItems();
  synced = linesSignature(server);
  // Is phone pe kuch aisa hai jo DB tak nahi pahuncha (fetch ke beech badla / pichli baar net gaya) → milao
  const keepLocal = isDirty() || linesSignature(local) !== before;
  replaceItems(keepLocal ? mergeLines(server, local) : server);
  set({ status: "ready", error: null });
  schedulePush(0);
}

// Login ke turant baad: server ne mila hua cart de diya — dobara fetch nahi
export function adoptServerCart(lines) {
  seq++;
  clearTimeout(timer);
  timer = null;
  const clean = cleanLines(lines);
  synced = linesSignature(clean);
  replaceItems(clean);
  setDirty(false);
  set({ status: "ready", saving: false, error: null });
}

export function schedulePush(delay = PUSH_DELAY) {
  if (state.status !== "ready") return;
  if (linesSignature(getOrderItems()) === synced) {
    setDirty(false);
    return;
  }
  setDirty(true);
  clearTimeout(timer);
  timer = setTimeout(push, delay);
}

async function push() {
  timer = null;
  if (state.status !== "ready") return;
  const lines = cleanLines(getOrderItems());
  const sig = linesSignature(lines);
  if (sig === synced) return setDirty(false);
  const my = seq;
  set({ saving: true });
  const r = await saveCart(lines);
  if (my !== seq) return;
  if (r.ok) {
    synced = sig;
    set({ saving: false, error: null });
    if (linesSignature(getOrderItems()) !== synced) schedulePush();
    else setDirty(false);
    return;
  }
  set({ saving: false, error: r.error });
  // net band → AppToaster pehle hi bata raha hai; net aate hi "online" pe dobara bhejte hain
  if (r.error !== "offline" && r.error !== "login_required")
    toastError(r, { id: "cart-save", retry: () => schedulePush(0) });
}

// Logout / login nahi — sync band, cart sirf phone pe
export function resetCartSync() {
  seq++;
  clearTimeout(timer);
  timer = null;
  synced = null;
  setDirty(false);
  set(EMPTY);
}

export const getCartSync = () => state;

function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function useCartSync() {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => EMPTY,
  );
}
