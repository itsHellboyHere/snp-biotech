"use client";

import { useState } from "react";
import { useLang } from "@/i18n/LangProvider";
import Spinner from "@/components/feedback/Spinner/Spinner";
import { AC, tx } from "../accountText";
import Sheet from "../Sheet/Sheet";
import ui from "../ui.module.css";
import s from "./ConfirmSheet.module.css";

// "Pakka?" wali chhoti sheet — icon, baat, aur do button (रहने दें · haan). danger = laal button
// onYes() → Promise (chalte waqt spinner, band karna parent ka kaam)
export default function ConfirmSheet({ Icon, title, body, yes, danger = false, onYes, onClose }) {
  const { lang } = useLang();
  const [busy, setBusy] = useState(false);
  const go = async () => {
    setBusy(true);
    await onYes();
    setBusy(false);
  };
  return (
    <Sheet title={title} onClose={onClose} busy={busy} size="sm">
      <div className={s.wrap}>
        {Icon ? (
          <span className={s.icon} data-danger={danger || undefined} aria-hidden="true">
            <Icon size={26} strokeWidth={2} />
          </span>
        ) : null}
        <p className={s.body}>{body}</p>
        <div className={s.btns}>
          <button type="button" className={`${ui.btn} ${danger ? ui.danger : ui.primary} ${ui.block}`} onClick={go} disabled={busy} aria-busy={busy || undefined}>
            {busy ? <Spinner size={17} /> : null}
            <span className={ui.lbl}>{yes}</span>
          </button>
          <button type="button" className={`${ui.btn} ${ui.soft} ${ui.block}`} onClick={onClose} disabled={busy} data-autofocus>
            <span className={ui.lbl}>{tx(AC.confirm.cancel, lang)}</span>
          </button>
        </div>
      </div>
    </Sheet>
  );
}
