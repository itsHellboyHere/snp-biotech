"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { X, Copy, Phone, MessageCircle, ExternalLink, Check, Undo2 } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { localize } from "@/i18n/config";
import Spinner from "@/components/feedback/Spinner/Spinner";
import Skeleton from "@/components/feedback/Skeleton/Skeleton";
import ErrorState from "@/components/feedback/ErrorState/ErrorState";
import { toastError } from "@/components/feedback/apiErrors";
import { copyText } from "@/components/checkout/checkoutModel";
import { fetchAdminOrder, patchAdminOrder } from "../adminApi";
import { AD } from "../adminText";
import { money, dateTime, digitsOnly, waUrl } from "../adminFormat";
import StageBadge from "../StageBadge/StageBadge";
import StagePanel from "../StagePanel/StagePanel";
import ui from "../adminUi/adminUi.module.css";
import s from "./OrderDrawer.module.css";

// =========================================================
// Ek order — side se khulta panel (phone pe poori screen)
//   Grahak (call / WhatsApp) · pata · paudhe + bill · payment (pakka karo) · status (aage/peeche/rad)
//   · andar ka note · history. Har badlaav server se laut ke aata hai → list bhi wahi.
// =========================================================

export default function OrderDrawer({ id, onClose, onChanged }) {
  const { lang, t } = useLang();
  const [o, setO] = useState(null);
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(null); // kaunsa button chal raha
  const [utrIn, setUtrIn] = useState("");
  const [charge, setCharge] = useState("");
  const [courier, setCourier] = useState({ name: "", awb: "", url: "" });
  const [note, setNote] = useState("");
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [reason, setReason] = useState("");
  const [fieldErr, setFieldErr] = useState(null);
  const closeRef = useRef(null);
  const panelRef = useRef(null);

  const fill = useCallback((d) => {
    setO(d);
    setCharge(d.courierCharge ?? "");
    setCourier({ name: d.courier?.name ?? "", awb: d.courier?.awb ?? "", url: d.courier?.url ?? "" });
    setNote(d.adminNote ?? "");
  }, []);

  const load = useCallback(async () => {
    setErr(null);
    const r = await fetchAdminOrder(id);
    if (r.ok) fill(r.order);
    else setErr(r.error);
  }, [id, fill]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- network se order laana
    load();
  }, [load]);

  // Esc se band · khulte hi close pe focus · peeche ka page na hile
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const act = async (key, body, { okMsg } = {}) => {
    if (busy) return false;
    setBusy(key);
    setFieldErr(null);
    const r = await patchAdminOrder(id, body);
    setBusy(null);
    if (r.ok) {
      fill(r.order);
      onChanged?.(r.order);
      toast.success(okMsg ?? t(AD.d.saved));
      return true;
    }
    if (AD.err[r.error]) {
      setFieldErr(r.error);
      toast.error(t(AD.err[r.error]));
    } else toastError(r, { retry: () => act(key, body, { okMsg }) });
    return false;
  };

  const copyId = async () => {
    const ok = await copyText(id);
    toast[ok ? "success" : "error"](ok ? t(AD.d.copied) : id);
  };

  const statusUrl = `${localize(lang, "/order/status")}?o=${encodeURIComponent(id)}`;
  const rzp = o?.payment?.provider === "razorpay";
  // Online pay ki gadbad — paisa aaya par galat rakam / do baar / rad order pe (refund Razorpay dashboard se)
  const payWarn = !o
    ? ""
    : o.payIssue?.kind === "amount_mismatch"
      ? t(AD.d.payMismatch)
      : o.payIssue?.kind === "late_payment"
        ? t(AD.d.payLate)
        : o.extraPayments?.length
          ? AD.d.payExtra[lang](o.extraPayments.map((x) => x.id).join(", "))
          : "";

  return (
    <div className={s.layer}>
      <button type="button" className={s.scrim} onClick={onClose} aria-label={t(AD.d.close)} tabIndex={-1} />
      <aside ref={panelRef} className={s.panel} role="dialog" aria-modal="true" aria-labelledby="od-title">
        <header className={s.top}>
          <div className={s.topMain}>
            <h2 id="od-title" className={s.id}>
              {id}
            </h2>
            {o ? (
              <div className={s.topMeta}>
                <StageBadge stage={o.stage} />
                <span className={ui.muted}>{AD.d.created[lang](dateTime(o.createdAt, lang))}</span>
              </div>
            ) : null}
          </div>
          <button type="button" className={ui.iconBtn} onClick={copyId} aria-label={t(AD.d.copy)}>
            <Copy size={17} aria-hidden="true" />
          </button>
          <button ref={closeRef} type="button" className={ui.iconBtn} onClick={onClose} aria-label={t(AD.d.close)}>
            <X size={19} aria-hidden="true" />
          </button>
        </header>

        <div className={s.body} data-lenis-prevent>
          {err ? (
            <ErrorState error={err === "not_found" ? "generic" : err} onRetry={load} />
          ) : !o ? (
            <div className={s.skel} aria-busy="true" aria-label={t(AD.checking)}>
              <Skeleton h={96} r={16} />
              <Skeleton h={160} r={16} />
              <Skeleton h={120} r={16} />
            </div>
          ) : (
            <>
              {/* ---------- Status (sabse upar — yahi roz ka kaam) ---------- */}
              <section className={s.sec}>
                <h3 className={s.h}>{t(AD.d.stageTitle)}</h3>
                <StagePanel
                  o={o}
                  busy={busy}
                  charge={charge}
                  setCharge={setCharge}
                  courier={courier}
                  setCourier={setCourier}
                  fieldErr={fieldErr}
                  act={act}
                  confirmCancel={confirmCancel}
                  setConfirmCancel={setConfirmCancel}
                  reason={reason}
                  setReason={setReason}
                />
              </section>

              {/* ---------- Payment ---------- */}
              <section className={s.sec}>
                <h3 className={s.h}>{t(AD.d.payment)}</h3>
                <div className={s.box}>
                  <dl className={s.kv}>
                    {rzp ? (
                      <div>
                        <dt>{t(AD.d.online)}</dt>
                        <dd className={ui.num}>
                          <b>{o.payment.method ? `${o.payment.method.toUpperCase()} · ` : ""}{o.payment.payId}</b>
                        </dd>
                      </div>
                    ) : (
                      <div>
                        <dt>{t(AD.d.utr)}</dt>
                        <dd className={ui.num}>{o.payment?.utr ? <b>{o.payment.utr}</b> : <span className={s.faint}>{t(AD.d.noUtr)}</span>}</dd>
                      </div>
                    )}
                    <div>
                      <dt>{t(AD.d.total)}</dt>
                      <dd className={`${ui.num} ${s.big}`}>{money(o.total)}</dd>
                    </div>
                  </dl>
                  {payWarn ? (
                    <p className={s.payWarn} role="alert">
                      {payWarn}
                    </p>
                  ) : null}
                  {rzp ? null : (
                    <p className={o.payment?.proof ? s.proofYes : s.faint}>
                      {o.payment?.proof ? t(AD.d.shotSheet) : t(AD.d.noShot)}
                    </p>
                  )}
                  {o.paid ? (
                    <div className={s.verified}>
                      <span className={s.verifiedText}>
                        <Check size={18} aria-hidden="true" />
                        <span>{AD.d.verifiedBy[lang](o.payment?.verifiedBy ?? "admin", dateTime(o.payment?.verifiedAt, lang))}</span>
                      </span>
                      {rzp ? null : (
                      <button
                        type="button"
                        className={`${ui.btn} ${ui.ghost} ${ui.small}`}
                        onClick={() => act("unverify", { action: "unverify" })}
                        disabled={!!busy}
                      >
                        {busy === "unverify" ? <Spinner size={14} /> : <Undo2 size={15} aria-hidden="true" />}
                        <span className={ui.btnLabel}>{t(AD.d.unverify)}</span>
                      </button>)}
                    </div>
                  ) : o.stage !== "cancelled" ? (
                    <div className={s.verifyBox}>
                      {!o.payment?.utr ? (
                        <label className={ui.field}>
                          <span className={ui.label}>{t(AD.d.utrOpt)}</span>
                          <input
                            className={`${ui.input} ${fieldErr === "bad_utr" ? ui.inputBad : ""}`}
                            inputMode="numeric"
                            maxLength={12}
                            value={utrIn}
                            onChange={(e) => setUtrIn(digitsOnly(e.target.value).slice(0, 12))}
                            placeholder="123456789012"
                          />
                        </label>
                      ) : null}
                      <button
                        type="button"
                        className={`${ui.btn} ${ui.go} ${ui.block}`}
                        onClick={() => act("verify", { action: "verify", utr: utrIn })}
                        disabled={!!busy}
                      >
                        {busy === "verify" ? <Spinner size={16} /> : <Check size={18} aria-hidden="true" />}
                        <span className={ui.btnLabel}>{t(AD.d.verify)}</span>
                      </button>
                      <p className={s.hint}>{t(AD.d.verifyHint)}</p>
                    </div>
                  ) : null}
                </div>
              </section>

              {/* ---------- Grahak ---------- */}
              <section className={s.sec}>
                <h3 className={s.h}>{t(AD.d.customer)}</h3>
                <div className={s.box}>
                  <div className={s.cust}>
                    <div className={s.custMain}>
                      <p className={s.custName}>{o.name}</p>
                      <p className={`${ui.muted} ${ui.num}`}>
                        {o.phone} · {o.login ? t(AD.d.login) : t(AD.d.guest)}
                      </p>
                    </div>
                    <div className={s.custBtns}>
                      <a href={`tel:+91${digitsOnly(o.phone).slice(-10)}`} className={`${ui.btn} ${ui.ghost} ${ui.small}`}>
                        <Phone size={15} aria-hidden="true" />
                        <span className={ui.btnLabel}>{t(AD.d.call)}</span>
                      </a>
                      <a href={waUrl(o.phone)} target="_blank" rel="noopener noreferrer" className={`${ui.btn} ${ui.ghost} ${ui.small}`}>
                        <MessageCircle size={15} aria-hidden="true" />
                        <span className={ui.btnLabel}>{t(AD.d.wa)}</span>
                      </a>
                    </div>
                  </div>
                  <div className={s.addr}>
                    <p className={s.label}>{t(AD.d.address)}</p>
                    <p>
                      {o.address?.line}
                      <br />
                      {[o.address?.city, o.address?.dist, o.address?.state].filter(Boolean).join(", ")} — <b className={ui.num}>{o.address?.pin}</b>
                    </p>
                  </div>
                  {o.note ? (
                    <div className={s.addr}>
                      <p className={s.label}>{t(AD.d.custNote)}</p>
                      <p>{o.note}</p>
                    </div>
                  ) : null}
                </div>
              </section>

              {/* ---------- Paudhe + bill ---------- */}
              <section className={s.sec}>
                <h3 className={s.h}>
                  {t(AD.d.items)}
                  <span className={`${ui.tag} ${o.bulk ? ui.tagGood : ""}`}>
                    <span className={ui.tagText}>{o.bulk ? t(AD.d.wholesale) : t(AD.d.retail)}</span>
                  </span>
                </h3>
                <div className={s.box}>
                  <ul className={s.items}>
                    {o.items.map((l) => (
                      <li key={l.id} className={s.item}>
                        <span className={s.itemName}>
                          {lang === "en" ? l.nameEn : l.name}
                          <span className={`${s.itemSub} ${ui.num}`}>
                            {l.qty} × {money(l.rate)}
                          </span>
                        </span>
                        <span className={`${ui.num} ${s.itemAmt}`}>{money(l.amount)}</span>
                      </li>
                    ))}
                  </ul>
                  <dl className={s.bill}>
                    <div>
                      <dt>{t(AD.d.plantsTotal)}</dt>
                      <dd className={ui.num}>{money(o.plantsTotal)}</dd>
                    </div>
                    <div>
                      <dt>{t(AD.d.delivery)}</dt>
                      <dd className={ui.num}>
                        {o.delivery?.pending
                          ? `${money(o.delivery?.amount ?? 0)} + ${t(AD.d.deliveryPending)}`
                          : money(o.delivery?.amount ?? 0)}
                      </dd>
                    </div>
                    <div className={s.billTotal}>
                      <dt>{t(AD.d.total)}</dt>
                      <dd className={ui.num}>{money(o.total)}</dd>
                    </div>
                  </dl>
                  {o.priceMismatch && o.clientTotal != null ? (
                    <p className={s.warn}>{AD.d.clientDiff[lang](money(o.clientTotal))}</p>
                  ) : null}
                </div>
              </section>

              {/* ---------- Andar ka note ---------- */}
              <section className={s.sec}>
                <label className={ui.field}>
                  <span className={s.h}>{t(AD.d.note)}</span>
                  <textarea className={ui.input} value={note} maxLength={500} onChange={(e) => setNote(e.target.value)} />
                </label>
                {note !== (o.adminNote ?? "") ? (
                  <button
                    type="button"
                    className={`${ui.btn} ${ui.primary} ${ui.small} ${s.noteBtn}`}
                    onClick={() => act("note", { action: "note", note })}
                    disabled={!!busy}
                  >
                    {busy === "note" ? <Spinner size={14} /> : null}
                    <span className={ui.btnLabel}>{t(AD.d.saveNote)}</span>
                  </button>
                ) : null}
              </section>

              {/* ---------- History ---------- */}
              <section className={s.sec}>
                <h3 className={s.h}>{t(AD.d.history)}</h3>
                <ol className={s.hist}>
                  {[...o.history].reverse().map((h, i) => (
                    <li key={`${h.at}-${i}`} className={s.histItem}>
                      <StageBadge stage={h.status} />
                      <span className={s.histMeta}>
                        {dateTime(h.at, lang)}
                        {h.by ? ` · ${AD.d.by[lang]?.[h.by] ?? h.by}` : ""}
                        {h.note ? ` · ${h.note}` : ""}
                      </span>
                    </li>
                  ))}
                </ol>
                <a href={statusUrl} target="_blank" rel="noopener noreferrer" className={s.statusLink}>
                  <span>{t(AD.d.statusPage)}</span>
                  <ExternalLink size={14} aria-hidden="true" />
                </a>
              </section>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
