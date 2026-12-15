"use client";

import { AlertTriangle } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { CHECKOUT } from "../checkoutData";
import { CT } from "../checkoutText";
import { money, waLink } from "../checkoutModel";
import PayWays from "../PayWays/PayWays";
import ui from "../ui.module.css";
import styles from "./UpiTerminal.module.css";

/* Dark "payment terminal": upar rakam + order number, neeche payment ke tareeke (PayWays)
   Order (note = order id) aur courier (note = id-C), dono yahi use karte hain */
export default function UpiTerminal({ amount, note, title, idLabel, idValue, lines }) {
  const { t } = useLang();
  return (
    <div className={styles.terminal}>
      <div className={styles.amountRow}>
        <div className={styles.amountCol}>
          <p className={styles.kicker}>{title}</p>
          <p className={styles.amount} lang="en">
            {money(amount)}
          </p>
        </div>
        {idValue ? (
          <div className={styles.idBox}>
            <span className={styles.kicker}>{idLabel}</span>
            <span className={styles.id} lang="en">
              {idValue}
            </span>
          </div>
        ) : null}
      </div>

      {lines?.length ? (
        <div className={styles.lines}>
          {lines.map((l) => (
            <p key={l}>{l}</p>
          ))}
        </div>
      ) : null}

      {amount > CHECKOUT.bigNote ? (
        <div className={ui.callout}>
          <AlertTriangle size={18} strokeWidth={2} aria-hidden="true" />
          <span>
            {t(CT.pay.big)}{" "}
            <a className={ui.link} href={waLink()} target="_blank" rel="noopener noreferrer">
              {t(CT.pay.bigLink)}
            </a>
          </span>
        </div>
      ) : null}

      {/* Payment ke tareeke: number / QR / bank / ऐप link — device aur rakam ke hisaab se */}
      <PayWays amount={amount} note={note} />
    </div>
  );
}
