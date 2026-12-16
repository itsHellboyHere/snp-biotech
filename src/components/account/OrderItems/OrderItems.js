"use client";

import { useLang } from "@/i18n/LangProvider";
import LocaleLink from "@/i18n/LocaleLink";
import { money, getProduct } from "@/lib/catalog/catalog";
import { AC, tx } from "../accountText";
import { lineImage, lineName } from "../accountModel";
import s from "./OrderItems.module.css";

// Har paudha (photo · naam · qty × rate · rakam) — naam pe tap = paudhe ka page
// Neeche hisaab: paudhe, delivery, (holsel), kul
export default function OrderItems({ order }) {
  const { lang } = useLang();
  const L = (o) => tx(o, lang);
  const d = order.delivery ?? {};
  const count = order.count ?? (order.items ?? []).reduce((n, l) => n + l.qty, 0);

  return (
    <>
      <ul className={s.lines}>
        {(order.items ?? []).map((l) => {
          const img = lineImage(l);
          const p = getProduct(l.plant ?? l.id);
          const name = lineName(l, lang);
          return (
            <li key={`${l.id}-${l.variety ?? ""}`} className={s.line}>
              <span className={s.thumb}>
                {/* eslint-disable-next-line @next/next/no-img-element -- chhoti thumbnail, public/ se */}
                {img ? <img src={img} alt="" width="56" height="56" loading="lazy" /> : null}
              </span>
              <span className={s.main}>
                {p ? (
                  <LocaleLink href={p.href} className={s.name}>
                    {name}
                  </LocaleLink>
                ) : (
                  <span className={s.name}>{name}</span>
                )}
                <span className={s.rate}>
                  {l.qty} × {money(l.rate)} {L(l.unit === "crate" ? AC.od.perCrate : AC.od.perPlant)}
                </span>
              </span>
              <span className={s.amt}>{money(l.amount)}</span>
            </li>
          );
        })}
      </ul>

      <dl className={s.sum}>
        <div>
          <dt>{AC.od.plantsTotal[lang](count)}</dt>
          <dd>{money(order.plantsTotal)}</dd>
        </div>
        <div>
          <dt>{L(AC.od.delivery)}</dt>
          <dd>{d.pending && !d.amount ? <span className={s.later}>{L(AC.od.deliveryLater)}</span> : d.amount ? money(d.amount) : <span className={s.free}>{L(AC.od.free)}</span>}</dd>
        </div>
        {order.bulk ? (
          <div className={s.bulk}>
            <dt>{L(AC.od.bulk)}</dt>
            <dd>✓</dd>
          </div>
        ) : null}
        <div className={s.grand}>
          <dt>{L(AC.od.total)}</dt>
          <dd>{money(order.total)}</dd>
        </div>
      </dl>
    </>
  );
}
