"use client";

import Image from "next/image";
import { useLang } from "@/i18n/LangProvider";
import LocaleLink from "@/i18n/LocaleLink";
import { money, bulkFrom } from "@/lib/catalog/catalog";
import AddToCart from "../AddToCart/AddToCart";
import { ST } from "../shopText";
import s from "./ProductCard.module.css";

// Ek paudhe ka card — photo, "25+ पर ₹120", naam (dono bhasha), size, rate ("₹199 से" / "/ क्रेट"), "+ जोड़ें"
export default function ProductCard({ product: p, priority = false }) {
  const { lang, t } = useLang();
  return (
    <article className={s.card}>
      <LocaleLink href={p.href} className={s.media} aria-label={t(p.name)}>
        <Image
          src={p.shot}
          alt=""
          fill
          priority={priority}
          sizes="(min-width: 1280px) 240px, (min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
          className={s.img}
        />
        {p.sellable ? <span className={s.tag}>{t(ST.bulkTag)(p.bulkRate, bulkFrom())}</span> : null}
      </LocaleLink>
      <div className={s.body}>
        <LocaleLink href={p.href} className={s.name}>
          {t(p.name)}
        </LocaleLink>
        <span className={s.sub} lang={lang === "en" ? "hi" : "en"}>
          {lang === "en" ? p.name.hi : p.name.en}
          {p.grafted ? ` · ${t(ST.grafted)}` : ""}
          {p.size ? ` · ${t(p.size)}` : ""}
        </span>
        {p.sellable ? (
          <p className={s.price}>
            {money(p.retail)}{" "}
            <span className={s.per}>
              {p.priceFrom ? t(ST.priceFrom) : p.unit === "crate" ? t(ST.perCrate)(p.per) : t(ST.perPlant)}
            </span>
          </p>
        ) : (
          <p className={s.priceAsk}>{t(p.special ? ST.special : p.off ? ST.offline : ST.askRate)}</p>
        )}
        <AddToCart product={p} className={s.cta} />
      </div>
    </article>
  );
}
