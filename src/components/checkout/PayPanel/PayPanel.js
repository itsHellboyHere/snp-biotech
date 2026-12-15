"use client";

import { AlertTriangle, Copy, MessageCircle } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { CT } from "../checkoutText";
import { money, waLink } from "../checkoutModel";
import UpiTerminal from "../UpiTerminal/UpiTerminal";
import ProofFields from "../ProofFields/ProofFields";
import SentCard from "../SentCard/SentCard";
import ui from "../ui.module.css";
import styles from "./PayPanel.module.css";

/* Order banne ke baad — 3 bade, gin-ne layak kadam (kam padhe-likhe kisan bhi samjhein):
   ① rakam bhejo (QR / UPI app)  ② UTR + screenshot  ③ WhatsApp pe order bhejo
   Copy / message dekhna jaise dusre raste neeche band dibbe mein. */
function Kadam({ n, title, sub }) {
  return (
    <div className={styles.kadam}>
      <span className={styles.num} lang="en" aria-hidden="true">
        {n}
      </span>
      <div className={styles.kText}>
        <h3 className={styles.kTitle}>{title}</h3>
        {sub ? <p className={styles.kSub}>{sub}</p> : null}
      </div>
    </div>
  );
}

export default function PayPanel({
  order,
  message,
  utr,
  onUtr,
  shot,
  onShot,
  proofErr,
  utrRef,
  shotRef,
  sendRef,
  onSendClick,
  onCopy,
  copyMsg,
  sentBox,
  sentState,
  statusHref,
}) {
  const { lang, t } = useLang();
  return (
    <div className={styles.flow}>
      {/* ---------- 1. Paise bhejo ---------- */}
      <section className={styles.part} aria-label={CT.pay.k1[lang](money(order.total))}>
        <Kadam n={1} title={CT.pay.k1[lang](money(order.total))} sub={t(CT.pay.k1sub)} />
        <div className={styles.panel}>
          <UpiTerminal
            amount={order.total}
            note={order.id}
            title={t(CT.pay.payNow)}
            idLabel={t(CT.pay.orderNo)}
            idValue={order.id}
          />
        </div>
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
      </section>

      {/* ---------- 2. Saboot ---------- */}
      <section className={styles.part} aria-label={t(CT.pay.k2)}>
        <Kadam n={2} title={t(CT.pay.k2)} sub={t(CT.pay.k2sub)} />
        <ProofFields
          utrOptional
          utr={utr}
          onUtr={onUtr}
          shot={shot}
          onShot={onShot}
          errors={proofErr}
          utrRef={utrRef}
          shotRef={shotRef}
        />
      </section>

      {/* ---------- 3. Bhejo ---------- */}
      <section ref={sendRef} className={styles.part} aria-label={t(CT.pay.k3)}>
        <Kadam n={3} title={t(CT.pay.k3)} sub={t(CT.pay.k3sub)} />
        <a
          className={`${ui.btn} ${ui.wa} ${ui.full} ${styles.send}`}
          href={waLink(message)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onSendClick}
        >
          <MessageCircle size={22} strokeWidth={2.2} aria-hidden="true" />
          {t(CT.pay.send)}
        </a>
        {sentBox ? <SentCard id={order.id} state={sentState} statusHref={statusHref} /> : null}
        <p className={styles.small}>{t(CT.pay.statusInfo)}</p>

        <details className={styles.more}>
          <summary>{t(CT.pay.more)}</summary>
          <div className={styles.moreBody}>
            <button type="button" className={`${ui.ghost} ${ui.full}`} onClick={onCopy}>
              <Copy size={16} strokeWidth={2.2} aria-hidden="true" />
              {t(CT.pay.copy)}
            </button>
            {copyMsg ? (
              <p className={`${ui.msg} ${copyMsg.bad ? ui.msgBad : ""}`} role="status">
                {copyMsg.text}
              </p>
            ) : null}
            <textarea
              className={`${ui.input} ${styles.text}`}
              readOnly
              value={message}
              aria-label={t(CT.pay.textLabel)}
              rows={10}
            />
          </div>
        </details>
      </section>
    </div>
  );
}
