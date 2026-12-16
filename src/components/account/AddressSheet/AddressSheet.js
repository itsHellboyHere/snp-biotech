"use client";

import { useRef, useState } from "react";
import { Trash2 } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import AddressForm from "@/components/checkout/AddressForm/AddressForm";
import { validateForm, FIELD_ORDER, cleanPhone, digits } from "@/components/checkout/checkoutModel";
import Spinner from "@/components/feedback/Spinner/Spinner";
import { AC, tx } from "../accountText";
import { toForm } from "../accountModel";
import Sheet from "../Sheet/Sheet";
import ui from "../ui.module.css";
import s from "./AddressSheet.module.css";

// Naya pata / pata badlo / hatao — sab ek sheet mein. Form wahi jo checkout ka.
// onSave(form, makeDefault) / onRemove() → Promise<boolean> (true = ho gaya, sheet band)
export default function AddressSheet({ item, isDefault, canDefault, startDefault, onSave, onRemove, onClose }) {
  const { lang } = useLang();
  const L = (o) => tx(o, lang);
  const [form, setForm] = useState(() => toForm(item));
  const [errors, setErrors] = useState({});
  const [makeDef, setMakeDef] = useState(Boolean(startDefault));
  const [busy, setBusy] = useState(null); // "save" | "remove"
  const [askRemove, setAskRemove] = useState(false);
  const fieldRefs = useRef({});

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
      fieldRefs.current[FIELD_ORDER.find((k) => errs[k])]?.focus();
      return;
    }
    setBusy("save");
    const ok = await onSave({ ...form, phone: cleanPhone(form.phone), pin: digits(form.pin) }, makeDef);
    setBusy(null);
    if (ok) onClose();
  };

  const remove = async () => {
    setBusy("remove");
    const ok = await onRemove();
    setBusy(null);
    if (ok) onClose();
  };

  const hasErr = Object.values(errors).some(Boolean);

  return (
    <Sheet
      as="form"
      onSubmit={submit}
      title={L(item ? AC.addr.edit : AC.addr.add)}
      onClose={onClose}
      busy={Boolean(busy)}
      size="lg"
      footer={
        <>
          {hasErr ? (
            <p className={ui.err} role="alert">
              {L(AC.addr.fix)}
            </p>
          ) : null}
          <button type="submit" className={`${ui.btn} ${ui.primary} ${ui.block}`} disabled={Boolean(busy)} aria-busy={busy === "save" || undefined}>
            {busy === "save" ? <Spinner size={18} /> : null}
            <span className={ui.lbl}>{L(AC.addr.save)}</span>
          </button>
        </>
      }
    >
      <AddressForm form={form} errors={errors} onChange={onChange} fieldRefs={fieldRefs} note={false} />

      {canDefault && !isDefault ? (
        <label className={s.check}>
          <input type="checkbox" checked={makeDef} onChange={(e) => setMakeDef(e.target.checked)} />
          <span className={s.box} aria-hidden="true" />
          <span>{L(AC.addr.asDefault)}</span>
        </label>
      ) : null}

      {item && onRemove ? (
        askRemove ? (
          <div className={s.ask} role="group" aria-label={L(AC.addr.removeAsk)}>
            <p className={s.askTxt}>{L(AC.addr.removeAsk)}</p>
            <div className={s.askBtns}>
              <button type="button" className={`${ui.btn} ${ui.sm} ${ui.soft}`} onClick={() => setAskRemove(false)} disabled={Boolean(busy)}>
                <span className={ui.lbl}>{L(AC.confirm.cancel)}</span>
              </button>
              <button type="button" className={`${ui.btn} ${ui.sm} ${ui.danger}`} onClick={remove} disabled={Boolean(busy)} aria-busy={busy === "remove" || undefined}>
                {busy === "remove" ? <Spinner size={15} /> : null}
                <span className={ui.lbl}>{L(AC.addr.removeYes)}</span>
              </button>
            </div>
          </div>
        ) : (
          <button type="button" className={s.remove} onClick={() => setAskRemove(true)} disabled={Boolean(busy)}>
            <Trash2 size={17} strokeWidth={2.3} aria-hidden="true" />
            <span className={ui.lbl}>{L(AC.addr.remove)}</span>
          </button>
        )
      ) : null}
    </Sheet>
  );
}
