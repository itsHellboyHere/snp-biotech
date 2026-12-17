"use client";

import { useEffect } from "react";
import { reapplyTheme, useTheme } from "../themeStore";

// Har page pe chupchaap — phone ka mode badle (System chuna ho) to site bhi badle,
// aur browser ki upar wali patti ka rang theme se mile. Kuch dikhata nahi.
export default function ThemeSync() {
  useTheme();
  useEffect(() => {
    reapplyTheme();
  }, []);
  return null;
}
