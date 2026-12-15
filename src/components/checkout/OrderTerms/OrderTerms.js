"use client";

import { Check } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { CHECKOUT } from "../checkoutData";
import { CT } from "../checkoutText";
import ui from "../ui.module.css";
import styles from "./OrderTerms.module.css";

/* "ज़रूरी बातें" — partner ke page wali shartein + CHECKOUT.extraTerms */
export default function OrderTerms() {
  const { lang, t } = useLang();
  const list = [...CT.terms.list(CHECKOUT)[lang], ...CHECKOUT.extraTerms.map((x) => t(x))];
  return (
    <section className={`${ui.card} ${styles.card}`} aria-labelledby="terms-h">
      <h2 className={`h3 ${styles.title}`} id="terms-h">
        {t(CT.terms.title)}
      </h2>
      <ul className={styles.list}>
        {list.map((x) => (
          <li key={x}>
            <Check size={16} strokeWidth={2.6} aria-hidden="true" />
            <span>{x}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
