"use client";

import { Smartphone } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { CHECKOUT } from "../../checkoutData";
import { CT } from "../../checkoutText";
import { money } from "../../checkoutModel";
import CopyRow from "../CopyRow/CopyRow";
import WayHead from "../WayHead";
import styles from "../PayWays.module.css";

/* Bahut patle phone pe UPI ID "@" se pehle hi toote (9568555404 / @ybl), beech se nahi */
function upiParts(id) {
  const at = id.indexOf("@");
  if (at < 0) return id;
  return (
    <>
      {id.slice(0, at)}
      <wbr />
      {id.slice(at)}
    </>
  );
}

/* Tarika: UPI ID ya mobile number pe bhejo — ₹2,000 se upar wale orders ke liye yahi (koi limit/warning nahi) */
export default function PayByNumber({ n, amount, main }) {
  const { t } = useLang();
  const W = CT.ways;
  return (
    <section className={styles.way} data-main={main || undefined}>
      <WayHead n={n} icon={Smartphone} title={t(W.numTitle)} badge={main ? t(W.forYou) : null} />
      <div className={styles.rows}>
        <CopyRow label={t(W.upiLabel)} value={upiParts(CHECKOUT.upiId)} copyAs={CHECKOUT.upiId} word={t(W.upiWord)} />
        <CopyRow label={t(W.orNum)} value={CHECKOUT.upiPhone} word={t(W.numberWord)} big />
        <CopyRow label={t(W.nameLabel)} value={CHECKOUT.payeeName} copyAs={false} mono={false} />
        <CopyRow label={t(W.amtLabel)} value={money(amount)} copyAs={String(amount)} word={t(W.amountWord)} big />
      </div>
      <ol className={styles.steps}>
        {t(W.numSteps).map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
    </section>
  );
}
