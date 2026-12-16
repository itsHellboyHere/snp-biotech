"use client";

import { Check } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { AC, tx } from "../accountText";
import { STEPS, stepIndex, stepAt, dateTime } from "../accountModel";
import s from "./OrderTimeline.module.css";

// Khadi timeline — 4 kadam, har ek ka naam · chhoti baat · kab hua (history se)
// Poore = hara tick · abhi wala = lime dhadakta bindu · aage wale phike
export default function OrderTimeline({ order, stage }) {
  const { lang } = useLang();
  const at = stepIndex(stage);
  const allDone = stage === "shipped" || stage === "delivered";
  return (
    <ol className={s.list}>
      {STEPS.map((id, i) => {
        const state = i < at || (allDone && i === at) ? "done" : i === at ? "now" : "next";
        const when = state === "next" ? null : stepAt(order, id);
        return (
          <li key={id} className={s.step} data-state={state} aria-current={state === "now" ? "step" : undefined}>
            <span className={s.dot} aria-hidden="true">
              {state === "done" ? <Check size={14} strokeWidth={3.4} /> : null}
            </span>
            <span className={s.txt}>
              <span className={s.name}>{tx(AC.steps[id], lang)}</span>
              {state !== "next" ? <span className={s.sub}>{tx(AC.stepsSub[id], lang)}</span> : null}
              {when ? <time className={s.when}>{dateTime(when, lang)}</time> : null}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
