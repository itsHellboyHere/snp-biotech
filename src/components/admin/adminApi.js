"use client";

import { api } from "@/components/auth/authClient";

// Demo mode (/admin?demo=1) — har admin API ko ?demo=1 (server DB nahi, memory ka nakli data deta hai)
let demo = false;
export const setAdminDemo = (on) => {
  demo = Boolean(on);
};
const d = (path) => (demo ? `${path}${path.includes("?") ? "&" : "?"}details=1` : path);

// Admin ke API — sab { ok, ... } | { ok:false, error } (throw nahi)
export const fetchAdminOrders = ({ from, to } = {}) => {
  const q = new URLSearchParams();
  if (from) q.set("from", String(from));
  if (to) q.set("to", String(to));
  const qs = q.toString();
  return api(d(`/api/admin/orders${qs ? `?${qs}` : ""}`), { timeout: 25_000 });
};
export const fetchAdminOrder = (id) => api(d(`/api/admin/orders/${encodeURIComponent(id)}`));
export const patchAdminOrder = (id, body) =>
  api(d(`/api/admin/orders/${encodeURIComponent(id)}`), { method: "PATCH", body });
export const createAdminOrder = (body) => api(d("/api/admin/orders"), { method: "POST", body, timeout: 30_000 });
export const fetchAdminPricing = () => api(d("/api/admin/pricing"));
export const saveAdminPricing = (body) => api(d("/api/admin/pricing"), { method: "PUT", body, timeout: 20_000 });
export const searchAdminCustomers = (q) => api(d(`/api/admin/customers?q=${encodeURIComponent(q)}`), { timeout: 12_000 });
