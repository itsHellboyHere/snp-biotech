"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { localize } from "@/i18n/config";
import { CT } from "../checkoutText";
import { ID_RE } from "../checkoutModel";
import ui from "../ui.module.css";
import styles from "./StatusLookup.module.css";

/* "पहले से ऑर्डर किया है?" — order number → status page */
export default function StatusLookup({ dark = false, initial = "", onGo }) {
  const { lang, t } = useLang();
  const router = useRouter();
  const id = useId();
  const [v, setV] = useState(initial);
  const [bad, setBad] = useState(false);

  const go = (e) => {
    e.preventDefault();
    const val = v.trim().toUpperCase();
    if (!ID_RE.test(val)) return setBad(true);
    if (onGo) return onGo(val);
    router.push(`${localize(lang, "/order/status")}?o=${encodeURIComponent(val)}`);
  };

  return (
    <form className={styles.box} data-dark={dark || undefined} onSubmit={go} noValidate>
      <div className={styles.titles}>
        <p className={styles.title}>{t(CT.lookup.title)}</p>
        <p className={styles.line}>{t(CT.lookup.line)}</p>
      </div>
      <div className={`${styles.row} ${bad ? ui.bad : ""}`}>
        <label className="sr-only" htmlFor={`${id}-o`}>
          {t(CT.lookup.label)}
        </label>
        <input
          id={`${id}-o`}
          className={`${ui.input} ${ui.num} ${styles.input}`}
          placeholder="SNP-1215-AB7K9Q"
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="go"
          maxLength={16}
          value={v}
          aria-invalid={bad || undefined}
          onChange={(e) => {
            setV(e.target.value.toUpperCase());
            setBad(false);
          }}
          lang="en"
        />
        <button type="submit" className={`${ui.btn} ${dark ? ui.lime : ""} ${styles.go}`}>
          {t(CT.lookup.go)}
          <ArrowRight size={18} strokeWidth={2.2} aria-hidden="true" />
        </button>
      </div>
      {bad ? <p className={`${ui.err} ${styles.err}`}>{t(CT.lookup.bad)}</p> : null}
    </form>
  );
}
