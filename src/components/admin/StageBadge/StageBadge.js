"use client";

import { useLang } from "@/i18n/LangProvider";
import { AD } from "../adminText";
import s from "./StageBadge.module.css";

// Status ka rangeen pill — har stage ka apna rang + chhota bindu
export default function StageBadge({ stage, size = "md" }) {
  const { t } = useLang();
  return (
    <span className={`${s.badge} ${s[stage] ?? ""} ${size === "lg" ? s.lg : ""}`}>
      <span className={s.dot} aria-hidden="true" />
      <span className={s.text}>{t(AD.stage[stage] ?? AD.stage.received)}</span>
    </span>
  );
}
