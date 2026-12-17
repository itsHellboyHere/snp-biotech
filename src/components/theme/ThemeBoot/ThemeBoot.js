"use client";

import { useSyncExternalStore } from "react";
import { THEME_BOOT } from "../themeConfig";

/* =========================================================
   <head> ki theme script — page ke PEHLE paint se pehle data-mode (light/dark) laga deti hai.
   Sirf server ke HTML mein chahiye. Bhasha badalne (हिं ↔ EN) ya 404 pe Next poora root layout
   browser mein naye sire se banata hai → wahan <script> banne pe React chetavni deta tha
   ("Encountered a script tag while rendering React component") aur wo chalti bhi nahi.
   Isliye: server render + hydration = script · browser ka naya render = kuch nahi.
   (Tab theme ThemeSync sambhalta hai — localStorage se data-mode dobara lagata hai.)
   ========================================================= */
const noop = () => () => {};

export default function ThemeBoot() {
  // getServerSnapshot (server + hydration) = true · getSnapshot (browser ka naya render) = false
  const fromServer = useSyncExternalStore(
    noop,
    () => false,
    () => true,
  );
  if (!fromServer) return null;
  return <script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} />;
}
