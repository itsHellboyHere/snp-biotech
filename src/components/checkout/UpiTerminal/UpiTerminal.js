"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Copy, ScanLine, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { useLang } from "@/i18n/LangProvider";
import { CHECKOUT } from "../checkoutData";
import { CT } from "../checkoutText";
import { copyText, money, upiLink, waLink } from "../checkoutModel";
import UpiQr from "../UpiQr/UpiQr";
import ui from "../ui.module.css";
import styles from "./UpiTerminal.module.css";

/* Dark "payment terminal": rakam + QR + UPI ID (copy / app kholo)
   Order (note = order id) aur courier (note = id-C), dono yahi use karte hain */
export default function UpiTerminal({ amount, note, title, idLabel, idValue, lines }) {
  const { t } = useLang();
  const link = upiLink(amount, note);
  const [msg, setMsg] = useState(null); // { text, bad }
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copyUpi = async () => {
    const ok = await copyText(CHECKOUT.upiId);
    setMsg({ text: t(ok ? CT.pay.upiCopied : CT.pay.upiNotCopied), bad: !ok });
    if (ok) toast.success(t(CT.pay.upiCopied));
    else toast.error(t(CT.pay.upiNotCopied));
  };
  const openApp = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      if (!document.hidden) setMsg({ text: t(CT.pay.noApp), bad: true });
    }, 2500);
  };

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

      <div className={styles.qrRow}>
        <div className={styles.qrCol}>
          <UpiQr link={link} amount={amount} label={`UPI QR — ${money(amount)}`} />
          <p className={styles.scan}>
            <ScanLine size={16} strokeWidth={2} aria-hidden="true" />
            {t(CT.pay.scan)}
          </p>
        </div>

        <div className={styles.upiCol}>
          <div className={styles.upiBox}>
            <span className={styles.kicker}>{t(CT.pay.upiId)}</span>
            <span className={styles.upi} lang="en">
              {CHECKOUT.upiId}
            </span>
            <span className={styles.payee}>
              {t(CT.pay.payee)}: <span lang="en">{CHECKOUT.payeeName} (SNP Biotech)</span>
            </span>
          </div>
          <div className={styles.btns}>
            <a className={`${ui.btn} ${ui.lime}`} href={link} onClick={openApp}>
              <Smartphone size={18} strokeWidth={2.2} aria-hidden="true" />
              {t(CT.pay.openApp)}
            </a>
            <button type="button" className={`${ui.ghost} ${ui.ghostDark}`} onClick={copyUpi}>
              <Copy size={16} strokeWidth={2.2} aria-hidden="true" />
              {t(CT.pay.copyUpi)}
            </button>
          </div>
          {msg ? (
            <p className={`${styles.msg} ${msg.bad ? styles.msgBad : ""}`} role="status">
              {msg.text}
            </p>
          ) : null}
          <p className={styles.how}>{t(CT.pay.howScan)}</p>
        </div>
      </div>
    </div>
  );
}
