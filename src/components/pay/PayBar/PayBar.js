"use client";

import { Lock } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { money } from "@/components/checkout/checkoutModel";
import { PT } from "../payText";
import s from "./PayBar.module.css";

/* "₹X पेमेंट करें" — phone pe neeche chipka bar (kul + button), desktop pe bill ke andar seedha button
   variant: "bar" | "inline" */
export default function PayBar({ amount, onPay, busy = false, disabled = false, variant = "bar", hint }) {
  const { lang, t } = useLang();
  // Bar mein kul baayein dikh raha hai — button chhota ("पेमेंट करें"); bill ke andar poora ("₹X पेमेंट करें")
  const btn = (
    <button type="button" className={s.btn} onClick={onPay} disabled={busy || disabled} aria-busy={busy || undefined}>
      <Lock size={17} strokeWidth={2.4} aria-hidden="true" />
      <span>{variant === "bar" ? t(PT.payShort) : PT.pay[lang](money(amount))}</span>
    </button>
  );
  if (variant === "inline") return <div className={s.inline}>{btn}</div>;
  return (
    <div className={s.bar}>
      <div className={s.sum}>
        <span className={s.label}>{hint || t(PT.toPay)}</span>
        <b lang="en">{money(amount)}</b>
      </div>
      {btn}
    </div>
  );
}
