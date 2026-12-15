"use client";

import { Landmark } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { CHECKOUT } from "../../checkoutData";
import { CT } from "../../checkoutText";
import CopyRow from "../CopyRow/CopyRow";
import WayHead from "../WayHead";
import styles from "../PayWays.module.css";

/* Bank transfer (IMPS/NEFT) — sirf tab dikhta hai jab checkoutData.js mein CHECKOUT.bank bhara ho */
export default function PayByBank({ n }) {
  const { t } = useLang();
  const W = CT.ways;
  const b = CHECKOUT.bank;
  if (!b) return null;
  return (
    <section className={styles.way}>
      <WayHead n={n} icon={Landmark} title={t(W.bankTitle)} />
      <div className={styles.rows}>
        <CopyRow label={t(W.bankName)} value={b.name} word={t(W.bankName)} mono={false} />
        <CopyRow label={t(W.bankAcc)} value={b.account} word={t(W.bankAcc)} big />
        <CopyRow label={t(W.bankIfsc)} value={b.ifsc} word={t(W.bankIfsc)} />
        {b.bank ? <CopyRow label={t(W.bankBank)} value={b.bank} copyAs={false} mono={false} /> : null}
      </div>
      <p className={styles.note}>{t(W.bankHow)}</p>
    </section>
  );
}
