"use client";

import { useLang } from "@/i18n/LangProvider";
import { AC, tx } from "../accountText";
import ui from "../ui.module.css";
import s from "./StatusBadge.module.css";

export const TONE = { received: "warn", paid: "info", packed: "info", courierpaid: "info", shipped: "ok", delivered: "ok", cancelled: "bad" };

// Order ki halat ka pill — rang halat se (peela jaanch, neela kaam chalu, hara bhej diya, laal rad)
// size="lg" → order detail ke upar
export default function StatusBadge({ stage, size = "md" }) {
  const { lang } = useLang();
  return (
    <span className={s.badge} data-tone={TONE[stage] ?? "warn"} data-size={size}>
      <span className={s.dot} aria-hidden="true" />
      <span className={ui.lbl}>{tx(AC.status[stage] ?? AC.status.received, lang)}</span>
    </span>
  );
}
