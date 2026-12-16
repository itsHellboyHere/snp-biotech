"use client";

import { useLang } from "@/i18n/LangProvider";
import { AC, tx } from "../accountText";
import { STEPS, stepIndex } from "../accountModel";
import s from "./OrderProgress.module.css";

// List ke liye patli line: 4 hisse, jitne kadam poore utne hare · neeche "कदम 2/4 · पेमेंट पक्का"
export default function OrderProgress({ stage }) {
  const { lang } = useLang();
  const at = stepIndex(stage);
  const done = stage === "shipped" || stage === "delivered";
  const filled = done ? STEPS.length : at + 1;
  return (
    <span className={s.wrap}>
      <span className={s.bar} role="progressbar" aria-valuemin={0} aria-valuemax={STEPS.length} aria-valuenow={filled} aria-label={tx(AC.steps[STEPS[at]], lang)}>
        {STEPS.map((id, i) => (
          <span key={id} className={s.seg} data-on={i < filled || undefined} data-now={(!done && i === at) || undefined} />
        ))}
      </span>
      <span className={s.txt}>
        <span>{AC.orders.step[lang](filled, STEPS.length)}</span> · <strong>{tx(AC.steps[STEPS[at]], lang)}</strong>
      </span>
    </span>
  );
}
