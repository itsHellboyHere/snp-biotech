"use client";

import { useState } from "react";
import { useLang } from "@/i18n/LangProvider";
import { AD } from "../adminText";
import { money, dayLabel } from "../adminFormat";
import s from "./SalesChart.module.css";

// 14 din ki rakam — patle bar (SVG nahi, CSS — har screen pe saaf). Tap/hover → us din ka hisaab
export default function SalesChart({ days = [] }) {
  const { lang, t } = useLang();
  const [pick, setPick] = useState(null);
  const max = Math.max(1, ...days.map((d) => d.amount));
  const total = days.reduce((a, d) => a + d.amount, 0);
  const shown = pick ?? days.length - 1;
  const d = days[shown];

  return (
    <figure className={s.wrap}>
      <figcaption className={s.head}>
        <span className={s.title}>{t(AD.stats.chart)}</span>
        <span className={s.total}>{money(total)}</span>
      </figcaption>
      <p className={s.readout} aria-live="polite">
        {d ? AD.stats.chartDay[lang](dayLabel(d.day, lang), d.orders, money(d.amount)) : ""}
      </p>
      <div className={s.bars} onMouseLeave={() => setPick(null)}>
        {days.map((x, i) => (
          <button
            key={x.day}
            type="button"
            className={`${s.bar} ${i === shown ? s.on : ""}`}
            onMouseEnter={() => setPick(i)}
            onFocus={() => setPick(i)}
            onClick={() => setPick(i)}
            aria-label={AD.stats.chartDay[lang](dayLabel(x.day, lang), x.orders, money(x.amount))}
          >
            <span className={s.fill} style={{ height: `${Math.max(x.amount ? 6 : 2, (x.amount / max) * 100)}%` }} />
          </button>
        ))}
      </div>
      <div className={s.axis} aria-hidden="true">
        <span>{days[0] ? dayLabel(days[0].day, lang) : ""}</span>
        <span>{days.at(-1) ? dayLabel(days.at(-1).day, lang) : ""}</span>
      </div>
    </figure>
  );
}
