"use client";

import { AlertTriangle, Send } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { CT } from "../../checkoutText";
import UpiTerminal from "../../UpiTerminal/UpiTerminal";
import ProofFields from "../../ProofFields/ProofFields";
import ui from "../../ui.module.css";
import styles from "./CourierPay.module.css";

/* Packed + charge > 0: courier charge ka QR (note = "<id>-C") → UTR + screenshot → bhejo */
export default function CourierPay({ id, charge, utr, onUtr, shot, onShot, errors, utrRef, busy, msg, onSend }) {
  const { t } = useLang();
  const S = CT.status;
  return (
    <section className={styles.panel} aria-label={t(S.courierTitle)} id="courier-pay">
      <UpiTerminal
        amount={charge}
        note={`${id}-C`}
        title={t(S.courierTitle)}
        idLabel={t(CT.pay.orderNo)}
        idValue={id}
        lines={[t(S.courierLine), t(S.courierWeight)]}
      />
      <div className={styles.body}>
        <div className={`${ui.callout} ${ui.calloutRed}`}>
          <AlertTriangle size={18} strokeWidth={2} aria-hidden="true" />
          <span>
            <b>{t(CT.pay.careful)}:</b> {t(CT.pay.carefulLines)[0]}
          </span>
        </div>
        <ProofFields utr={utr} onUtr={onUtr} shot={shot} onShot={onShot} errors={errors} utrRef={utrRef} />
        <button type="button" className={`${ui.btn} ${ui.full}`} onClick={onSend} disabled={busy} aria-busy={busy || undefined}>
          <Send size={18} strokeWidth={2.2} aria-hidden="true" />
          {t(S.sendProof)}
        </button>
        {msg ? (
          <p className={`${ui.msg} ${msg.bad ? ui.msgBad : ""}`} role="status">
            {msg.text}
          </p>
        ) : null}
      </div>
    </section>
  );
}
