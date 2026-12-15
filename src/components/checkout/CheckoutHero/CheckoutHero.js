"use client";

import { Clock, MapPin, Phone, BadgeCheck } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { CHECKOUT } from "../checkoutData";
import { CT } from "../checkoutText";
import StatusLookup from "../StatusLookup/StatusLookup";
import styles from "./CheckoutHero.module.css";

/* Upar ka dark band: title + nursery ki pehchaan (pata, phone, samay, Udyam) + 4 kadam + status box */
export default function CheckoutHero() {
  const { t } = useLang();
  const H = CT.hero;

  return (
    <header className={styles.hero}>
      <div className={`container ${styles.inner}`}>
        <div className={styles.copy}>
          <p className={`eyebrow ${styles.eyebrow}`}>
            <span className={styles.dot} aria-hidden="true" />
            {t(H.eyebrow)}
          </p>
          <h1 className={`h2 ${styles.title}`}>{t(H.title)}</h1>
          <p className={styles.line}>{t(H.line)}</p>

          <ul className={styles.facts}>
            <li>
              <MapPin size={16} strokeWidth={2} aria-hidden="true" />
              <span>{t(H.facts.address)}</span>
            </li>
            <li>
              <Phone size={16} strokeWidth={2} aria-hidden="true" />
              <span>
                {t(H.facts.phone)}:{" "}
                <a href={`tel:+91${CHECKOUT.phoneDisplay}`} lang="en">
                  {CHECKOUT.phoneDisplay}
                </a>
              </span>
            </li>
            <li>
              <Clock size={16} strokeWidth={2} aria-hidden="true" />
              <span>{t(H.facts.hours)}</span>
            </li>
            {CHECKOUT.udyam ? (
              <li>
                <BadgeCheck size={16} strokeWidth={2} aria-hidden="true" />
                <span>
                  {t(H.facts.udyam)}: <span lang="en">{CHECKOUT.udyam}</span>
                </span>
              </li>
            ) : null}
          </ul>
        </div>

        <div className={styles.side}>
          <p className={styles.howTitle}>{t(H.how)}</p>
          <ol className={styles.steps}>
            {H.steps.map((s, i) => (
              <li key={s.en}>
                <span className={styles.n} lang="en">
                  {i + 1}
                </span>
                <span>{t(s)}</span>
              </li>
            ))}
          </ol>
          <div className={styles.lookup}>
            <StatusLookup dark />
          </div>
        </div>
      </div>
    </header>
  );
}
