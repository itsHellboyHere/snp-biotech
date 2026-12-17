"use client";

import { api } from "@/components/auth/authClient";

// =========================================================
// Browser ki taraf Razorpay — script load, Idempotency-Key, create / verify / failed
// Secret kabhi browser mein nahi: yahan sirf key_id (server deta hai) aur Razorpay ka order_id.
// =========================================================

const SCRIPT = "https://checkout.razorpay.com/v1/checkout.js";
const NONCE_KEY = "snp:pay-nonce";

let loading = null;
export function loadRazorpay() {
  if (typeof window === "undefined") return Promise.reject(new Error("ssr"));
  if (window.Razorpay) return Promise.resolve(window.Razorpay);
  if (loading) return loading;
  loading = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = SCRIPT;
    s.async = true;
    const timer = setTimeout(() => {
      loading = null;
      reject(new Error("script_timeout"));
    }, 20_000);
    s.onload = () => {
      clearTimeout(timer);
      if (window.Razorpay) resolve(window.Razorpay);
      else {
        loading = null;
        reject(new Error("script_broken"));
      }
    };
    s.onerror = () => {
      clearTimeout(timer);
      loading = null;
      s.remove();
      reject(new Error("script_failed"));
    };
    document.head.appendChild(s);
  });
  return loading;
}

// Ek "koshish" ka nonce: pay ho gaya → naya (agli baar wahi tokri ho to bhi naya order)
function nonce() {
  try {
    let n = sessionStorage.getItem(NONCE_KEY);
    if (!n) {
      const u = new Uint8Array(12);
      crypto.getRandomValues(u);
      n = Array.from(u, (x) => x.toString(16).padStart(2, "0")).join("");
      sessionStorage.setItem(NONCE_KEY, n);
    }
    return n;
  } catch {
    return "x";
  }
}
export function resetPayNonce() {
  try {
    sessionStorage.removeItem(NONCE_KEY);
  } catch {}
}

// Wahi tokri + wahi pata (isi koshish mein) = wahi key → server wahi order / wahi Razorpay order lautaata hai
export async function idemKey(body) {
  const s = JSON.stringify([nonce(), body.items, body.phone, body.address, body.name]);
  try {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
    return btoa(String.fromCharCode(...new Uint8Array(buf)))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
  } catch {
    let h = 5381;
    for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return `k${(h >>> 0).toString(36)}${nonce()}`.slice(0, 64).padEnd(16, "0");
  }
}

export async function createPayment(body) {
  const key = await idemKey(body);
  if (typeof navigator !== "undefined" && navigator.onLine === false) return { ok: false, error: "offline" };
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 25_000);
    const r = await fetch("/api/pay/create", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Idempotency-Key": key },
      body: JSON.stringify(body),
      cache: "no-store",
      credentials: "same-origin",
      signal: ctrl.signal,
    }).finally(() => clearTimeout(timer));
    const data = await r.json().catch(() => ({}));
    return r.ok ? { ok: true, ...data } : { ...data, ok: false, error: data.error ?? `http_${r.status}` };
  } catch (e) {
    return {
      ok: false,
      error: e?.name === "AbortError" ? "timeout" : "network",
    };
  }
}

export const verifyPayment = (body) => api("/api/pay/verify", { method: "POST", body, timeout: 20_000 });
export const reportFailure = (body) => api("/api/pay/failed", { method: "POST", body }).catch(() => {});
export const fetchOrderStatus = (id) => api(`/api/orders/${encodeURIComponent(id)}/status`);
