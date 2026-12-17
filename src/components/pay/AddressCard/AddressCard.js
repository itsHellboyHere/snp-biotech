"use client";

import { MapPin, Pencil } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { stateName } from "@/components/checkout/checkoutModel";
import AddressForm from "@/components/checkout/AddressForm/AddressForm";
import SavedAddresses from "@/components/checkout/SavedAddresses/SavedAddresses";
import { PT } from "../payText";
import s from "./AddressCard.module.css";

/* Pata — bhara hua aur sahi ho to ek chhota card ("बदलें"), warna form.
   Login wale: sev pate upar chip ki tarah (tap = form bhar jaata hai). Honeypot (fax_ref) form ke andar hi. */
export default function AddressCard({ form, errors, editing, onEdit, onDone, onField, onPick, fieldRefs, honeyRef }) {
  const { lang, t } = useLang();

  if (!editing) {
    const line = [form.addr, form.city, form.dist, stateName(form.state, lang), form.pin].filter(Boolean).join(", ");
    return (
      <section className={s.card} aria-labelledby="addr-h">
        <div className={s.head}>
          <h2 id="addr-h" className={s.title}>
            <MapPin size={18} strokeWidth={2.3} aria-hidden="true" />
            {t(PT.addr.title)}
          </h2>
          <button type="button" className={s.change} onClick={onEdit}>
            <Pencil size={14} strokeWidth={2.4} aria-hidden="true" />
            <span>{t(PT.addr.change)}</span>
          </button>
        </div>
        <p className={s.who}>
          <b>{form.name}</b>
          <span lang="en">+91 {form.phone.replace(/\D/g, "").slice(-10)}</span>
        </p>
        <p className={s.line}>{line}</p>
        {/* Bot-jaal summary mein bhi rahe (form chhupa hai tab bhi value bheji jaaye) */}
        <input
          ref={honeyRef}
          type="text"
          name="fax_ref"
          tabIndex={-1}
          autoComplete="off"
          className={s.honey}
          aria-hidden="true"
          defaultValue=""
        />
      </section>
    );
  }

  return (
    <section className={s.card} aria-labelledby="addr-h">
      <div className={s.head}>
        <h2 id="addr-h" className={s.title}>
          <MapPin size={18} strokeWidth={2.3} aria-hidden="true" />
          {t(PT.addr.title)}
        </h2>
      </div>
      <SavedAddresses form={form} onPick={onPick} />
      <AddressForm form={form} errors={errors} onChange={onField} fieldRefs={fieldRefs} honeyRef={honeyRef} />
      <button type="button" className={s.done} onClick={onDone}>
        <span>{t(PT.addr.done)}</span>
      </button>
    </section>
  );
}
