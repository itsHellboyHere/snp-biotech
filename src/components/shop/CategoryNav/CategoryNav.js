"use client";

import { usePathname } from "next/navigation";
import { useLang } from "@/i18n/LangProvider";
import LocaleLink from "@/i18n/LocaleLink";
import { stripLocale } from "@/i18n/config";
import { SHORTCUTS } from "@/lib/catalog/catalog";
import { whatsappLink } from "@/lib/site";
import { ST } from "../shopText";
import s from "./CategoryNav.module.css";

// Header ki doosri line (tablet + desktop): sirf categories — purane page links ab footer mein
export default function CategoryNav() {
  const { t } = useLang();
  const path = stripLocale(usePathname() || "/").path;
  // ?cat= wale link pe highlight nahi (useSearchParams se ye line server HTML se gayab ho jaati) —
  // sirf seedhe paudhe ke page (/plants/mango) pe
  const here = (href) => !href.includes("?") && path === href;
  return (
    <nav className={s.nav} aria-label={t(ST.menuCats)}>
      <div className={s.inner}>
        <LocaleLink href="/plants" className={s.link} aria-current={path === "/plants" ? "page" : undefined}>
          {t(ST.allPlants)}
        </LocaleLink>
        {SHORTCUTS.map((c) => (
          <LocaleLink key={c.key} href={c.href} className={s.link} aria-current={here(c.href) ? "page" : undefined}>
            {t(c.label)}
          </LocaleLink>
        ))}
        <a href={whatsappLink(t(ST.orchardMsg))} target="_blank" rel="noopener noreferrer" className={`${s.link} ${s.bulk}`}>
          {t(ST.bulkOrder)}
        </a>
      </div>
    </nav>
  );
}
