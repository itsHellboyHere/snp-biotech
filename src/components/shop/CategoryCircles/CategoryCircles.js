"use client";

import Image from "next/image";
import { useLang } from "@/i18n/LangProvider";
import LocaleLink from "@/i18n/LocaleLink";
import { SHORTCUTS } from "@/lib/catalog/catalog";
import { ST } from "../shopText";
import s from "./CategoryCircles.module.css";

// Gol photo wale shortcut — आम, अमरूद, नींबू वर्गीय… (phone pe sarakne wali line, desktop pe ek row)
export default function CategoryCircles() {
  const { t } = useLang();
  return (
    <nav className={s.wrap} aria-label={t(ST.menuCats)}>
      <ul className={s.list}>
        {SHORTCUTS.map((c, i) => (
          <li key={c.key}>
            <LocaleLink href={c.href} className={s.item}>
              <span className={s.ring}>
                <Image src={c.img} alt="" width={96} height={96} className={s.img} priority={i < 4} />
              </span>
              <span className={s.label}>{t(c.label)}</span>
            </LocaleLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
