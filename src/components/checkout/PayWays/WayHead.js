"use client";

import { useLang } from "@/i18n/LangProvider";
import { CT } from "../checkoutText";
import styles from "./PayWays.module.css";

/* "तरीका 1 · मोबाइल नंबर पर पेमेंट करें  [सबसे आसान]" */
export default function WayHead({ n, icon: Icon, title, badge }) {
  const { lang } = useLang();
  return (
    <header className={styles.head}>
      <span className={styles.icon} aria-hidden="true">
        <Icon size={18} strokeWidth={2.2} />
      </span>
      <div className={styles.headText}>
        <span className={styles.kicker}>{CT.ways.way[lang](n)}</span>
        <h4 className={styles.title}>
          {title}
          {badge ? <span className={styles.badge}>{badge}</span> : null}
        </h4>
      </div>
    </header>
  );
}
