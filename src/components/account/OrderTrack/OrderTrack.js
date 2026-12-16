"use client";

import { Check } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { AC, tx } from "../accountText";
import { STEPS, stepIndex } from "../accountModel";
import s from "./OrderTrack.module.css";

// 4 kadam: ऑर्डर मिला → पेमेंट पक्का → पैक हुआ → भेज दिया
// Poore kadam hare tick, abhi wala dhadakta hua bindu, aage wale phike
export default function OrderTrack({ stage }) {
  const { lang } = useLang();
  const at = stepIndex(stage);
  const allDone = stage === "shipped" || stage === "delivered";

  return (
    <ol className={s.track} style={{ "--p": at / (STEPS.length - 1) }} aria-label={tx(AC.status[stage] ?? AC.status.received, lang)}>
      {STEPS.map((id, i) => {
        const state = i < at || (allDone && i === at) ? "done" : i === at ? "now" : "next";
        return (
          <li key={id} className={s.step} data-state={state} aria-current={state === "now" ? "step" : undefined}>
            <span className={s.dot}>{state === "done" ? <Check size={13} strokeWidth={3.4} aria-hidden="true" /> : null}</span>
            <span className={s.lbl}>{tx(AC.steps[id], lang)}</span>
          </li>
        );
      })}
    </ol>
  );
}
