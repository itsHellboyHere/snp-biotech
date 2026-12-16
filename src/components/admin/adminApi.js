"use client";

import { api } from "@/components/auth/authClient";

// Admin ke API — sab { ok, ... } | { ok:false, error } (throw nahi)
export const fetchAdminOrders = () => api("/api/admin/orders", { timeout: 20_000 });
export const fetchAdminOrder = (id) => api(`/api/admin/orders/${encodeURIComponent(id)}`);
export const patchAdminOrder = (id, body) =>
  api(`/api/admin/orders/${encodeURIComponent(id)}`, { method: "PATCH", body });
export const createAdminOrder = (body) => api("/api/admin/orders", { method: "POST", body, timeout: 30_000 });
export const fetchAdminPricing = () => api("/api/admin/pricing");
export const saveAdminPricing = (body) => api("/api/admin/pricing", { method: "PUT", body, timeout: 20_000 });
export const searchAdminCustomers = (q) => api(`/api/admin/customers?q=${encodeURIComponent(q)}`, { timeout: 12_000 });
