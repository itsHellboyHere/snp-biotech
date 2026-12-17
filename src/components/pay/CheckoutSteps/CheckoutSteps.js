"use client";

import { Check } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { PT } from "../payText";
import s from "./CheckoutSteps.module.css";

// टोकरी ✓ — पता — पेमेंट   (at: 1 = pata chal raha, 2 = pata ho gaya, ab pay)
export default function CheckoutSteps({ at = 1 }) {
  const { t } = useLang();
  return (
    <ol className={s.rail}>
      {PT.steps.map((label, i) => {
        const state = i < at ? "done" : i === at ? "now" : "next";
        return (
          <li key={label.en} className={s.step} data-state={state} aria-current={state === "now" ? "step" : undefined}>
            <span className={s.dot} aria-hidden="true">
              {state === "done" ? <Check size={13} strokeWidth={3.2} /> : i + 1}
            </span>
            <span className={s.label}>{t(label)}</span>
          </li>
        );
      })}
    </ol>
  );
}
