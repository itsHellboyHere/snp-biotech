"use client";

import { useAdminRoute } from "@/components/shop/shared/useAdminRoute";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, PackageSearch, MessageCircle } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import LocaleLink from "@/i18n/LocaleLink";
import { stripLocale } from "@/i18n/config";
import { whatsappLink, WA_TEXT } from "@/lib/site";
import { ST } from "../shopText";
import s from "./TabBar.module.css";

// Phone ka neeche wala tab bar (app jaisa): होम · श्रेणियाँ · मेरे ऑर्डर · मदद (WhatsApp)
export default function TabBar() {
  const adminRoute = useAdminRoute();
  const { lang, t } = useLang();
  const path = stripLocale(usePathname() || "/").path;
  // Checkout ki apni neeche wali patti hai ("आगे: पता") — wahan tab bar nahi
  if (path === "/order") return null;
  const tabs = [
    { href: "/", label: ST.home, Icon: Home, on: path === "/" },
    { href: "/plants", label: ST.menuCats, Icon: LayoutGrid, on: path.startsWith("/plants") || path.startsWith("/search") },
    { href: "/account/orders", label: ST.account, Icon: PackageSearch, on: path.startsWith("/account") || path.startsWith("/order/status") },
  ];
  if (adminRoute) return null; // admin ka apna dhaancha
  return (
    <nav className={s.bar} aria-label={t(ST.menuCats)}>
      {tabs.map(({ href, label, Icon, on }) => (
        <LocaleLink key={href} href={href} className={s.tab} aria-current={on ? "page" : undefined}>
          <Icon size={23} strokeWidth={on ? 2.4 : 2} aria-hidden="true" />
          <span className={s.lbl}>{t(label)}</span>
        </LocaleLink>
      ))}
      <a className={s.tab} href={whatsappLink(WA_TEXT.general[lang])} target="_blank" rel="noopener noreferrer">
        <MessageCircle size={23} strokeWidth={2} aria-hidden="true" />
        <span className={s.lbl}>{t(ST.help)}</span>
      </a>
    </nav>
  );
}
