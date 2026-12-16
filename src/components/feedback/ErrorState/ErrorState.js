"use client";

import { useState } from "react";
import { WifiOff, ServerCrash, RotateCw } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { errorText, errorKey, RETRY } from "../apiErrors";
import Spinner from "../Spinner/Spinner";
import s from "./ErrorState.module.css";

// Data nahi aaya → saaf batao kyun + "फिर कोशिश करें" (khaali screen kabhi nahi)
export default function ErrorState({ error, onRetry, compact = false }) {
  const { lang } = useLang();
  const [busy, setBusy] = useState(false);
  const { title, sub } = errorText(error, lang);
  const net = ["network", "offline", "timeout"].includes(errorKey(error));
  const Icon = net ? WifiOff : ServerCrash;

  const retry = async () => {
    if (busy || !onRetry) return;
    setBusy(true);
    try {
      await onRetry();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={`${s.box} ${compact ? s.compact : ""}`} role="alert">
      <span className={s.icon}>
        <Icon size={compact ? 22 : 30} strokeWidth={1.8} aria-hidden="true" />
      </span>
      <div className={s.text}>
        <p className={s.title}>{title}</p>
        <p className={s.sub}>{sub}</p>
      </div>
      {onRetry ? (
        <button type="button" className={s.btn} onClick={retry} disabled={busy}>
          {busy ? <Spinner size={16} /> : <RotateCw size={16} strokeWidth={2.4} aria-hidden="true" />}
          <span className={s.lbl}>{RETRY[lang]}</span>
        </button>
      ) : null}
    </div>
  );
}
