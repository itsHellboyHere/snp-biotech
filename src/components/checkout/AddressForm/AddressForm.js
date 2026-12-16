"use client";

import { useId } from "react";
import { useLang } from "@/i18n/LangProvider";
import { STATES } from "../checkoutData";
import { CT } from "../checkoutText";
import ui from "../ui.module.css";
import styles from "./AddressForm.module.css";

/* Naam, WhatsApp, pata, shahar, zila, rajya, pincode, note — partner ke page wale hi field
   fieldRefs: galti wale pehle field tak scroll/focus karne ke liye (parent deta hai)
   Profile ke "mere pate" bhi yahi form use karte hain: note={false}, honeyRef nahi (login wale, bot-jaal nahi) */
export default function AddressForm({ form, errors, onChange, fieldRefs, honeyRef, note = true }) {
  const { lang, t } = useLang();
  const id = useId();
  const F = CT.form;

  const field = (k, { label, type = "input", wide = false, ...rest }) => {
    const bad = !!errors[k];
    const common = {
      id: `${id}-${k}`,
      ref: (el) => {
        if (fieldRefs) fieldRefs.current[k] = el;
      },
      className: ui.input,
      value: form[k],
      "aria-invalid": bad || undefined,
      "aria-describedby": bad ? `${id}-${k}-err` : undefined,
      onChange: (e) => onChange(k, e.target.value),
      ...rest,
    };
    return (
      <div className={`${ui.field} ${bad ? ui.bad : ""} ${wide ? styles.wide : ""}`}>
        <label className={ui.label} htmlFor={common.id}>
          {label}
        </label>
        {type === "textarea" ? (
          <textarea {...common} />
        ) : type === "select" ? (
          <select {...common}>
            <option value="">{t(F.statePh)}</option>
            {STATES.map((s) => (
              <option key={s.hi} value={s.hi}>
                {s[lang] ?? s.hi}
              </option>
            ))}
          </select>
        ) : (
          <input {...common} />
        )}
        {bad && F.errors[k] ? (
          <p className={ui.err} id={`${id}-${k}-err`}>
            {t(F.errors[k])}
          </p>
        ) : null}
      </div>
    );
  };

  return (
    <div className={styles.grid}>
      {field("name", { label: t(F.name), autoComplete: "name", maxLength: 80, wide: true, enterKeyHint: "next" })}
      {field("phone", {
        label: t(F.phone),
        inputMode: "tel",
        autoComplete: "tel",
        maxLength: 18,
        placeholder: t(F.phonePh),
        wide: true,
        lang: "en",
        enterKeyHint: "next",
      })}
      {field("addr", { label: t(F.addr), type: "textarea", maxLength: 300, autoComplete: "street-address", wide: true, rows: 3 })}
      {field("city", { label: t(F.city), autoComplete: "address-level2", maxLength: 80, enterKeyHint: "next" })}
      {field("dist", { label: t(F.dist), maxLength: 80, enterKeyHint: "next" })}
      {field("state", { label: t(F.state), type: "select" })}
      {field("pin", {
        label: t(F.pin),
        inputMode: "numeric",
        autoComplete: "postal-code",
        maxLength: 6,
        placeholder: t(F.pinPh),
        lang: "en",
        enterKeyHint: "done",
      })}
      {/* Bot jaal — insaan ko dikhta nahi, bot bhar deta hai (Sheet use reject karta hai) */}
      {honeyRef ? (
        <input
          ref={honeyRef}
          name="fax_ref"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className={styles.honey}
          defaultValue=""
        />
      ) : null}
      {note ? field("note", { label: t(F.note), type: "textarea", maxLength: 300, wide: true, rows: 2 }) : null}
    </div>
  );
}
