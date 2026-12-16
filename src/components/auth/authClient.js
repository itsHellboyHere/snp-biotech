"use client";

import { cleanItems } from "@/lib/shared/cartItems";

// Firebase SDK (~100KB) sirf tab load ho jab login sach mein chahiye — dheema net, sasta phone
const firebase = () => import("@/lib/firebase/client");
const firebaseReady = () =>
  Boolean(
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY &&
      process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN &&
      process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID &&
      process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  );

// =========================================================
// Browser → hamare /api routes. Har function { ok, ... } ya { ok:false, error } deta hai, throw nahi karta.
// =========================================================

export async function api(path, { method = "GET", body } = {}) {
  try {
    const r = await fetch(path, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
      credentials: "same-origin",
    });
    const data = await r.json().catch(() => ({}));
    return r.ok ? { ok: true, ...data } : { ok: false, error: data.error ?? `http_${r.status}`, ...data };
  } catch {
    return { ok: false, error: "network" };
  }
}

async function exchange(idToken, cart) {
  const r = await api("/api/auth/session", { method: "POST", body: { idToken, cart: cleanItems(cart) } });
  await (await firebase()).dropFirebaseSession(); // ab hamara cookie session hai — Firebase ka browser session nahi chahiye
  return r;
}

const firebaseError = (e) => {
  const code = e?.code ?? "";
  if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request" || code === "auth/user-cancelled")
    return "cancelled";
  if (code === "auth/network-request-failed") return "network";
  return "generic";
};

// { ok, user, isAdmin, cart } | { ok:false, error } | { redirecting:true }
export async function loginWithGoogle(localCart = []) {
  if (!firebaseReady()) return { ok: false, error: "not_configured" };
  try {
    const token = await (await firebase()).googleIdToken();
    if (!token) return { redirecting: true };
    return await exchange(token, localCart);
  } catch (e) {
    return { ok: false, error: firebaseError(e) };
  }
}

// Redirect wale login se wapas aaye? (page load pe ek baar) → result | null
export async function completeRedirectLogin(localCart = []) {
  // Redirect se lautne ka nishaan Firebase sessionStorage mein rakhta hai — wo na ho to SDK load hi mat karo
  if (!firebaseReady() || !hasPendingRedirect()) return null;
  try {
    const token = await (await firebase()).finishRedirect();
    return token ? await exchange(token, localCart) : null;
  } catch (e) {
    return { ok: false, error: firebaseError(e) };
  }
}

function hasPendingRedirect() {
  try {
    for (let i = 0; i < sessionStorage.length; i++) {
      if (sessionStorage.key(i)?.startsWith("firebase:pendingRedirect")) return true;
    }
  } catch {}
  return false;
}

export const fetchMe = () => api("/api/auth/me");
export const logout = (all = false) => api("/api/auth/logout", { method: "POST", body: { all } });
export const deleteAccount = () => api("/api/account/delete", { method: "POST", body: { confirm: "DELETE" } });
export const claimGuestOrder = (id, token) =>
  api(`/api/orders/${encodeURIComponent(id)}/claim`, { method: "POST", body: { token } });

// In-app browser → Chrome: cart server pe rakho, link mein ?cart=<token>
export async function linkWithCart(items, href = window.location.href) {
  const url = new URL(href);
  url.searchParams.delete("cart");
  const clean = cleanItems(items);
  if (clean.length) {
    const r = await api("/api/cart/transfer", { method: "POST", body: { items: clean } });
    if (r.ok) url.searchParams.set("cart", r.token);
  }
  return url.href;
}

// Chrome mein khula, link mein ?cart= hai? → items lo, URL saaf karo. items | null
export async function takeCartFromUrl() {
  const url = new URL(window.location.href);
  const token = url.searchParams.get("cart");
  if (!token) return null;
  url.searchParams.delete("cart");
  window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
  const r = await api(`/api/cart/transfer?t=${encodeURIComponent(token)}`);
  return r.ok ? cleanItems(r.items) : null;
}
