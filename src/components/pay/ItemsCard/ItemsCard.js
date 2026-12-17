"use client";

import { Leaf, MessageCircle } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import LocaleLink from "@/i18n/LocaleLink";
import { PLANTS } from "@/components/checkout/checkoutData";
import { money, unitRate, waLink } from "@/components/checkout/checkoutModel";
import { lineImage } from "@/components/account/accountModel";
import { PT } from "../payText";
import s from "./ItemsCard.module.css";

// Tokri ki lines (sirf dekhne ke liye — badalna /cart pe). missing = jinka online rate nahi (WhatsApp)
export default function ItemsCard({ qty, totals, missing = [] }) {
  const { lang, t } = useLang();
  const picked = PLANTS.map((p, i) => ({ p, q: qty[i] || 0 })).filter((x) => x.q > 0);

  return (
    <section className={s.card} aria-labelledby="items-h">
      <div className={s.head}>
        <h2 id="items-h" className={s.title}>
          <Leaf size={18} strokeWidth={2.3} aria-hidden="true" />
          {PT.items.title[lang](totals.count)}
        </h2>
        <LocaleLink href="/cart" className={s.edit}>
          <span>{t(PT.items.edit)}</span>
        </LocaleLink>
      </div>

      <ul className={s.list}>
        {picked.map(({ p, q }) => {
          const u = unitRate(p, totals.bulkCount);
          const img = lineImage(p);
          const crate = p.unit === "crate";
          return (
            <li key={p.id} className={s.row}>
              <span className={s.thumb}>
                {/* eslint-disable-next-line @next/next/no-img-element -- chhoti thumbnail, public/ se */}
                {img ? <img src={img} alt="" width="48" height="48" loading="lazy" /> : <Leaf size={20} aria-hidden="true" />}
              </span>
              <span className={s.name}>
                {lang === "en" ? p.en : p.hi}
                <small>
                  <span lang="en">
                    {q} × {money(u)}
                  </span>
                  {crate ? ` / ${t(PT.items.perCrate)}` : ""}
                </small>
              </span>
              <span className={s.amt} lang="en">
                {money(q * u)}
              </span>
            </li>
          );
        })}
      </ul>

      {missing.length ? (
        <a className={s.missing} href={waLink(missing.join(", "))} target="_blank" rel="noopener noreferrer">
          <MessageCircle size={18} strokeWidth={2.2} aria-hidden="true" />
          <span>{PT.items.missing[lang](missing.join(", "))}</span>
        </a>
      ) : null}
    </section>
  );
}
