"use client";

import { Check } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { CT } from "../../checkoutText";
import styles from "./StatusTimeline.module.css";

/* 4 kadam: ऑर्डर मिला → पेमेंट मिला → पैक हो गया → कुरियर भेजा (idx tak hare) */
export default function StatusTimeline({ idx }) {
  const { t } = useLang();
  return (
    <ol className={styles.tl}>
      {CT.status.steps.map((s, i) => {
        const state = i < idx ? "done" : i === idx ? "now" : "todo";
        return (
          <li key={s.en} data-state={state} aria-current={state === "now" ? "step" : undefined}>
            <span className={styles.dot} aria-hidden="true">
              {state === "done" ? <Check size={14} strokeWidth={3} /> : null}
            </span>
            <span className={styles.label}>{t(s)}</span>
          </li>
        );
      })}
    </ol>
  );
}
