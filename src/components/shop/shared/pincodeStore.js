"use client";

import { useSyncExternalStore } from "react";

// Delivery pincode — browser mein yaad (localStorage "snp:pin"). Checkout bhi isi se bhar sakta hai.
const KEY = "snp:pin";
const listeners = new Set();
const read = () => {
  try {
    const v = window.localStorage.getItem(KEY) ?? "";
    return /^[1-9]\d{5}$/.test(v) ? v : "";
  } catch {
    return "";
  }
};
let cache = null;
const snap = () => (cache ??= read());

export function setPincode(pin) {
  try {
    window.localStorage.setItem(KEY, pin);
  } catch {}
  cache = pin;
  listeners.forEach((l) => l());
}

export function usePincode() {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    snap,
    () => "",
  );
}
