import "server-only";
import { FieldValue } from "firebase-admin/firestore";
import { cleanPhone } from "@/components/checkout/checkoutModel";
import { db } from "./firebaseAdmin";
import { validateCustomer } from "./orders";

// =========================================================
// Profile — users/{uid}
//   name/photo/email: Google se (har login pe taaza) · displayName: grahak ne khud badla (Google na mitaye)
//   phone: WhatsApp number · addresses: [{name, phone, address{line, city, dist, state, pin}}] — pehla = default
//   Checkout ke order bhi pata yahin jodte hain (orders.js), max 5
// =========================================================

export const MAX_ADDRESSES = 5;
const tsMs = (t) => (t && typeof t.toMillis === "function" ? t.toMillis() : null);
const str = (v, max) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);

export function profileView(u = {}) {
  return {
    name: u.displayName || u.name || "",
    googleName: u.name || "",
    email: u.email || "",
    photo: u.photo || "",
    phone: u.phone || "",
    createdAt: tsMs(u.createdAt),
    addresses: Array.isArray(u.addresses) ? u.addresses.slice(0, MAX_ADDRESSES) : [],
  };
}

export async function readProfile(uid) {
  const snap = await db().collection("users").doc(uid).get();
  return snap.exists ? profileView(snap.data()) : null;
}

// { name?, phone? } — galti ho to { errors }
export function checkProfile(body) {
  const out = {};
  const errors = {};
  if (body?.name !== undefined) {
    out.displayName = str(body.name, 60);
    if (out.displayName.length < 2) errors.name = true;
  }
  if (body?.phone !== undefined) {
    out.phone = body.phone ? cleanPhone(body.phone) : "";
    if (out.phone && !/^[6-9]\d{9}$/.test(out.phone)) errors.phone = true;
  }
  if (!Object.keys(out).length) errors.empty = true;
  return Object.keys(errors).length ? { errors } : { data: out };
}

export async function updateProfile(uid, data) {
  const ref = db().collection("users").doc(uid);
  await ref.set({ ...data, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
  return profileView((await ref.get()).data());
}

// Poori list ek saath (jodna / badalna / hatana / default — sab browser ki list se). Har pata jaancha jaata hai.
export function checkAddresses(list) {
  if (!Array.isArray(list) || list.length > MAX_ADDRESSES) return { error: "too_many" };
  const clean = [];
  const errors = [];
  list.forEach((x, i) => {
    const v = validateCustomer({ name: x?.name, phone: x?.phone, address: x?.address });
    if (!v.ok) errors.push({ i, fields: v.errors });
    else clean.push({ name: v.data.name, phone: v.data.phone, address: v.data.address });
  });
  return errors.length ? { errors } : { data: clean };
}

export async function saveAddresses(uid, addresses) {
  const ref = db().collection("users").doc(uid);
  await ref.set({ addresses, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
  return addresses;
}
