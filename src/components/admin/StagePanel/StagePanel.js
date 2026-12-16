"use client";

import { ArrowRight, Undo2, Ban, RotateCcw } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import Spinner from "@/components/feedback/Spinner/Spinner";
import { AD } from "../adminText";
import { money, nextStages, backStage, digitsOnly } from "../adminFormat";
import ui from "../adminUi/adminUi.module.css";
import s from "./StagePanel.module.css";

/* ---------- Status ke button: aage / pack pe crate charge / bhejne pe courier / peeche / rad ---------- */
export default function StagePanel({ o, busy, charge, setCharge, courier, setCourier, fieldErr, act, confirmCancel, setConfirmCancel, reason, setReason }) {
  const { lang, t } = useLang();
  const nexts = nextStages(o);
  const back = backStage[o.stage];
  const needCharge = o.deliveryPending && (o.stage === "paid" || o.stage === "received" || o.stage === "packed");
  const chargeVal = charge === "" ? undefined : Number(charge);

  if (o.stage === "cancelled") {
    return (
      <div className={s.box}>
        <button
          type="button"
          className={`${ui.btn} ${ui.ghost}`}
          onClick={() => act("reopen", { action: "stage", stage: "received" })}
          disabled={!!busy}
        >
          {busy === "reopen" ? <Spinner size={14} /> : <RotateCcw size={16} aria-hidden="true" />}
          <span className={ui.btnLabel}>{t(AD.d.reopen)}</span>
        </button>
      </div>
    );
  }

  const go = (to) => {
    const body = { action: "stage", stage: to };
    if (to === "packed" && o.deliveryPending) body.charge = chargeVal;
    if (to === "shipped") body.courier = courier;
    act(`to-${to}`, body);
  };

  return (
    <div className={s.box}>
      {/* Crate charge — pack karte waqt ya pack ke baad */}
      {needCharge ? (
        <div className={s.inline}>
          <label className={ui.field}>
            <span className={ui.label}>{t(AD.d.charge)}</span>
            <input
              className={`${ui.input} ${fieldErr === "bad_charge" ? ui.inputBad : ""}`}
              inputMode="numeric"
              value={charge}
              onChange={(e) => setCharge(digitsOnly(e.target.value).slice(0, 6))}
              placeholder="900"
            />
          </label>
          {o.stage === "packed" ? (
            <button
              type="button"
              className={`${ui.btn} ${ui.primary}`}
              onClick={() => act("charge", { action: "charge", charge: chargeVal ?? -1 })}
              disabled={!!busy || charge === "" || Number(charge) === o.courierCharge}
            >
              {busy === "charge" ? <Spinner size={14} /> : null}
              <span className={ui.btnLabel}>{t(AD.d.saveCharge)}</span>
            </button>
          ) : null}
        </div>
      ) : null}
      {needCharge ? (
        <p className={o.stage === "packed" && o.courierCharge == null ? s.warn : s.hint}>
          {o.stage === "packed" && o.courierCharge == null
            ? t(AD.d.chargeWait)
            : o.courierCharge != null
              ? `${AD.d.chargeSet[lang](money(o.courierCharge))} · ${t(AD.d.chargeHint)}`
              : t(AD.d.chargeHint)}
        </p>
      ) : null}

      {/* Courier — bhejte waqt / bhejne ke baad */}
      {o.stage === "packed" || o.stage === "courierpaid" || o.stage === "shipped" ? (
        <div className={s.courierGrid}>
          <label className={ui.field}>
            <span className={ui.label}>{t(AD.d.courierName)}</span>
            <input className={ui.input} value={courier.name} maxLength={60} onChange={(e) => setCourier({ ...courier, name: e.target.value })} placeholder="DTDC / Delhivery / ट्रक" />
          </label>
          <label className={ui.field}>
            <span className={ui.label}>{t(AD.d.awb)}</span>
            <input className={ui.input} value={courier.awb} maxLength={60} onChange={(e) => setCourier({ ...courier, awb: e.target.value })} />
          </label>
          <label className={`${ui.field} ${s.full}`}>
            <span className={ui.label}>{t(AD.d.link)}</span>
            <input className={ui.input} type="url" value={courier.url} maxLength={300} onChange={(e) => setCourier({ ...courier, url: e.target.value })} placeholder="https://" />
          </label>
          {o.stage === "shipped" ? (
            <button
              type="button"
              className={`${ui.btn} ${ui.primary} ${s.full}`}
              onClick={() => act("courier", { action: "courier", courier })}
              disabled={!!busy}
            >
              {busy === "courier" ? <Spinner size={14} /> : null}
              <span className={ui.btnLabel}>{t(AD.d.saveCourier)}</span>
            </button>
          ) : null}
        </div>
      ) : null}

      {/* Aage */}
      {nexts.length ? (
        <div className={s.nexts}>
          {nexts.map((to, i) => (
            <button
              key={to}
              type="button"
              className={`${ui.btn} ${i === 0 ? ui.primary : ui.ghost} ${s.nextBtn}`}
              onClick={() => go(to)}
              disabled={!!busy}
            >
              {busy === `to-${to}` ? <Spinner size={15} /> : <ArrowRight size={17} aria-hidden="true" />}
              <span className={ui.btnLabel}>
                {t(AD.d.moveTo)} {t(AD.stage[to])}
              </span>
            </button>
          ))}
        </div>
      ) : null}

      {/* Peeche / rad */}
      {confirmCancel ? (
        <div className={s.cancelBox} role="alertdialog" aria-label={t(AD.d.cancel)}>
          <p className={s.cancelAsk}>{t(AD.d.cancelAsk)}</p>
          <label className={ui.field}>
            <span className={ui.label}>{t(AD.d.reason)}</span>
            <input className={ui.input} value={reason} maxLength={200} onChange={(e) => setReason(e.target.value)} />
          </label>
          <div className={s.row2}>
            <button type="button" className={`${ui.btn} ${ui.ghost}`} onClick={() => setConfirmCancel(false)} disabled={!!busy}>
              <span className={ui.btnLabel}>{t(AD.d.keep)}</span>
            </button>
            <button
              type="button"
              className={`${ui.btn} ${ui.dangerSolid}`}
              onClick={async () => {
                if (await act("cancel", { action: "stage", stage: "cancelled", note: reason })) setConfirmCancel(false);
              }}
              disabled={!!busy}
            >
              {busy === "cancel" ? <Spinner size={14} /> : <Ban size={16} aria-hidden="true" />}
              <span className={ui.btnLabel}>{t(AD.d.cancelYes)}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className={s.row2}>
          {back ? (
            <button type="button" className={`${ui.btn} ${ui.ghost} ${ui.small}`} onClick={() => act("back", { action: "stage", stage: back })} disabled={!!busy}>
              {busy === "back" ? <Spinner size={14} /> : <Undo2 size={15} aria-hidden="true" />}
              <span className={ui.btnLabel}>{AD.d.back[lang](t(AD.stage[back]))}</span>
            </button>
          ) : (
            <span />
          )}
          <button type="button" className={`${ui.btn} ${ui.danger} ${ui.small}`} onClick={() => setConfirmCancel(true)} disabled={!!busy}>
            <Ban size={15} aria-hidden="true" />
            <span className={ui.btnLabel}>{t(AD.d.cancel)}</span>
          </button>
        </div>
      )}
    </div>
  );
}
