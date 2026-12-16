"use client";

import { useId, useImperativeHandle, useRef, useState } from "react";
import { toast } from "sonner";
import { useLang } from "@/i18n/LangProvider";
import { cleanPhone } from "@/components/checkout/checkoutModel";
import { saveProfile } from "@/components/auth/authClient";
import { patchSession } from "@/components/auth/sessionStore";
import { toastError } from "@/components/feedback/apiErrors";
import Spinner from "@/components/feedback/Spinner/Spinner";
import { AC, tx } from "../accountText";
import ui from "../ui.module.css";
import s from "./ProfileEditor.module.css";

// Naam + WhatsApp number badlo. Email Google ka — sirf dikhta hai.
// ref.focusPhone() — profile card ke "WhatsApp नंबर जोड़ें" se seedha yahan
export default function ProfileEditor({ profile, email, onSaved, ref }) {
  const { lang } = useLang();
  const L = (o) => tx(o, lang);
  const id = useId();
  const startName = profile?.name ?? "";
  const startPhone = profile?.phone ?? "";
  const [name, setName] = useState(startName);
  const [phone, setPhone] = useState(startPhone);
  const [err, setErr] = useState({});
  const [busy, setBusy] = useState(false);
  const phoneRef = useRef(null);

  useImperativeHandle(ref, () => ({
    focusPhone: () => {
      phoneRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
      setTimeout(() => phoneRef.current?.focus({ preventScroll: true }), 350);
    },
  }));

  const save = async (e) => {
    e.preventDefault();
    if (busy) return;
    const n = name.replace(/\s+/g, " ").trim();
    const p = phone.trim() ? cleanPhone(phone) : "";
    const bad = {};
    if (n.length < 2) bad.name = true;
    if (p && !/^[6-9]\d{9}$/.test(p)) bad.phone = true;
    setErr(bad);
    if (Object.keys(bad).length) return;
    const patch = {};
    if (n !== startName) patch.name = n;
    if (p !== startPhone) patch.phone = p;
    if (!Object.keys(patch).length) return toast.message(L(AC.set.nothing), { id: "profile" });
    setBusy(true);
    const r = await saveProfile(patch);
    setBusy(false);
    if (!r.ok) {
      if (r.errors) setErr(r.errors);
      return toastError(r);
    }
    patchSession({ user: { name: r.profile.name, phone: r.profile.phone } });
    onSaved?.(r.profile);
    setPhone(r.profile.phone);
    toast.success(L(AC.set.saved), { id: "profile" });
  };

  return (
    <form className={s.form} onSubmit={save} noValidate>
      <div className={ui.field}>
        <label className={ui.label} htmlFor={`${id}-n`}>
          {L(AC.set.name)}
        </label>
        <input
          id={`${id}-n`}
          className={ui.input}
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="name"
          maxLength={60}
          aria-invalid={err.name || undefined}
          aria-describedby={err.name ? `${id}-ne` : undefined}
        />
        {err.name ? (
          <p className={ui.err} id={`${id}-ne`}>
            {L(AC.set.errName)}
          </p>
        ) : null}
      </div>

      <div className={ui.field}>
        <label className={ui.label} htmlFor={`${id}-p`}>
          {L(AC.set.phone)}
        </label>
        <div className={s.phoneWrap}>
          <span className={s.cc} lang="en" aria-hidden="true">
            +91
          </span>
          <input
            id={`${id}-p`}
            ref={phoneRef}
            className={`${ui.input} ${s.phone}`}
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/[^\d+\s-]/g, ""))}
            inputMode="tel"
            autoComplete="tel-national"
            placeholder={L(AC.set.phonePh)}
            maxLength={16}
            lang="en"
            aria-invalid={err.phone || undefined}
            aria-describedby={err.phone ? `${id}-pe` : undefined}
          />
        </div>
        {err.phone ? (
          <p className={ui.err} id={`${id}-pe`}>
            {L(AC.set.errPhone)}
          </p>
        ) : null}
      </div>

      <div className={ui.field}>
        <label className={ui.label} htmlFor={`${id}-e`}>
          {L(AC.set.email)}
        </label>
        <input id={`${id}-e`} className={ui.input} value={email ?? ""} readOnly lang="en" aria-describedby={`${id}-eh`} />
        <p className={ui.help} id={`${id}-eh`}>
          {L(AC.set.emailNote)}
        </p>
      </div>

      <button type="submit" className={`${ui.btn} ${ui.primary} ${s.save}`} disabled={busy} aria-busy={busy || undefined}>
        {busy ? <Spinner size={17} /> : null}
        <span className={ui.lbl}>{L(AC.set.save)}</span>
      </button>
    </form>
  );
}
