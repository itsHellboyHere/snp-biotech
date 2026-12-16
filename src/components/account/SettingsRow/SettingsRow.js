"use client";

import { ChevronRight } from "lucide-react";
import LocaleLink from "@/i18n/LocaleLink";
import s from "./SettingsRow.module.css";

// Ek row: rangeen icon · naam (aur chhoti line) · daayein value · ›
//   href → link · onClick → button · control → daayein koi switch/toggle (row khud click nahi hoti)
//   stack → control naam ke neeche (phone pe chaudi cheez, jaise theme ke teen hisse)
//   tone: green | blue | amber | violet | gray | red · danger → laal naam
export default function SettingsRow({ Icon, tone = "gray", title, sub, value, valueLang, href, onClick, control, stack, danger, chevron = true, external, badge }) {
  const inner = (
    <>
      <span className={s.icon} data-tone={tone} aria-hidden="true">
        {Icon ? <Icon size={18} strokeWidth={2.2} /> : null}
      </span>
      <span className={s.text}>
        <span className={s.title} data-danger={danger || undefined}>
          {title}
          {badge ? <span className={s.badge}>{badge}</span> : null}
        </span>
        {sub ? <span className={s.sub}>{sub}</span> : null}
      </span>
      {value != null && value !== "" ? (
        <span className={s.value} lang={valueLang}>
          {value}
        </span>
      ) : null}
      {(href || onClick) && chevron ? <ChevronRight className={s.chev} size={18} strokeWidth={2.4} aria-hidden="true" /> : null}
    </>
  );

  if (control) {
    return (
      <div className={s.row} data-row data-stack={stack || undefined}>
        <span className={s.icon} data-tone={tone} aria-hidden="true">
          {Icon ? <Icon size={18} strokeWidth={2.2} /> : null}
        </span>
        <span className={s.text}>
          <span className={s.title}>{title}</span>
          {sub ? <span className={s.sub}>{sub}</span> : null}
        </span>
        <div className={s.control}>{control}</div>
      </div>
    );
  }
  if (href && external) {
    return (
      <a href={href} className={`${s.row} ${s.tap}`} data-row target="_blank" rel="noopener noreferrer">
        {inner}
      </a>
    );
  }
  if (href) {
    return (
      <LocaleLink href={href} className={`${s.row} ${s.tap}`} data-row>
        {inner}
      </LocaleLink>
    );
  }
  if (onClick) {
    return (
      <button type="button" className={`${s.row} ${s.tap}`} data-row onClick={onClick}>
        {inner}
      </button>
    );
  }
  return (
    <div className={s.row} data-row>
      {inner}
    </div>
  );
}
