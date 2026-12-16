"use client";

import { useAdminRoute } from "@/components/shop/shared/useAdminRoute";
import { usePathname } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import LocaleLink from "@/i18n/LocaleLink";
import { stripLocale } from "@/i18n/config";
import { useOrder } from "@/components/plants/orderStore";
import { cartSummary, money } from "@/lib/catalog/catalog";
import { ST } from "../shopText";
import s from "./CartBar.module.css";

// Blinkit jaisi neeche ki patti: "17 पौधे · ₹4,255 · आगे बढ़ें →"
// + thok nudge ("8 और जोड़ें, ₹985 बचाएँ"). Checkout / status page pe nahi dikhti.
export default function CartBar() {
  const adminRoute = useAdminRoute();
  const { t } = useLang();
  const path = stripLocale(usePathname() || "/").path;
  const { items } = useOrder();
  const sum = cartSummary(items);
  if (!items.length || path.startsWith("/order") || path === "/cart" || path === "/login") return null;
  if (adminRoute) return null; // admin ka apna dhaancha
  return (
    <div className={s.wrap}>
      {sum.toBulk > 0 && sum.bulkSaving > 0 ? (
        <p className={s.nudge}>{t(ST.toBulk)(sum.toBulk, sum.bulkSaving)}</p>
      ) : sum.bulk ? (
        <p className={`${s.nudge} ${s.on}`}>{t(ST.bulkOn)}</p>
      ) : null}
      <LocaleLink href="/cart" className={s.bar}>
        <span className={s.left}>
          <span className={s.count}>{t(ST.cartBar)(sum.count + sum.unpriced)}</span>
          <span className={s.total}>{money(sum.grand)}</span>
        </span>
        <span className={s.cta}>
          <span className={s.lbl}>{t(ST.viewCart)}</span>
          <ArrowRight size={20} strokeWidth={2.6} aria-hidden="true" className={s.arrow} />
        </span>
      </LocaleLink>
    </div>
  );
}
