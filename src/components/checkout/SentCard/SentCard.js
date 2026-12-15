"use client";

import { useState } from "react";
import { CheckCircle2, Copy, ExternalLink, Loader2, XCircle } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { CT } from "../checkoutText";
import { copyText } from "../checkoutModel";
import ui from "../ui.module.css";
import styles from "./SentCard.module.css";

/* WhatsApp dabane ke baad: Sheet mein save hua ya nahi + order number + status page */
export default function SentCard({ id, state, statusHref }) {
  const { t } = useLang();
  const [msg, setMsg] = useState(null);
  const S = CT.sent;

  const Icon = state === "ok" ? CheckCircle2 : state === "fail" ? XCircle : Loader2;

  return (
    <div className={styles.card} data-state={state ?? "wait"} role="status" aria-live="polite">
      <div className={styles.top}>
        <Icon className={styles.icon} size={22} strokeWidth={2.2} aria-hidden="true" />
        <div className={styles.titles}>
          <h3 className={styles.title}>{t(S.title)}</h3>
          <p className={styles.state}>{t(state === "ok" ? S.ok : state === "fail" ? S.fail : S.wait)}</p>
        </div>
      </div>

      <div className={styles.idRow}>
        <span className={styles.kicker}>{t(S.yourNo)}</span>
        <span className={styles.id} lang="en">
          {id}
        </span>
      </div>

      <div className={styles.btns}>
        <button
          type="button"
          className={ui.ghost}
          onClick={async () => {
            const ok = await copyText(id);
            setMsg({ text: t(ok ? S.idCopied : S.idNotCopied), bad: !ok });
          }}
        >
          <Copy size={16} strokeWidth={2.2} aria-hidden="true" />
          {t(S.copyId)}
        </button>
        <a className={ui.btn} href={statusHref}>
          <ExternalLink size={16} strokeWidth={2.2} aria-hidden="true" />
          {t(S.open)}
        </a>
      </div>
      {msg ? <p className={`${ui.msg} ${msg.bad ? ui.msgBad : ""}`}>{msg.text}</p> : null}
      <p className={styles.small}>{t(S.change)}</p>
      <p className={styles.small}>{t(S.later)}</p>
    </div>
  );
}
