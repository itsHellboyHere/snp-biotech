"use client";

import { ChevronRight, Wallet } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import LocaleLink from "@/i18n/LocaleLink";
import { money } from "@/lib/catalog/catalog";
import { AC, tx } from "../accountText";
import { stageOf, lineImage, lineName, dateTime, isCancelled } from "../accountModel";
import StatusBadge from "../StatusBadge/StatusBadge";
import OrderProgress from "../OrderProgress/OrderProgress";
import s from "./OrderRow.module.css";

// List ka ek order — poora card ek tap: photo (+N) · halat · pehla paudha "और 4 पौधे" · kul · progress
export default function OrderRow({ order }) {
  const { lang } = useLang();
  const stage = stageOf(order);
  const items = order.items ?? [];
  const first = items[0];
  const img = first ? lineImage(first) : null;
  const rest = items.length - 1;
  const done = stage === "shipped" || stage === "delivered";
  const courierDue = stage === "packed" && order.delivery?.pending;

  return (
    <LocaleLink href={`/account/orders?o=${encodeURIComponent(order.id)}`} className={s.row} data-cancelled={isCancelled(order) || undefined}>
      <span className={s.top}>
        <StatusBadge stage={stage} />
        <time className={s.when}>{dateTime(order.createdAt, lang)}</time>
      </span>
      <span className={s.mid}>
        <span className={s.thumb}>
          {/* eslint-disable-next-line @next/next/no-img-element -- chhoti thumbnail, public/ se */}
          {img ? <img src={img} alt="" width="68" height="68" loading="lazy" /> : null}
          {rest > 0 ? <span className={s.more}>+{rest}</span> : null}
        </span>
        <span className={s.info}>
          <span className={s.name}>
            {first ? lineName(first, lang) : order.id}
            {rest > 0 ? <span className={s.rest}>{AC.orders.andMore[lang](rest)}</span> : null}
          </span>
          <span className={s.meta}>
            <strong className={s.total}>{money(order.total)}</strong>
            <span className={s.dot} aria-hidden="true">
              ·
            </span>
            <span>{AC.orders.plants[lang](order.count ?? items.reduce((n, l) => n + l.qty, 0))}</span>
          </span>
          <span className={s.id} lang="en">
            #{order.id}
          </span>
        </span>
        <ChevronRight className={s.chev} size={20} strokeWidth={2.2} aria-hidden="true" />
      </span>
      {courierDue ? (
        <span className={s.due}>
          <Wallet size={16} strokeWidth={2.3} aria-hidden="true" />
          {tx(AC.orders.courierDue, lang)}
        </span>
      ) : null}
      {!isCancelled(order) && !done ? (
        <span className={s.progress}>
          <OrderProgress stage={stage} />
        </span>
      ) : null}
    </LocaleLink>
  );
}
