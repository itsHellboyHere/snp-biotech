"use client";

import { AlertTriangle, Copy, MessageCircle } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { CT } from "../checkoutText";
import { waLink } from "../checkoutModel";
import UpiTerminal from "../UpiTerminal/UpiTerminal";
import ProofFields from "../ProofFields/ProofFields";
import SentCard from "../SentCard/SentCard";
import ui from "../ui.module.css";
import styles from "./PayPanel.module.css";

/* Order banne ke baad: rakam + QR (dark "terminal") → UTR + screenshot → WhatsApp pe bhejo
   Partner ke page ka flow hi — bas ek jagah, saaf. */
export default function PayPanel({
  order,
  message,
  utr,
  onUtr,
  shot,
  onShot,
  proofErr,
  utrRef,
  onSendClick,
  onCopy,
  copyMsg,
  sentBox,
  sentState,
  statusHref,
}) {
  const { t } = useLang();
  return (
    <div className={styles.panel}>
      <UpiTerminal amount={order.total} note={order.id} title={t(CT.pay.payNow)} idLabel={t(CT.pay.orderNo)} idValue={order.id} />

      {/* ---------- Light: savdhan + saboot + bhejo ---------- */}
      <div className={styles.body}>
        <div className={`${ui.callout} ${ui.calloutRed}`}>
          <AlertTriangle size={18} strokeWidth={2} aria-hidden="true" />
          <div>
            <b>{t(CT.pay.careful)}:</b>
            <ul className={styles.careful}>
              {t(CT.pay.carefulLines).map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className={styles.proof}>
          <h3 className={styles.proofTitle}>{t(CT.pay.proofTitle)}</h3>
          <ProofFields utr={utr} onUtr={onUtr} shot={shot} onShot={onShot} errors={proofErr} utrRef={utrRef} />
        </div>

        <div className={styles.actions}>
          <a
            className={`${ui.btn} ${ui.wa} ${ui.full}`}
            href={waLink(message)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onSendClick}
          >
            <MessageCircle size={20} strokeWidth={2.2} aria-hidden="true" />
            {t(CT.pay.send)}
          </a>
          <button type="button" className={`${ui.ghost} ${ui.full}`} onClick={onCopy}>
            <Copy size={16} strokeWidth={2.2} aria-hidden="true" />
            {t(CT.pay.copy)}
          </button>
          {copyMsg ? (
            <p className={`${ui.msg} ${copyMsg.bad ? ui.msgBad : ""}`} role="status">
              {copyMsg.text}
            </p>
          ) : null}
          <p className={styles.small}>{t(CT.pay.sendNote)}</p>
        </div>

        {sentBox ? <SentCard id={order.id} state={sentState} statusHref={statusHref} /> : null}

        <p className={styles.small}>{t(CT.pay.statusInfo)}</p>

        <details className={styles.preview}>
          <summary>{t(CT.pay.showText)}</summary>
          <textarea className={`${ui.input} ${styles.text}`} readOnly value={message} aria-label={t(CT.pay.textLabel)} rows={10} />
        </details>
      </div>
    </div>
  );
}
