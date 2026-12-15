"use client";

import { Check } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { CT } from "../checkoutText";
import styles from "./StepProgress.module.css";

/* Phone checkout ke upar chipki patti: [1 पौधे] — [2 पता] — [3 पेमेंट]
   Jo kadam ho chuke / khul sakte hain, un pe tap karke wapas ja sakte hain */
export default function StepProgress({ step, canGo, onGo }) {
  const { lang, t } = useLang();
  const W = CT.wiz;
  return (
    <nav className={styles.bar} aria-label={t(W.navLabel)}>
      <p className={styles.count}>
        <span lang="en">{step}</span>/<span lang="en">3</span> · {t(W.steps[step - 1])}
      </p>
      <ol className={styles.list}>
        {W.steps.map((s, i) => {
          const n = i + 1;
          const state = n < step ? "done" : n === step ? "now" : "todo";
          const open = n !== step && canGo(n);
          return (
            <li key={s.en} data-state={state}>
              <button
                type="button"
                className={styles.btn}
                onClick={() => open && onGo(n)}
                aria-disabled={!open || undefined}
                aria-current={n === step ? "step" : undefined}
                tabIndex={open ? 0 : -1}
              >
                <span className={styles.dot} aria-hidden="true">
                  {state === "done" ? <Check size={13} strokeWidth={3} /> : <span lang="en">{n}</span>}
                </span>
                <span className={styles.label}>{s[lang] ?? s.hi}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
