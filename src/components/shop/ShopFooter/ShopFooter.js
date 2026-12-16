"use client";

import { useAdminRoute } from "@/components/shop/shared/useAdminRoute";
import { useLang } from "@/i18n/LangProvider";
import LocaleLink from "@/i18n/LocaleLink";
import Logo from "@/components/nav/Logo";
import LangToggle from "@/components/nav/LangToggle/LangToggle";
import ThemeToggle from "@/components/theme/ThemeToggle/ThemeToggle";
import { site, callLink, displayPhone, whatsappLink, WA_TEXT } from "@/lib/site";
import { CATEGORY_LIST } from "@/lib/catalog/catalog";
import { ST } from "../shopText";
import s from "./ShopFooter.module.css";

const YEAR = new Date().getFullYear();

// Footer — kahani, kaise ugaate hain, nursery visit, privacy: purane nav ke saare links yahan
export default function ShopFooter() {
  const adminRoute = useAdminRoute();
  const { lang, t } = useLang();
  if (adminRoute) return null; // admin ka apna dhaancha
  return (
    <footer className={s.footer}>
      <div className={s.inner}>
        <div className={s.brand}>
          <Logo className={s.logo} tagline />
          <p className={s.line}>{t(ST.storyLine)}</p>
        </div>
        <nav className={s.col} aria-label={t(ST.fShop)}>
          <span className={s.head}>{t(ST.fShop)}</span>
          <LocaleLink href="/plants">{t(ST.allPlants)}</LocaleLink>
          {CATEGORY_LIST.map((c) => (
            <LocaleLink key={c.id} href={`/plants?cat=${c.id}`}>
              {t(c.label)}
            </LocaleLink>
          ))}
        </nav>
        <nav className={s.col} aria-label={t(ST.fNursery)}>
          <span className={s.head}>{t(ST.fNursery)}</span>
          <LocaleLink href="/our-story">{t(ST.storyLink)}</LocaleLink>
          <LocaleLink href="/how-we-grow">{t(ST.growLink)}</LocaleLink>
          <LocaleLink href="/contact">{t(ST.fVisit)}</LocaleLink>
        </nav>
        <nav className={s.col} aria-label={t(ST.fHelp)}>
          <span className={s.head}>{t(ST.fHelp)}</span>
          <LocaleLink href="/order/status">{t(ST.fStatus)}</LocaleLink>
          <a href={whatsappLink(WA_TEXT.general[lang])} target="_blank" rel="noopener noreferrer">
            WhatsApp
          </a>
          <LocaleLink href="/privacy">{t(ST.fPrivacy)}</LocaleLink>
        </nav>
        <div className={s.col}>
          <span className={s.head}>{t(ST.fContact)}</span>
          <a href={callLink()} className={s.strong}>
            {displayPhone(site.phone)}
          </a>
          <a href={`mailto:${site.enquiryEmail}`}>{site.enquiryEmail}</a>
          <span className={s.muted}>{t(site.address)}</span>
        </div>
      </div>
      <div className={s.bottom}>
        <p>
          © {site.established}–{YEAR} SNP Biotech. {t(ST.fRights)} · {t(ST.fBy)}{" "}
          <a href="https://creatormonk.in" target="_blank" rel="noopener" lang="en">
            CreatorMonk
          </a>
        </p>
        <div className={s.toggles}>
          <ThemeToggle size="icon" tone="dark" />
          <LangToggle tone="dark" />
        </div>
      </div>
    </footer>
  );
}
