"use client";

import { AD } from "../adminText";
import ui from "../adminUi/adminUi.module.css";

// Order ke chhote tag — payment ka haal + crate / rate farak / admin ne banaya / Sheet nahi gaya
export function PayTag({ o, t }) {
  if (o.stage === "cancelled") return null;
  if (o.paid)
    return (
      <span className={`${ui.tag} ${ui.tagGood}`}>
        <span className={ui.tagText}>{t(AD.tag.paid)}</span>
      </span>
    );
  if (o.utr || o.proof)
    return (
      <span className={`${ui.tag} ${ui.tagInfo}`}>
        <span className={ui.tagText}>{t(AD.tag.proof)}</span>
      </span>
    );
  return (
    <span className={`${ui.tag} ${ui.tagWarn}`}>
      <span className={ui.tagText}>{t(AD.tag.noProof)}</span>
    </span>
  );
}

export function ExtraTags({ o, t }) {
  return (
    <>
      {o.deliveryPending ? (
        <span className={ui.tag}>
          <span className={ui.tagText}>{t(AD.tag.crate)}</span>
        </span>
      ) : null}
      {o.priceMismatch ? (
        <span className={`${ui.tag} ${ui.tagBad}`}>
          <span className={ui.tagText}>{t(AD.tag.mismatch)}</span>
        </span>
      ) : null}
      {o.source === "admin" ? (
        <span className={ui.tag}>
          <span className={ui.tagText}>{t(AD.tag.admin)}</span>
        </span>
      ) : null}
      {o.sheetOk === false ? (
        <span className={`${ui.tag} ${ui.tagBad}`}>
          <span className={ui.tagText}>{t(AD.tag.sheetFail)}</span>
        </span>
      ) : null}
    </>
  );
}
