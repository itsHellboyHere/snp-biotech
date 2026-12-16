"use client";

import { useLang } from "@/i18n/LangProvider";
import { AD } from "../adminText";
import ui from "../adminUi/adminUi.module.css";
import s from "./RateRow.module.css";

// Ek line: naam · होलसेल ₹ · रिटेल ₹ (khaali = W + retailAdd, placeholder mein dikhta)
// changed → baayein hari patti · bad → laal khaana · seed se alag → neeche chhota "लिस्ट: ₹…"
export default function RateRow({ label, sub, w, r, showR = true, retailAdd, seed, bad, onChange }) {
  const { lang, t } = useLang();
  const num = (v) => (v === "" || v == null ? null : Number(v));
  const set = (k) => (e) => {
    const v = e.target.value.replace(/\D/g, "").slice(0, 6);
    onChange(k, v === "" ? null : Number(v));
  };
  const changedW = seed && num(w) !== (seed.w ?? null);
  const changedR = seed && showR && num(r) !== (seed.r ?? null);

  return (
    <div className={s.row}>
      <div className={s.name}>
        <span className={s.label}>{label}</span>
        {sub ? <span className={s.sub}>{sub}</span> : null}
      </div>
      <label className={s.cell}>
        <span className="sr-only">
          {label} — {t(AD.r.w)}
        </span>
        <span className={s.pre} aria-hidden="true">
          ₹
        </span>
        <input
          className={`${ui.input} ${s.input} ${bad?.w ? ui.inputBad : ""}`}
          inputMode="numeric"
          value={w ?? ""}
          onChange={set("w")}
        />
        {changedW && seed.w != null ? <span className={s.seed}>{AD.r.seedWas[lang](seed.w)}</span> : null}
      </label>
      {showR ? (
        <label className={s.cell}>
          <span className="sr-only">
            {label} — {t(AD.r.rr)}
          </span>
          <span className={s.pre} aria-hidden="true">
            ₹
          </span>
          <input
            className={`${ui.input} ${s.input} ${bad?.r ? ui.inputBad : ""}`}
            inputMode="numeric"
            value={r ?? ""}
            placeholder={w != null ? AD.r.auto[lang](Number(w) + retailAdd) : ""}
            onChange={set("r")}
          />
          {changedR && seed.r != null ? <span className={s.seed}>{AD.r.seedWas[lang](seed.r)}</span> : null}
        </label>
      ) : (
        <span className={s.na}>—</span>
      )}
    </div>
  );
}
