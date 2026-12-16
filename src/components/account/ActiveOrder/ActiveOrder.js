"use client";

import { ChevronRight } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import LocaleLink from "@/i18n/LocaleLink";
import { money } from "@/lib/catalog/catalog";
import { AC, tx } from "../accountText";
import { stageOf, lineImage, lineName } from "../accountModel";
import StatusBadge from "../StatusBadge/StatusBadge";
import OrderProgress from "../OrderProgress/OrderProgress";
import ui from "../ui.module.css";
import s from "./ActiveOrder.module.css";

// Profile pe sabse naya chalu order — ek nazar mein halat, tap = poori jaankari
export default function ActiveOrder({ order, more }) {
  const { lang } = useLang();
  const L = (o) => tx(o, lang);
  const stage = stageOf(order);
  const first = order.items?.[0];
  const img = first ? lineImage(first) : null;
  const rest = (order.items?.length ?? 1) - 1;

  return (
    <section>
      <div className={s.head}>
        <h2 className={ui.secLabel}>{L(AC.active.title)}</h2>
        {more ? (
          <LocaleLink href="/account/orders" className={s.all}>
            {L(AC.active.all)}
          </LocaleLink>
        ) : null}
      </div>
      <LocaleLink href={`/account/orders?o=${encodeURIComponent(order.id)}`} className={`${ui.card} ${s.card}`}>
        <span className={s.thumb}>
          {/* eslint-disable-next-line @next/next/no-img-element -- chhoti thumbnail, public/ se */}
          {img ? <img src={img} alt="" width="60" height="60" /> : null}
        </span>
        <span className={s.main}>
          <span className={s.top}>
            <StatusBadge stage={stage} />
            <span className={s.total}>{money(order.total)}</span>
          </span>
          <span className={s.name}>
            {first ? lineName(first, lang) : order.id}
            {rest > 0 ? <span className={s.rest}>{AC.orders.andMore[lang](rest)}</span> : null}
          </span>
          <OrderProgress stage={stage} />
        </span>
        <ChevronRight className={s.chev} size={20} strokeWidth={2.2} aria-hidden="true" />
      </LocaleLink>
    </section>
  );
}
