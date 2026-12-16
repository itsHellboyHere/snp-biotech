"use client";

import { useState } from "react";
import { Home, MapPin, Pencil, Trash2, Star } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { stateName } from "@/components/checkout/checkoutModel";
import Spinner from "@/components/feedback/Spinner/Spinner";
import { AC, tx } from "../accountText";
import { addressLine } from "../accountModel";
import ui from "../ui.module.css";
import s from "./AddressCard.module.css";

// Ek saved pata. Hatane se pehle wahin poochta hai (galti se tap na ho jaaye)
export default function AddressCard({ item, isDefault, busy, onEdit, onRemove, onDefault }) {
  const { lang } = useLang();
  const L = (o) => tx(o, lang);
  const [ask, setAsk] = useState(false);
  const a = item.address ?? {};

  return (
    <article className={`${ui.card} ${s.card}`} data-default={isDefault || undefined}>
      <div className={s.head}>
        <span className={s.icon} aria-hidden="true">
          {isDefault ? <Home size={18} strokeWidth={2.2} /> : <MapPin size={18} strokeWidth={2.2} />}
        </span>
        <div className={s.who}>
          <p className={s.name}>{item.name}</p>
          <p className={s.phone} lang="en">
            +91 {item.phone}
          </p>
        </div>
        {isDefault ? (
          <span className={s.badge}>
            <span className={ui.lbl}>{L(AC.addr.def)}</span>
          </span>
        ) : null}
      </div>
      <p className={s.line}>{addressLine(a, stateName(a.state, lang))}</p>

      {ask ? (
        <div className={s.ask} role="group" aria-label={L(AC.addr.removeAsk)}>
          <p className={s.askTxt}>{L(AC.addr.removeAsk)}</p>
          <div className={s.askBtns}>
            <button type="button" className={`${ui.btn} ${ui.sm} ${ui.soft}`} onClick={() => setAsk(false)} disabled={busy}>
              <span className={ui.lbl}>{L(AC.addr.cancel)}</span>
            </button>
            <button type="button" className={`${ui.btn} ${ui.sm} ${ui.danger}`} onClick={onRemove} disabled={busy} aria-busy={busy || undefined}>
              {busy ? <Spinner size={15} /> : null}
              <span className={ui.lbl}>{L(AC.addr.removeYes)}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className={s.actions}>
          <button type="button" className={`${ui.btn} ${ui.sm} ${ui.soft}`} onClick={onEdit} disabled={busy}>
            <Pencil size={15} strokeWidth={2.4} aria-hidden="true" />
            <span className={ui.lbl}>{L(AC.addr.edit)}</span>
          </button>
          {!isDefault ? (
            <button type="button" className={`${ui.btn} ${ui.sm} ${ui.ghost}`} onClick={onDefault} disabled={busy}>
              <Star size={15} strokeWidth={2.4} aria-hidden="true" />
              <span className={ui.lbl}>{L(AC.addr.makeDef)}</span>
            </button>
          ) : null}
          <button type="button" className={`${ui.btn} ${ui.sm} ${ui.dangerText} ${s.del}`} onClick={() => setAsk(true)} disabled={busy}>
            <Trash2 size={15} strokeWidth={2.4} aria-hidden="true" />
            <span className={ui.lbl}>{L(AC.addr.remove)}</span>
          </button>
        </div>
      )}
    </article>
  );
}
