"use client";

import { Copy } from "lucide-react";
import { toast } from "sonner";
import { useLang } from "@/i18n/LangProvider";
import { CT } from "../../checkoutText";
import { copyText } from "../../checkoutModel";
import styles from "./CopyRow.module.css";

/* Ek line: chhota label · bada value · "कॉपी करें" — number, rakam, UPI ID, bank details sab isi se */
export default function CopyRow({ label, value, copyAs, word, big = false, mono = true }) {
  const { lang, t } = useLang();
  const onCopy = async () => {
    const ok = await copyText(String(copyAs ?? value));
    if (ok) toast.success(CT.ways.copied[lang](word || label));
    else toast.error(t(CT.ways.notCopied));
  };
  return (
    <div className={styles.row} data-big={big || undefined}>
      <div className={styles.text}>
        <span className={styles.label}>{label}</span>
        <span className={styles.value} lang={mono ? "en" : undefined}>
          {value}
        </span>
      </div>
      {copyAs !== false ? (
        <button
          type="button"
          className={styles.copy}
          onClick={onCopy}
          aria-label={`${t(CT.ways.copy)} — ${word || label}`}
        >
          <Copy size={16} strokeWidth={2.2} aria-hidden="true" />
          <span>{t(CT.ways.copy)}</span>
        </button>
      ) : null}
    </div>
  );
}
