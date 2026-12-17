"use client";

import { ShieldCheck, Truck } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { CT } from "@/components/checkout/checkoutText";
import { money } from "@/components/checkout/checkoutModel";
import { PT } from "../payText";
import s from "./BillCard.module.css";

function Row({ label, value, muted, icon }) {
  return (
    <div className={s.row} data-muted={muted || undefined}>
      <dt>
        {icon ? <Truck size={15} strokeWidth={2} aria-hidden="true" /> : null}
        {label}
      </dt>
      <dd lang={typeof value === "number" ? "en" : undefined}>{typeof value === "number" ? money(value) : value}</dd>
    </div>
  );
}

// Bill — paudhe + delivery = kul (ek hi payment). children = desktop ka pay button
export default function BillCard({ totals, children }) {
  const { lang, t } = useLang();
  const d = totals.delivery;

  return (
    <section className={s.card} aria-labelledby="bill-h">
      <h2 id="bill-h" className={s.title}>
        {t(PT.bill.title)}
      </h2>
      {totals.bulk ? <p className={s.bulk}>{t(PT.bill.bulk)}</p> : null}
      <dl className={s.rows}>
        <Row label={t(PT.bill.plants)} value={totals.sum} />
        {d.fruit.n ? <Row icon muted label={CT.summary.deliveryFruit[lang](d.fruit.n, d.fruit.per)} value={d.fruit.amount} /> : null}
        {d.crate?.n ? (
          <Row icon muted label={CT.summary.deliveryCrateUnit[lang](d.crate.n, d.crate.per)} value={d.crate.amount} />
        ) : null}
        {d.other.n ? (
          <Row
            icon
            muted
            label={CT.summary.deliveryOther[lang](d.other.n, d.other.per)}
            value={d.other.amount == null ? t(CT.summary.deliveryLater) : d.other.amount}
          />
        ) : null}
        <div className={s.total}>
          <dt>{t(PT.bill.total)}</dt>
          <dd lang="en">{money(totals.grand)}</dd>
        </div>
      </dl>
      <p className={s.one}>{t(d.pending ? PT.bill.later : PT.bill.one)}</p>
      {children}
      <p className={s.safe}>
        <ShieldCheck size={16} strokeWidth={2.2} aria-hidden="true" />
        <span>{t(PT.safe)}</span>
      </p>
      <p className={s.terms}>
        {t(PT.terms)}{" "}
        <a href="#terms-h" className={s.link}>
          {t(CT.terms.title)}
        </a>
      </p>
    </section>
  );
}
