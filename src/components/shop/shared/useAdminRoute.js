"use client";

import { usePathname } from "next/navigation";
import { stripLocale } from "@/i18n/config";

// /admin (aur /en/admin) pe dukaan ka header, footer, cart bar, tab bar nahi — admin ka apna dhaancha hai
export function useAdminRoute() {
  const path = stripLocale(usePathname() || "/").path;
  return path === "/admin" || path.startsWith("/admin/");
}
