"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import AddressForm from "@/components/checkout/AddressForm/AddressForm";
import { validateForm, FIELD_ORDER, cleanPhone, digits } from "@/components/checkout/checkoutModel";
import Spinner from "@/components/feedback/Spinner/Spinner";
import { AC, tx } from "../accountText";
import { toForm } from "../accountModel";
import ui from "../ui.module.css";
import s from "./AddressSheet.module.css";

// Naya pata / pata badlo — phone pe neeche se sheet, desktop pe beech mein.
// Form wahi jo checkout ka (ek jaise khaane, ek jaise niyam). Esc / bahar tap = band.
// onSave(form, makeDefault) → Promise<boolean> (true = sev hua, sheet band)
export default function AddressSheet({ item, canDefault, startDefault, onSave, onClose }) {
  const { lang } = useLang();
  const L = (o) => tx(o, lang);
  const [form, setForm] = useState(() => toForm(item));
  const [errors, setErrors] = useState({});
  const [makeDef, setMakeDef] = useState(Boolean(startDefault));
  const [busy, setBusy] = useState(false);
  const fieldRefs = useRef({});
  const boxRef = useRef(null);

  // Khulte hi: page ka scroll band, pehle khaane pe focus · band hote hi focus wapas
  useEffect(() => {
    const back = document.activeElement;
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    const t = setTimeout(() => fieldRefs.current.name?.focus({ preventScroll: true }), 60);
    return () => {
      clearTimeout(t);
      root.style.overflow = prev;
      back?.focus?.({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && !busy) onClose();
      // Tab dialog ke andar hi ghoome
      if (e.key === "Tab" && boxRef.current) {
        const f = [...boxRef.current.querySelectorAll("button, input, select, textarea, a[href]")].filter((el) => !el.disabled && el.tabIndex !== -1);
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [busy, onClose]);

  const onChange = (k, v) => {
    const val = k === "phone" ? v.replace(/[^\d+\s-]/g, "") : k === "pin" ? digits(v).slice(0, 6) : v;
    setForm((f) => ({ ...f, [k]: val }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: false }));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const errs = validateForm(form);
    if (Object.keys(errs).length) {
      setErrors(errs);
      const first = FIELD_ORDER.find((k) => errs[k]);
      fieldRefs.current[first]?.focus();
      return;
    }
    setBusy(true);
    const ok = await onSave({ ...form, phone: cleanPhone(form.phone), pin: digits(form.pin) }, makeDef);
    setBusy(false);
    if (ok) onClose();
  };

  const title = L(item ? AC.addr.sheetEdit : AC.addr.sheetAdd);
  const hasErr = Object.values(errors).some(Boolean);

  return (
    <div className={s.scrim} onMouseDown={(e) => e.target === e.currentTarget && !busy && onClose()}>
      <form
        ref={boxRef}
        className={s.sheet}
        role="dialog"
        aria-modal="true"
        aria-labelledby="addr-sheet-title"
        onSubmit={submit}
        noValidate
      >
        <header className={s.head}>
          <span className={s.grab} aria-hidden="true" />
          <h2 id="addr-sheet-title" className={s.title}>
            {title}
          </h2>
          <button type="button" className={s.close} onClick={onClose} disabled={busy} aria-label={L(AC.addr.close)}>
            <X size={20} strokeWidth={2.4} aria-hidden="true" />
          </button>
        </header>

        <div className={s.body} data-lenis-prevent>
          <AddressForm form={form} errors={errors} onChange={onChange} fieldRefs={fieldRefs} note={false} />
          {canDefault ? (
            <label className={s.check}>
              <input type="checkbox" checked={makeDef} onChange={(e) => setMakeDef(e.target.checked)} />
              <span className={s.box} aria-hidden="true" />
              <span>{L(AC.addr.asDefault)}</span>
            </label>
          ) : null}
        </div>

        <footer className={s.foot}>
          {hasErr ? (
            <p className={ui.err} role="alert">
              {L(AC.addr.fix)}
            </p>
          ) : null}
          <button type="submit" className={`${ui.btn} ${ui.primary} ${s.save}`} disabled={busy} aria-busy={busy || undefined}>
            {busy ? <Spinner size={18} /> : null}
            <span className={ui.lbl}>{L(AC.addr.save)}</span>
          </button>
        </footer>
      </form>
    </div>
  );
}
