"use client";

// "हाल में खोजा" — aakhri 6 khoj, browser mein (localStorage)
const KEY = "snp:recent-search";

export function readRecent() {
  try {
    const v = JSON.parse(window.localStorage.getItem(KEY) || "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, 6) : [];
  } catch {
    return [];
  }
}

export function rememberSearch(q) {
  const v = String(q || "").trim().slice(0, 40);
  if (!v) return;
  try {
    const next = [v, ...readRecent().filter((x) => x.toLowerCase() !== v.toLowerCase())].slice(0, 6);
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
}

export function clearRecent() {
  try {
    window.localStorage.removeItem(KEY);
  } catch {}
}

// useSyncExternalStore ke liye — wahi array jab tak localStorage ka text na badle
let lastRaw = null;
let lastList = [];
export function recentSnapshot() {
  let raw = "";
  try {
    raw = window.localStorage.getItem(KEY) || "";
  } catch {}
  if (raw !== lastRaw) {
    lastRaw = raw;
    lastList = readRecent();
  }
  return lastList;
}
