"use client";

import { Smartphone } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { CHECKOUT } from "../../checkoutData";
import { CT } from "../../checkoutText";
import { money } from "../../checkoutModel";
import CopyRow from "../CopyRow/CopyRow";
import WayHead from "../WayHead";
import styles from "../PayWays.module.css";

/* Tarika: mobile number pe bhejo — personal UPI pe sabse bharosemand (na warning, na ₹2,000 limit) */
export default function PayByNumber({ n, amount, easiest }) {
  const { t } = useLang();
  const W = CT.ways;
  return (
    <section className={styles.way} data-main={easiest || undefined}>
      <WayHead n={n} icon={Smartphone} title={t(W.numTitle)} badge={easiest ? t(W.easiest) : null} />
      <div className={styles.rows}>
        <CopyRow label={t(W.numLabel)} value={CHECKOUT.upiPhone} word={t(W.numberWord)} big />
        <CopyRow label={t(W.nameLabel)} value={CHECKOUT.payeeName} copyAs={false} mono={false} />
        <CopyRow label={t(W.amtLabel)} value={money(amount)} copyAs={String(amount)} word={t(W.amountWord)} big />
      </div>
      <ol className={styles.steps}>
        {t(W.numSteps).map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <CopyRow label={t(W.upiLabel)} value={CHECKOUT.upiId} word={t(W.upiWord)} />
    </section>
  );
}
