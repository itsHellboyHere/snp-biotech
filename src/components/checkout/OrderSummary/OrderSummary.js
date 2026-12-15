"use client";

import { CircleCheck, ShieldCheck, Truck } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { PLANTS } from "../checkoutData";
import { CT } from "../checkoutText";
import { money, unitRate } from "../checkoutModel";
import ui from "../ui.module.css";
import styles from "./OrderSummary.module.css";

/* Bill: chune hue paudhe, kul, delivery "पैकिंग के बाद", aur ek bada button.
   Desktop pe daayein chipka rehta hai; phone pe step 3 ke andar. */
export default function OrderSummary({ qty, totals, orderId, onPrimary, primaryLabel, stage, compact = false }) {
  const { lang, t } = useLang();
  const picked = PLANTS.map((p, i) => ({ p, q: qty[i] })).filter((x) => x.q > 0);

  return (
    <div className={`${compact ? "" : ui.card} ${styles.card}`} data-compact={compact || undefined}>
      {!compact ? (
        <div className={styles.head}>
          <h2 className={`h3 ${styles.title}`}>{t(CT.summary.title)}</h2>
          {orderId ? (
            <span className={styles.id} lang="en">
              {orderId}
            </span>
          ) : null}
        </div>
      ) : null}

      {picked.length ? (
        <ul className={styles.lines}>
          {picked.map(({ p, q }) => {
            const u = unitRate(p, totals.bulkCount);
            return (
              <li key={p.id}>
                <span className={styles.lname}>
                  {lang === "en" ? p.en : p.hi}
                  <small lang="en">
                    {" "}
                    × {q} · {money(u)}
                  </small>
                </span>
                <span className={styles.amt} lang="en">
                  {money(q * u)}
                </span>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className={styles.empty}>{t(CT.summary.empty)}</p>
      )}

      <dl className={styles.totals}>
        <div>
          <dt>
            {t(CT.summary.plantsTotal)}
            {totals.count ? <small> · {CT.summary.count[lang](totals.count)}</small> : null}
          </dt>
          <dd lang="en">{money(totals.sum)}</dd>
        </div>
        <div className={styles.muted}>
          <dt>
            <Truck size={15} strokeWidth={2} aria-hidden="true" />
            {t(CT.summary.delivery)}
          </dt>
          <dd>{t(CT.summary.deliveryLater)}</dd>
        </div>
        <div className={styles.grand}>
          <dt>{t(CT.summary.payNow)}</dt>
          <dd lang="en">{money(totals.sum)}</dd>
        </div>
      </dl>

      {/* Screenshot lag gaya / order bhej diya — "अभी ये पेमेंट करें" ki jagah hara pakka-pan */}
      {stage === "proof" || stage === "sent" ? (
        <p className={styles.done} role="status">
          <CircleCheck size={18} strokeWidth={2.2} aria-hidden="true" />
          {t(stage === "sent" ? CT.pay.sentDone : CT.pay.proofOk)}
        </p>
      ) : null}

      {onPrimary ? (
        <button type="button" className={`${ui.btn} ${ui.lime} ${ui.full}`} onClick={onPrimary}>
          {primaryLabel}
        </button>
      ) : null}

      {/* Phone (compact) pe ye baat step 1 ke notice + "डिलीवरी चार्ज: पैकिंग के बाद" mein aa chuki */}
      {!compact ? <p className={styles.note}>{t(CT.summary.deliveryNote)}</p> : null}
      <p className={styles.secure}>
        <ShieldCheck size={16} strokeWidth={2} aria-hidden="true" />
        {t(CT.summary.secure)}
      </p>
    </div>
  );
}
