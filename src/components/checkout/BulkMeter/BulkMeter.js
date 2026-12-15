"use client";

import { useLang } from "@/i18n/LangProvider";
import { CHECKOUT } from "../checkoutData";
import { CT } from "../checkoutText";
import styles from "./BulkMeter.module.css";

/* Kitne paudhe aur → bulk rate (kul 25). Bhara to hara "बल्क रेट लागू" */
export default function BulkMeter({ count }) {
  const { lang } = useLang();
  const from = CHECKOUT.bulkFrom;
  const on = count >= from;
  const pct = Math.min(100, Math.round((count / from) * 100));
  const left = Math.max(0, from - count);

  return (
    <div className={styles.meter} data-on={on || undefined} aria-live="polite">
      <div className={styles.top}>
        <span className={styles.badge}>{on ? CT.plants.bulkLabel[lang] : CT.plants.smallLabel[lang]}</span>
        <span className={styles.count} lang="en">
          {Math.min(count, 9999)} / {from}
        </span>
      </div>
      <div className={styles.track} role="progressbar" aria-valuemin={0} aria-valuemax={from} aria-valuenow={Math.min(count, from)}>
        <span className={styles.fill} style={{ transform: `scaleX(${pct / 100})` }} />
      </div>
      <p className={styles.line}>
        {on ? CT.plants.bulkOn[lang](count) : count > 0 ? CT.plants.moreFor[lang](left) : CT.plants.bulkOff[lang](from, 0)}
      </p>
    </div>
  );
}
