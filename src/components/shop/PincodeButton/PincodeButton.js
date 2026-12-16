"use client";

import { useEffect, useId, useRef, useState } from "react";
import { MapPin, ChevronDown } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { digits } from "@/components/checkout/checkoutModel";
import { usePincode, setPincode } from "../shared/pincodeStore";
import { ST } from "../shopText";
import s from "./PincodeButton.module.css";

// "डिलीवरी 244001 ▾" — dabao to chhota sa box: pincode likho → yaad rahe
export default function PincodeButton({ compact = false, align = "left" }) {
  const { t } = useLang();
  const pin = usePincode();
  const [open, setOpen] = useState(false);
  const [val, setVal] = useState("");
  const [bad, setBad] = useState(false);
  const boxRef = useRef(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (e.type === "keydown" ? e.key === "Escape" : !boxRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  const save = (e) => {
    e.preventDefault();
    const p = digits(val).slice(0, 6);
    if (!/^[1-9]\d{5}$/.test(p)) return setBad(true);
    setPincode(p);
    setOpen(false);
  };

  return (
    <div className={s.wrap} ref={boxRef}>
      <button
        type="button"
        className={s.btn}
        data-compact={compact ? "true" : "false"}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => {
          setVal(pin);
          setBad(false);
          setOpen((o) => !o);
        }}
      >
        <MapPin size={18} strokeWidth={2.2} aria-hidden="true" className={s.pin} />
        <span className={s.txt}>
          <span className={s.small}>{t(ST.deliverTo)}</span>
          <span className={s.big}>
            {pin || t(ST.setPin)}
            <ChevronDown size={14} strokeWidth={2.6} aria-hidden="true" />
          </span>
        </span>
      </button>
      {open ? (
        <form id={id} className={s.pop} data-align={align} onSubmit={save}>
          <label className={s.label} htmlFor={`${id}-in`}>
            {t(ST.pinTitle)}
          </label>
          <div className={s.row}>
            <input
              id={`${id}-in`}
              className={s.input}
              value={val}
              onChange={(e) => {
                setVal(digits(e.target.value).slice(0, 6));
                setBad(false);
              }}
              inputMode="numeric"
              autoComplete="postal-code"
              placeholder="244001"
              autoFocus
              aria-invalid={bad}
            />
            <button type="submit" className={s.save}>
              <span className={s.lbl}>{t(ST.pinSave)}</span>
            </button>
          </div>
          {bad ? <p className={s.err}>{t(ST.pinBad)}</p> : null}
        </form>
      ) : null}
    </div>
  );
}
