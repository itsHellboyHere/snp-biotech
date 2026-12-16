"use client";

import { ChevronLeft } from "lucide-react";
import LocaleLink from "@/i18n/LocaleLink";
import ui from "../ui.module.css";
import s from "./PageHeader.module.css";

// Page ka sir: ‹ wapas (chhota link) · bada title · chhoti line · daayein koi button (optional)
export default function PageHeader({ back, backLabel, onBack, title, sub, right }) {
  const backInner = (
    <>
      <ChevronLeft size={18} strokeWidth={2.6} aria-hidden="true" />
      <span className={ui.lbl}>{backLabel}</span>
    </>
  );
  return (
    <header className={s.head}>
      {onBack ? (
        <button type="button" className={s.back} onClick={onBack}>
          {backInner}
        </button>
      ) : back ? (
        <LocaleLink href={back} className={s.back}>
          {backInner}
        </LocaleLink>
      ) : null}
      <div className={s.row}>
        <div className={s.txt}>
          <h1 className={ui.h1}>{title}</h1>
          {sub ? <p className={ui.lead}>{sub}</p> : null}
        </div>
        {right ? <div className={s.right}>{right}</div> : null}
      </div>
    </header>
  );
}
