"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { CT } from "../checkoutText";
import { money } from "../checkoutModel";
import ui from "../ui.module.css";
import styles from "./MobileBar.module.css";

/* Phone checkout ki neeche chipki patti (app jaisi):
   [←]  40 पौधे · ₹7,100   [आगे: पता भरें →]
   - ← : pichhla kadam (pehle kadam pe pichhla page)
   - aage ka button nahi (nextLabel = null) → beech mein sirf kul rakam
   Desktop pe chhupi (wahan daayein bill card hai). */
export default function MobileBar({ count, total, onBack, onNext, nextLabel, msg }) {
  const { lang, t } = useLang();
  return (
    <div className={styles.bar}>
      {msg ? (
        <p className={styles.msg} role="alert">
          {msg}
        </p>
      ) : null}
      <div className={styles.inner}>
        <button type="button" className={styles.back} onClick={onBack} aria-label={t(CT.wiz.back)}>
          <ArrowLeft size={20} strokeWidth={2.2} aria-hidden="true" />
        </button>
        <div className={styles.sum}>
          <small>{CT.bar.picked[lang](count)}</small>
          <b lang="en">{money(total)}</b>
        </div>
        {nextLabel ? (
          <button type="button" className={`${ui.btn} ${ui.lime} ${styles.go}`} onClick={onNext}>
            {nextLabel}
            <ArrowRight size={18} strokeWidth={2.2} aria-hidden="true" />
          </button>
        ) : null}
      </div>
    </div>
  );
}
