"use client";

import { useSyncExternalStore } from "react";
import { THEME_KEY, THEME_COLORS } from "./themeConfig";

// =========================================================
// Theme — "light" | "dark" | "system" (phone ki setting ke saath)
//   Pasand: localStorage (har phone/laptop ki apni). Lagta hai: <html data-mode="light|dark">
//   Pehla rang head ki chhoti script (ThemeScript) lagati hai — page "safed chamak" ke bina khule.
//   System chuna ho to phone ka mode badalte hi site bhi badal jaati hai.
// =========================================================

const CHOICES = ["light", "dark", "system"];
const SERVER = Object.freeze({ choice: "system", mode: "light", ready: false });

let state = SERVER;
let started = false;
const listeners = new Set();
let media = null;

function readChoice() {
  try {
    const c = localStorage.getItem(THEME_KEY);
    return CHOICES.includes(c) ? c : "system";
  } catch {
    return "system";
  }
}

const systemDark = () => Boolean(media?.matches);

function apply(choice, { animate = false } = {}) {
  const mode = choice === "dark" || (choice === "system" && systemDark()) ? "dark" : "light";
  const root = document.documentElement;
  if (root.dataset.mode !== mode) {
    // Badalte waqt transition band — warna har button alag speed se palatta hai
    if (!animate) root.setAttribute("data-mode-switching", "");
    root.dataset.mode = mode;
    if (!animate) requestAnimationFrame(() => requestAnimationFrame(() => root.removeAttribute("data-mode-switching")));
  }
  root.dataset.themeChoice = choice;
  // Phone ke browser ki upar wali patti bhi usi rang ki
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => {
    m.setAttribute("content", THEME_COLORS[mode]);
    m.removeAttribute("media");
  });
  state = Object.freeze({ choice, mode, ready: true });
  listeners.forEach((l) => l());
}

export function setTheme(choice) {
  if (!CHOICES.includes(choice)) return;
  try {
    if (choice === "system") localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, choice);
  } catch {
    // private mode — is page tak hi chalega
  }
  apply(choice);
}

function subscribe(fn) {
  listeners.add(fn);
  if (!started && typeof window !== "undefined") {
    started = true;
    media = window.matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener("change", () => state.choice === "system" && apply("system"));
    // Doosre tab mein badla → yahan bhi
    window.addEventListener("storage", (e) => e.key === THEME_KEY && apply(readChoice()));
    apply(readChoice());
  }
  return () => listeners.delete(fn);
}

// Root layout naye sire se bana (bhasha badli / 404) → React <html> ke purane attributes mita deta hai
// (data-mode bhi) → site dark se light ho jaati thi. ThemeSync mount pe isse dobara lagata hai.
export function reapplyTheme() {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (!root.dataset.mode || root.dataset.themeChoice !== state.choice) apply(readChoice());
}

export function useTheme() {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => SERVER,
  );
}
