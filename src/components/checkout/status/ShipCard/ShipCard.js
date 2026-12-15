"use client";

import { useEffect, useRef, useState } from "react";
import { Copy, ExternalLink, PackageCheck } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { CT } from "../../checkoutText";
import { copyText } from "../../checkoutModel";
import ui from "../../ui.module.css";
import styles from "./ShipCard.module.css";

/* Shipped: courier ka naam, tracking number, "ट्रैक करें" (sirf http/https link) */
export default function ShipCard({ courier, tracking, link }) {
  const { t } = useLang();
  const [copied, setCopied] = useState(null);
  const tm = useRef(0);
  useEffect(() => () => clearTimeout(tm.current), []);
  const safeLink = link && /^https?:\/\//i.test(link) ? link : null;

  return (
    <section className={`${ui.card} ${styles.card}`} aria-labelledby="ship-h">
      <h2 className={styles.title} id="ship-h">
        <PackageCheck size={20} strokeWidth={2} aria-hidden="true" />
        {t(CT.status.shipTitle)}
      </h2>
      <dl className={styles.rows}>
        {courier ? (
          <div>
            <dt>{t(CT.status.courier)}</dt>
            <dd>{courier}</dd>
          </div>
        ) : null}
        {tracking ? (
          <div>
            <dt>{t(CT.status.tracking)}</dt>
            <dd lang="en" className={styles.trk}>
              {tracking}
            </dd>
          </div>
        ) : null}
      </dl>
      <div className={styles.btns}>
        {safeLink ? (
          <a className={ui.btn} href={safeLink} target="_blank" rel="noopener noreferrer">
            <ExternalLink size={16} strokeWidth={2.2} aria-hidden="true" />
            {t(CT.status.track)}
          </a>
        ) : null}
        {tracking ? (
          <button
            type="button"
            className={ui.ghost}
            onClick={async () => {
              const ok = await copyText(tracking);
              setCopied(ok ? t(CT.status.trkCopied) : t(CT.sent.idNotCopied));
              clearTimeout(tm.current);
              tm.current = setTimeout(() => setCopied(null), 2500);
            }}
          >
            <Copy size={16} strokeWidth={2.2} aria-hidden="true" />
            {copied ?? t(CT.status.copyTrk)}
          </button>
        ) : null}
      </div>
    </section>
  );
}
