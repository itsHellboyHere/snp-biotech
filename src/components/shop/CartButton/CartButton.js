"use client";

import { ShoppingCart } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import LocaleLink from "@/i18n/LocaleLink";
import { useOrder, totalOf } from "@/components/plants/orderStore";
import { ST } from "../shopText";
import s from "./CartButton.module.css";

// Cart icon + kitne paudhe (badge). Desktop pe "कार्ट" likha bhi.
export default function CartButton({ withLabel = false }) {
  const { t } = useLang();
  const { items } = useOrder();
  const n = totalOf(items);
  return (
    <LocaleLink href="/order" className={s.btn} data-label={withLabel ? "true" : "false"} aria-label={t(ST.cartLabel)(n)}>
      <span className={s.iconWrap}>
        <ShoppingCart size={22} strokeWidth={2} aria-hidden="true" />
        {n > 0 ? <span className={s.badge}>{n > 999 ? "999+" : n}</span> : null}
      </span>
      {withLabel ? <span className={s.lbl}>{t(ST.cart)}</span> : null}
    </LocaleLink>
  );
}
