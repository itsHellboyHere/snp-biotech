"use client";

import { useId, useState } from "react";
import { toast } from "sonner";
import { useLang } from "@/i18n/LangProvider";
import { cleanPhone } from "@/components/checkout/checkoutModel";
import { saveProfile } from "@/components/auth/authClient";
import { patchSession } from "@/components/auth/sessionStore";
import { toastError } from "@/components/feedback/apiErrors";
import Spinner from "@/components/feedback/Spinner/Spinner";
import { AC, tx } from "../accountText";
import { setProfile } from "../ordersStore";
import Sheet from "../Sheet/Sheet";
import ui from "../ui.module.css";
import s from "./ProfileSheet.module.css";

// Naam + WhatsApp number badlo. Email Google ka — sirf dikhta hai.
// focus="phone" → seedha number wale khaane pe (profile ka "WhatsApp जोड़ें")
export default function ProfileSheet({ name: startName, phone: startPhone, email, focus, onClose }) {
  const { lang } = useLang();
  const L = (o) => tx(o, lang);
  const id = useId();
  const [name, setName] = useState(startName ?? "");
  const [phone, setPhone] = useState(startPhone ?? "");
  const [err, setErr] = useState({});
  const [busy, setBusy] = useState(false);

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
    if (n !== (startName ?? "")) patch.name = n;
    if (p !== (startPhone ?? "")) patch.phone = p;
    if (!Object.keys(patch).length) return onClose();
    setBusy(true);
    const r = await saveProfile(patch);
    setBusy(false);
    if (!r.ok) {
      if (r.errors) setErr(r.errors);
      return toastError(r);
    }
    patchSession({ user: { name: r.profile.name, phone: r.profile.phone } });
    setProfile(r.profile);
    toast.success(L(AC.prof.saved), { id: "profile" });
    onClose();
  };

  return (
    <Sheet
      as="form"
      onSubmit={save}
      title={L(AC.prof.title)}
      onClose={onClose}
      busy={busy}
      footer={
        <button type="submit" className={`${ui.btn} ${ui.primary} ${ui.block}`} disabled={busy} aria-busy={busy || undefined}>
          {busy ? <Spinner size={18} /> : null}
          <span className={ui.lbl}>{L(AC.prof.save)}</span>
        </button>
      }
    >
      <div className={s.fields}>
        <div className={ui.field}>
          <label className={ui.label} htmlFor={`${id}-n`}>
            {L(AC.prof.name)}
          </label>
          <input
            id={`${id}-n`}
            className={ui.input}
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            maxLength={60}
            data-autofocus={focus !== "phone" || undefined}
            aria-invalid={err.name || undefined}
            aria-describedby={err.name ? `${id}-ne` : undefined}
          />
          {err.name ? (
            <p className={ui.err} id={`${id}-ne`}>
              {L(AC.prof.errName)}
            </p>
          ) : null}
        </div>

        <div className={ui.field}>
          <label className={ui.label} htmlFor={`${id}-p`}>
            {L(AC.prof.phone)}
          </label>
          <div className={s.phoneWrap}>
            <span className={s.cc} lang="en" aria-hidden="true">
              +91
            </span>
            <input
              id={`${id}-p`}
              className={`${ui.input} ${s.phone}`}
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/[^\d+\s-]/g, ""))}
              inputMode="tel"
              autoComplete="tel-national"
              placeholder={L(AC.prof.phonePh)}
              maxLength={16}
              lang="en"
              data-autofocus={focus === "phone" || undefined}
              aria-invalid={err.phone || undefined}
              aria-describedby={`${id}-ph`}
            />
          </div>
          <p className={err.phone ? ui.err : ui.help} id={`${id}-ph`}>
            {L(err.phone ? AC.prof.errPhone : AC.prof.phoneHelp)}
          </p>
        </div>

        <div className={ui.field}>
          <label className={ui.label} htmlFor={`${id}-e`}>
            {L(AC.prof.email)}
          </label>
          <input id={`${id}-e`} className={ui.input} value={email ?? ""} readOnly lang="en" aria-describedby={`${id}-eh`} />
          <p className={ui.help} id={`${id}-eh`}>
            {L(AC.prof.emailHelp)}
          </p>
        </div>
      </div>
    </Sheet>
  );
}
