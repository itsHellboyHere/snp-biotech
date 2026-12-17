"use client";

import { useEffect, useRef } from "react";
import { RotateCw, X } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { money } from "@/components/checkout/checkoutModel";
import Sapling from "../Sapling/Sapling";
import { PT } from "../payText";
import s from "./PayFlow.module.css";

/* =========================================================
   Payment ke dauraan poori screen — har padaav ek line + paudha badhta hai
   phase: creating · opening · paying · verifying · success · failed · dismissed · pending · resume
   Razorpay ki window isi ke upar khulti hai; band hote hi yahi dikhta hai (kabhi khaali checkout nahi).
   ========================================================= */

const LEVEL = {
  creating: 0,
  resume: 1,
  opening: 1,
  paying: 1,
  verifying: 2,
  success: 3,
  pending: 2,
};
const BUSY = new Set(["creating", "opening", "verifying", "resume"]);

export default function PayFlow({ phase, amount, orderId, reason, onRetry, onClose, onStatus }) {
  const { lang, t } = useLang();
  const F = PT.flow;
  const boxRef = useRef(null);
  const open = Boolean(phase);
  const fail = phase === "failed" || phase === "dismissed";

  // Khulte hi focus andar (screen reader + keyboard); Esc sirf tab jab koi kaam chal nahi raha
  useEffect(() => {
    if (!open) return;
    const el = boxRef.current?.querySelector("[data-autofocus]") ?? boxRef.current;
    el?.focus({ preventScroll: true });
  }, [open, phase]);

  useEffect(() => {
    if (!open) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape" && (phase === "failed" || phase === "dismissed")) onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, phase, onClose]);

  if (!open) return null;

  const title = {
    creating: t(F.creating),
    opening: t(F.opening),
    paying: t(F.paying),
    verifying: t(F.verifying),
    success: t(F.success),
    failed: t(F.failed),
    dismissed: t(F.dismissed),
    pending: t(F.pending),
    resume: t(F.resume),
  }[phase];
  const sub = {
    creating: t(F.creatingSub),
    opening: t(F.openingSub),
    paying: t(F.payingSub),
    verifying: t(F.verifyingSub),
    success: F.successSub[lang](money(amount)),
    failed: reason || t(F.failedSub),
    dismissed: t(F.dismissedSub),
    pending: t(F.pendingSub),
    resume: t(F.verifyingSub),
  }[phase];

  return (
    <div className={s.scrim} data-phase={phase}>
      <div
        ref={boxRef}
        className={s.box}
        role="dialog"
        aria-modal="true"
        aria-labelledby="payflow-h"
        aria-describedby="payflow-p"
        tabIndex={-1}
      >
        {fail ? (
          <button type="button" className={s.x} onClick={onClose} aria-label={t(F.close)}>
            <X size={22} strokeWidth={2.2} aria-hidden="true" />
          </button>
        ) : null}

        <Sapling level={LEVEL[phase] ?? 1} fail={fail} />

        <div className={s.text} aria-live="polite" aria-busy={BUSY.has(phase) || undefined}>
          <h2 id="payflow-h" className={s.h}>
            {title}
          </h2>
          <p id="payflow-p" className={s.p}>
            {sub}
          </p>
          {fail && reason ? <p className={s.p2}>{t(F.failedSub)}</p> : null}
        </div>

        {BUSY.has(phase) ? (
          <span className={s.dots} aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        ) : null}

        {orderId && (phase === "success" || phase === "pending" || fail) ? (
          <p className={s.id}>
            <span>{t(F.orderNo)}</span>
            <b lang="en">{orderId}</b>
          </p>
        ) : null}

        {fail ? (
          <div className={s.actions}>
            <button type="button" className={s.primary} onClick={onRetry} data-autofocus>
              <RotateCw size={18} strokeWidth={2.4} aria-hidden="true" />
              <span>{t(PT.retry)}</span>
            </button>
            <button type="button" className={s.ghost} onClick={onClose}>
              {t(F.close)}
            </button>
          </div>
        ) : null}

        {phase === "pending" ? (
          <div className={s.actions}>
            <button type="button" className={s.primary} onClick={onStatus} data-autofocus>
              <span>{t(F.toStatus)}</span>
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
