"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import LocaleLink from "@/i18n/LocaleLink";
import ProductCard from "../ProductCard/ProductCard";
import { ST } from "../shopText";
import s from "./ProductRail.module.css";

// Ek line ke paudhe — phone pe ungli se sarkao, desktop pe ‹ › button
export default function ProductRail({ title, products, href }) {
  const { t } = useLang();
  const track = useRef(null);
  const nudge = (dir) => {
    const el = track.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: "smooth" });
  };
  if (!products?.length) return null;
  return (
    <section className={s.rail} aria-label={title}>
      <div className={s.head}>
        <h2 className={s.title}>{title}</h2>
        <div className={s.tools}>
          {href ? (
            <LocaleLink href={href} className={s.all}>
              {t(ST.seeAll)}
            </LocaleLink>
          ) : null}
          <button type="button" className={s.arrow} onClick={() => nudge(-1)} aria-label="‹">
            <ChevronLeft size={20} strokeWidth={2.4} aria-hidden="true" />
          </button>
          <button type="button" className={s.arrow} onClick={() => nudge(1)} aria-label="›">
            <ChevronRight size={20} strokeWidth={2.4} aria-hidden="true" />
          </button>
        </div>
      </div>
      <ul className={s.track} ref={track}>
        {products.map((p, i) => (
          <li key={p.id} className={s.item}>
            <ProductCard product={p} priority={i < 2} />
          </li>
        ))}
      </ul>
    </section>
  );
}
