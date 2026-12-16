"use client";

import { PackageSearch } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import LocaleLink from "@/i18n/LocaleLink";
import Logo from "@/components/nav/Logo";
import LangToggle from "@/components/nav/LangToggle/LangToggle";
import { site, callLink, displayPhone } from "@/lib/site";
import PincodeButton from "../PincodeButton/PincodeButton";
import SearchBox from "../SearchBox/SearchBox";
import CartButton from "../CartButton/CartButton";
import CategoryNav from "../CategoryNav/CategoryNav";
import { ST } from "../shopText";
import s from "./ShopHeader.module.css";

// =========================================================
// Shop ka header (Flipkart / nurserylive jaisa):
//   desktop: [chhoti patti: pata · ऑर्डर ट्रैक · फ़ोन · हिं|EN]
//            [logo · डिलीवरी पिनकोड · lamba search · मेरे ऑर्डर · कार्ट]
//            [sirf categories]
//   phone:   [logo · पिनकोड · मेरे ऑर्डर · कार्ट] [poori chaudai ka search]
// Sticky — upar chipka rehta hai.
// =========================================================
export default function ShopHeader() {
  const { t } = useLang();
  return (
    <>
      <div className={s.strip}>
        <div className={s.stripInner}>
          <span>{t(ST.topStrip)}</span>
          <span className={s.stripLinks}>
            <LocaleLink href="/order/status">{t(ST.track)}</LocaleLink>
            <a href={callLink()}>{displayPhone(site.phone)}</a>
            <LangToggle tone="dark" />
          </span>
        </div>
      </div>
      <header className={s.header}>
        <div className={s.row}>
          <LocaleLink href="/" className={s.logo} aria-label="SNP Biotech — Home">
            <Logo className={s.logoSvg} />
          </LocaleLink>
          <div className={s.pin}>
            <PincodeButton />
          </div>
          <div className={s.searchWide}>
            <SearchBox />
          </div>
          <div className={s.actions}>
            <LocaleLink href="/order/status" className={s.account} aria-label={t(ST.account)}>
              <PackageSearch size={22} strokeWidth={2} aria-hidden="true" />
              <span className={s.accountTxt}>{t(ST.account)}</span>
            </LocaleLink>
            <span className={s.cartPhone}>
              <CartButton />
            </span>
            <span className={s.cartDesk}>
              <CartButton withLabel />
            </span>
          </div>
        </div>
        <div className={s.searchPhone}>
          <SearchBox className={s.searchPhoneBox} />
          <LangToggle />
        </div>
        <div className={s.cats}>
          <CategoryNav />
        </div>
      </header>
    </>
  );
}
