"use client";

import { cleanLines } from "@/lib/shared/cartLines";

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
// Browser → hamare /api routes. Har function { ok, ... } ya { ok:false, error, status } deta hai, throw nahi karta.
//   error: "offline" | "network" | "timeout" | server ka code (db_unavailable, login_required…) | "http_502"…
// Login wale ka session server pe khatam (401 login_required) → "snp:session-expired" event (sessionStore sunta hai)
// =========================================================

const TIMEOUT_MS = 15_000; // dheema 2G/3G bhi — par anant intezaar nahi

export async function api(path, { method = "GET", body, timeout = TIMEOUT_MS } = {}) {
  if (typeof navigator !== "undefined" && navigator.onLine === false) return { ok: false, error: "offline", status: 0 };
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeout);
  try {
    const r = await fetch(path, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
      credentials: "same-origin",
      signal: ctrl.signal,
    });
    const data = await r.json().catch(() => ({}));
    if (r.ok) return { ok: true, status: r.status, ...data };
    const error = data.error ?? `http_${r.status}`;
    if (error === "login_required" && typeof window !== "undefined")
      window.dispatchEvent(new Event("snp:session-expired"));
    return { ...data, ok: false, error, status: r.status };
  } catch (e) {
    return {
      ok: false,
      error: e?.name === "AbortError" ? "timeout" : "network",
      status: 0,
    };
  } finally {
    clearTimeout(timer);
  }
}

async function exchange(idToken, cart) {
  const r = await api("/api/auth/session", {
    method: "POST",
    body: { idToken, cart: cleanLines(cart) },
  });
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
// onToken: Google ne "haan" bol diya (popup band) — ab server pe session ban raha hai → UI "लॉगिन हो रहा है…"
export async function loginWithGoogle(localCart = [], { onToken } = {}) {
  if (!firebaseReady()) return { ok: false, error: "not_configured" };
  try {
    const token = await (await firebase()).googleIdToken();
    if (!token) return { redirecting: true };
    onToken?.();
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

export function hasPendingRedirect() {
  try {
    for (let i = 0; i < sessionStorage.length; i++) {
      if (sessionStorage.key(i)?.startsWith("firebase:pendingRedirect")) return true;
    }
  } catch {}
  return false;
}

export const fetchMe = () => api("/api/auth/me");
export const fetchCart = () => api("/api/cart");
export const saveCart = (lines) => api("/api/cart", { method: "PUT", body: { lines: cleanLines(lines) } });
export const fetchOrders = () => api("/api/orders");
export const fetchProfile = () => api("/api/account");
export const saveProfile = (patch) => api("/api/account", { method: "PATCH", body: patch });
export const saveAddresses = (addresses) => api("/api/account/addresses", { method: "PUT", body: { addresses } });
export const logout = (all = false) => api("/api/auth/logout", { method: "POST", body: { all } });
export const deleteAccount = () => api("/api/account/delete", { method: "POST", body: { confirm: "DELETE" } });
export const claimGuestOrder = (id, token) =>
  api(`/api/orders/${encodeURIComponent(id)}/claim`, {
    method: "POST",
    body: { token },
  });

// In-app browser → Chrome: cart server pe rakho, link mein ?cart=<token>
export async function linkWithCart(items, href = window.location.href) {
  const url = new URL(href);
  url.searchParams.delete("cart");
  const clean = cleanLines(items);
  if (clean.length) {
    const r = await api("/api/cart/transfer", {
      method: "POST",
      body: { lines: clean },
    });
    if (r.ok) url.searchParams.set("cart", r.token);
  }
  return url.href;
}

// Chrome mein khula, link mein ?cart= hai? → lines lo, URL saaf karo. lines | null
export async function takeCartFromUrl() {
  const url = new URL(window.location.href);
  const token = url.searchParams.get("cart");
  if (!token) return null;
  url.searchParams.delete("cart");
  window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
  const r = await api(`/api/cart/transfer?t=${encodeURIComponent(token)}`);
  return r.ok ? cleanLines(r.lines) : null;
}
