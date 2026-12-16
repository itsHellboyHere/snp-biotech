"use client";

import { ClipboardList, Plus, IndianRupee, ExternalLink } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import LangToggle from "@/components/nav/LangToggle/LangToggle";
import { AD } from "../adminText";
import s from "./AdminNav.module.css";

// Desktop: baayein dark patti (logo, 3 kaam, user) · Phone: upar patti + neeche 3 tab
const ITEMS = [
  { key: "orders", Icon: ClipboardList },
  { key: "new", Icon: Plus },
  { key: "rates", Icon: IndianRupee },
];

export default function AdminNav({ tab, counts, user, onTab, siteHref }) {
  const { t } = useLang();
  const first = (user?.name || user?.email || "").split(" ")[0];

  const links = (cls) =>
    ITEMS.map(({ key, Icon }) => {
      const on = tab === key;
      const n = counts?.[key] || 0;
      return (
        <button
          key={key}
          type="button"
          className={`${cls} ${on ? s.on : ""}`}
          aria-current={on ? "page" : undefined}
          onClick={() => onTab(key)}
        >
          <Icon size={20} strokeWidth={2} aria-hidden="true" />
          <span className={s.label}>{t(AD.nav[key])}</span>
          {n > 0 ? (
            <span className={s.count} aria-label={String(n)}>
              <span className={s.countText}>{n > 99 ? "99+" : n}</span>
            </span>
          ) : null}
        </button>
      );
    });

  return (
    <>
      {/* Desktop */}
      <aside className={s.side} aria-label={t(AD.title)}>
        <div className={s.brand}>
          <span className={s.mark} aria-hidden="true">
            SNP
          </span>
          <span className={s.brandText}>{t(AD.brand)}</span>
        </div>
        <nav className={s.sideNav}>{links(s.sideLink)}</nav>
        <div className={s.foot}>
          <LangToggle tone="dark" className={s.lang} />
          <a href={siteHref} className={s.site}>
            <ExternalLink size={16} aria-hidden="true" />
            <span className={s.label}>{t(AD.site)}</span>
          </a>
          {user ? (
            <div className={s.user}>
              {user.photo ? (
                // eslint-disable-next-line @next/next/no-img-element -- Google ki chhoti photo
                <img src={user.photo} alt="" width={32} height={32} className={s.avatar} referrerPolicy="no-referrer" />
              ) : (
                <span className={s.avatar} aria-hidden="true">
                  {first.slice(0, 1).toUpperCase()}
                </span>
              )}
              <span className={s.userText}>
                <span className={s.userName}>{user.name || first}</span>
                <span className={s.userMail}>{user.email}</span>
              </span>
            </div>
          ) : null}
        </div>
      </aside>

      {/* Phone: upar */}
      <header className={s.top}>
        <span className={s.mark} aria-hidden="true">
          SNP
        </span>
        <span className={s.topTitle}>{t(AD.nav[tab])}</span>
        <LangToggle tone="dark" className={s.topLang} />
        <a href={siteHref} className={s.topSite} aria-label={t(AD.site)}>
          <ExternalLink size={18} aria-hidden="true" />
        </a>
      </header>

      {/* Phone: neeche tabs */}
      <nav className={s.bottom} aria-label={t(AD.title)}>
        {links(s.bottomLink)}
      </nav>
    </>
  );
}
