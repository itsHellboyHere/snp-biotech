"use client";

import { useState } from "react";
import { CalendarDays } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { AD } from "../adminText";
import { RANGE_KEYS, ymd } from "../adminFormat";
import ui from "../adminUi/adminUi.module.css";
import s from "./DateRange.module.css";

// Tareekh: aaj / kal / 7 din / 30 din / is mahine / pichhla mahina / sab / apni tareekh (se–tak)
// value = range key · custom = { from: "YYYY-MM-DD", to: "YYYY-MM-DD" } · onChange(key, custom)
export default function DateRange({ value, custom, onChange, disabled }) {
  const { t } = useLang();
  const [draft, setDraft] = useState(() => ({
    from: custom?.from || ymd(Date.now() - 6 * 86_400_000),
    to: custom?.to || ymd(Date.now()),
  }));
  const [open, setOpen] = useState(value === "custom");
  const [today] = useState(() => ymd(Date.now())); // aaj (max tareekh)
  const bad = !draft.from || !draft.to || draft.from > draft.to;

  return (
    <div className={s.wrap}>
      <div className={s.chips} role="radiogroup" aria-label={t(AD.range.label)}>
        <CalendarDays size={17} aria-hidden="true" className={s.icon} />
        {RANGE_KEYS.map((k) => {
          const on = k === "custom" ? open || value === "custom" : value === k && !open;
          return (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={on}
              className={`${s.chip} ${on ? s.on : ""}`}
              onClick={() => {
                if (k === "custom") return setOpen(true);
                setOpen(false);
                onChange(k);
              }}
              disabled={disabled}
            >
              <span className={s.text}>{t(AD.range[k])}</span>
            </button>
          );
        })}
      </div>

      {open ? (
        <form
          className={s.custom}
          onSubmit={(e) => {
            e.preventDefault();
            if (!bad) onChange("custom", draft);
          }}
        >
          <label className={ui.field}>
            <span className={ui.label}>{t(AD.range.from)}</span>
            <input
              type="date"
              className={ui.input}
              value={draft.from}
              max={draft.to || today}
              onChange={(e) => setDraft({ ...draft, from: e.target.value })}
            />
          </label>
          <label className={ui.field}>
            <span className={ui.label}>{t(AD.range.to)}</span>
            <input
              type="date"
              className={ui.input}
              value={draft.to}
              min={draft.from}
              max={today}
              onChange={(e) => setDraft({ ...draft, to: e.target.value })}
            />
          </label>
          <button type="submit" className={`${ui.btn} ${ui.primary} ${s.apply}`} disabled={bad || disabled}>
            <span className={ui.btnLabel}>{t(AD.range.apply)}</span>
          </button>
        </form>
      ) : null}
    </div>
  );
}
