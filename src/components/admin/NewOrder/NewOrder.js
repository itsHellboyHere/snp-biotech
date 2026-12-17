"use client";

import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Trash2, Sprout, Check } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { PLANTS, STATES } from "@/components/checkout/checkoutData";
import { totals, unitRate, emptyQty, validateForm, FIELD_ORDER, EMPTY_FORM, clampQty, cleanPhone, digits } from "@/components/checkout/checkoutModel";
import { pricingNow } from "@/lib/shared/pricing";
import QtyStepper from "@/components/plants/QtyStepper/QtyStepper";
import Spinner from "@/components/feedback/Spinner/Spinner";
import { toastError } from "@/components/feedback/apiErrors";
import { createAdminOrder } from "../adminApi";
import { AD } from "../adminText";
import { money, digitsOnly } from "../adminFormat";
import PlantFinder from "../PlantFinder/PlantFinder";
import CustomerPicker from "../CustomerPicker/CustomerPicker";
import ui from "../adminUi/adminUi.module.css";
import s from "./NewOrder.module.css";

// =========================================================
// Admin: kisi ke liye bhi order (phone / WhatsApp / nursery counter)
//   Grahak ka pata + paudhe (khojo, ginti) → bill wahi jo website pe (totals) → server DB rate se dobara ginta hai
//   "पेमेंट मिल चुका" → order seedha "पेमेंट पक्का" mein
// =========================================================

const FIELD_KEY = { name: "name", phone: "phone", addr: "line", city: "city", dist: "dist", state: "state", pin: "pin" };

export default function NewOrder({ onCreated }) {
  const { lang, t } = useLang();
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [qty, setQty] = useState(emptyQty);
  const [order, setOrder] = useState([]); // jodne ka kram (list mein naya neeche)
  const [paid, setPaid] = useState(false);
  const [utr, setUtr] = useState("");
  const [busy, setBusy] = useState(false);
  const [plantErr, setPlantErr] = useState(false);
  const [cust, setCust] = useState(null); // chuna purana grahak { uid|null, name, email, addresses, addrIdx }
  const refs = useRef({});

  const p = pricingNow();
  const tot = useMemo(() => totals(qty, p), [qty, p]);
  const picked = useMemo(() => new Set(order), [order]);
  const idx = (id) => PLANTS.findIndex((x) => x.id === id);

  const setField = (k, v) => {
    let val = v;
    if (k === "pin") val = digitsOnly(v).slice(0, 6);
    if (k === "phone") val = v.replace(/[^\d+\s-]/g, "").slice(0, 16);
    const next = { ...form, [k]: val };
    setForm(next);
    if (errors[k]) setErrors((e) => ({ ...e, [k]: validateForm(next)[k] }));
  };

  const add = (id) => {
    const i = idx(id);
    if (i < 0) return;
    setQty((q) => q.map((x, j) => (j === i ? Math.max(1, x) : x)));
    setOrder((o) => (o.includes(id) ? o : [...o, id]));
    setPlantErr(false);
  };
  const setN = (id, n) => {
    const i = idx(id);
    const v = clampQty(n);
    setQty((q) => q.map((x, j) => (j === i ? v : x)));
    if (!v) setOrder((o) => o.filter((x) => x !== id));
  };

  // Purana grahak chuna → form bharo (pata = chuna hua ya pehla). uid ho to order uske khaate mein.
  const pickCustomer = (c, a, i = 0) => {
    setCust({ ...c, addrIdx: a ? i : -1 });
    setForm((f) => ({
      ...f,
      name: a?.name || c.name || f.name,
      phone: a?.phone || c.phone || f.phone,
      addr: a?.address?.line ?? f.addr,
      city: a?.address?.city ?? f.city,
      dist: a?.address?.dist ?? f.dist,
      state: STATES.some((st) => st.hi === a?.address?.state) ? a.address.state : f.state,
      pin: a?.address?.pin ?? f.pin,
    }));
    setErrors({});
  };

  const reset = () => {
    setCust(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setQty(emptyQty());
    setOrder([]);
    setPaid(false);
    setUtr("");
    setPlantErr(false);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const errs = validateForm(form);
    setErrors(errs);
    const noPlants = tot.units === 0;
    setPlantErr(noPlants);
    const firstBad = FIELD_ORDER.find((k) => errs[k]);
    if (firstBad || noPlants) {
      toast.error(noPlants && !firstBad ? t(AD.n.needPlants) : t(AD.n.fix));
      if (firstBad) refs.current[firstBad]?.focus();
      return;
    }
    if (utr && utr.length !== 12) {
      toast.error(t(AD.err.bad_utr));
      return;
    }
    setBusy(true);
    const r = await createAdminOrder({
      name: form.name.trim(),
      phone: cleanPhone(form.phone),
      address: { line: form.addr.trim(), city: form.city.trim(), dist: form.dist.trim(), state: form.state, pin: digits(form.pin) },
      note: form.note.trim(),
      items: PLANTS.map((pl, i) => ({ plantId: pl.id, qty: qty[i] })).filter((x) => x.qty > 0),
      paid,
      utr,
      uid: cust?.uid || undefined,
    });
    setBusy(false);
    if (r.ok) {
      toast.success(AD.n.done[lang](r.order.id));
      reset();
      onCreated?.(r.order);
      return;
    }
    if (r.error === "demo_mode") {
      toast.error(t(AD.err.demo_mode));
      return;
    }
    if (r.error === "bad_user") {
      setCust(null);
      toast.error(t(AD.err.bad_user));
      return;
    }
    if (r.error === "invalid" && r.errors) {
      const map = Object.fromEntries(Object.entries(FIELD_KEY).map(([k, v]) => [v, k]));
      setErrors(Object.fromEntries(Object.keys(r.errors).map((k) => [map[k] ?? k, true])));
      toast.error(t(AD.n.fix));
      return;
    }
    toastError(r, { retry: () => submit(e) });
  };

  const field = (k, label, props = {}) => (
    <label className={`${ui.field} ${props.wide ? s.wide : ""}`}>
      <span className={ui.label}>{label}</span>
      <input
        ref={(el) => (refs.current[k] = el)}
        className={`${ui.input} ${errors[k] ? ui.inputBad : ""}`}
        value={form[k]}
        onChange={(e) => setField(k, e.target.value)}
        aria-invalid={errors[k] ? "true" : undefined}
        {...(props.input ?? {})}
      />
      {errors[k] ? <span className={ui.fieldErr}>{t(AD.n.fieldErr[FIELD_KEY[k]])}</span> : null}
    </label>
  );

  const toBulk = Math.max(0, p.bulkFrom - tot.bulkCount);
  const d = tot.delivery;

  return (
    <form className={s.wrap} onSubmit={submit} noValidate>
      <header className={s.head}>
        <h1 className={s.title}>{t(AD.n.title)}</h1>
        <p className={ui.muted}>{t(AD.n.sub)}</p>
      </header>

      <div className={s.grid}>
        <div className={s.left}>
          {/* ---------- Paudhe ---------- */}
          <section className={`${ui.card} ${ui.cardPad} ${s.sec}`}>
            <h2 className={ui.h2}>{t(AD.n.plants)}</h2>
            <PlantFinder picked={picked} bulkCount={tot.bulkCount} onAdd={add} />
            {order.length ? (
              <ul className={s.lines}>
                {order.map((id) => {
                  const i = idx(id);
                  const pl = PLANTS[i];
                  const rate = unitRate(pl, tot.bulkCount, p);
                  return (
                    <li key={id} className={s.line}>
                      <span className={s.lineName}>
                        {lang === "en" ? pl.en : pl.hi}
                        <span className={`${s.lineSub} ${ui.num}`}>
                          {money(rate)} × {qty[i]} = <b>{money(rate * qty[i])}</b>
                        </span>
                      </span>
                      <div className={s.lineCtl}>
                        <QtyStepper value={qty[i]} onChange={(n) => setN(id, n)} label={lang === "en" ? pl.en : pl.hi} />
                        <button type="button" className={ui.iconBtn} onClick={() => setN(id, 0)} aria-label={`${t(AD.n.remove)} — ${pl.hi}`}>
                          <Trash2 size={16} aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className={`${s.none} ${plantErr ? s.noneBad : ""}`}>
                <Sprout size={22} aria-hidden="true" />
                <span>
                  <b>{plantErr ? t(AD.n.needPlants) : t(AD.n.none)}</b>
                  <br />
                  {t(AD.n.noneSub)}
                </span>
              </div>
            )}
          </section>

          {/* ---------- Grahak ---------- */}
          <section className={`${ui.card} ${ui.cardPad} ${s.sec}`}>
            <h2 className={ui.h2}>{t(AD.n.customer)}</h2>
            <CustomerPicker picked={cust} onPick={pickCustomer} onClear={() => setCust(null)} />
            <div className={s.fields}>
              {field("name", t(AD.n.name), { input: { autoComplete: "off", maxLength: 60 } })}
              {field("phone", t(AD.n.phone), { input: { inputMode: "tel", autoComplete: "off" } })}
              {field("addr", t(AD.n.line), { wide: true, input: { maxLength: 200, autoComplete: "off" } })}
              {field("city", t(AD.n.city), { input: { maxLength: 60 } })}
              {field("dist", t(AD.n.dist), { input: { maxLength: 60 } })}
              <label className={ui.field}>
                <span className={ui.label}>{t(AD.n.state)}</span>
                <select
                  ref={(el) => (refs.current.state = el)}
                  className={`${ui.input} ${errors.state ? ui.inputBad : ""}`}
                  value={form.state}
                  onChange={(e) => setField("state", e.target.value)}
                >
                  <option value="">{t(AD.n.pickState)}</option>
                  {STATES.map((st) => (
                    <option key={st.hi} value={st.hi}>
                      {lang === "en" ? st.en : st.hi}
                    </option>
                  ))}
                </select>
                {errors.state ? <span className={ui.fieldErr}>{t(AD.n.fieldErr.state)}</span> : null}
              </label>
              {field("pin", t(AD.n.pin), { input: { inputMode: "numeric" } })}
              <label className={`${ui.field} ${s.wide}`}>
                <span className={ui.label}>{t(AD.n.note)}</span>
                <textarea className={ui.input} value={form.note} maxLength={300} onChange={(e) => setField("note", e.target.value)} />
              </label>
            </div>
          </section>
        </div>

        {/* ---------- Bill (desktop pe chipka rahe) ---------- */}
        <aside className={s.right}>
          <section className={`${ui.card} ${ui.cardPad} ${s.bill}`}>
            <h2 className={ui.h2}>{t(AD.n.bill)}</h2>
            <p className={`${ui.tag} ${tot.bulk ? ui.tagGood : ""} ${s.rateType}`}>
              <span className={ui.tagText}>{AD.n.rateType[lang](tot.bulk)}</span>
            </p>
            {!tot.bulk && tot.units > 0 && toBulk > 0 ? <p className={ui.muted}>{AD.n.toBulk[lang](toBulk)}</p> : null}
            <dl className={s.sum}>
              <div>
                <dt>{AD.stats.plants[lang](tot.count)}</dt>
                <dd className={ui.num}>{money(tot.sum)}</dd>
              </div>
              {d.fruit?.n ? (
                <div>
                  <dt>{AD.n.deliveryFruit[lang](d.fruit.n, d.fruit.per)}</dt>
                  <dd className={ui.num}>{money(d.fruit.amount)}</dd>
                </div>
              ) : null}
              {d.crate?.n ? (
                <div>
                  <dt>{AD.n.deliveryCrateUnit[lang](d.crate.n, d.crate.per)}</dt>
                  <dd className={ui.num}>{money(d.crate.amount)}</dd>
                </div>
              ) : null}
              {d.other?.n ? (
                <div>
                  <dt>{AD.n.deliveryOther[lang](d.other.n, d.other.per)}</dt>
                  <dd className={ui.num}>{d.pending ? "—" : money(d.other.amount)}</dd>
                </div>
              ) : null}
              {d.pending ? <p className={s.pending}>{t(AD.n.deliveryCrate)}</p> : null}
              <div className={s.grand}>
                <dt>{t(AD.n.grand)}</dt>
                <dd className={ui.num}>{money(tot.grand)}</dd>
              </div>
            </dl>

            <label className={s.toggle}>
              <input type="checkbox" checked={paid} onChange={(e) => setPaid(e.target.checked)} />
              <span className={s.switch} aria-hidden="true" />
              <span className={s.toggleText}>
                <b>{t(AD.n.paid)}</b>
                <span>{t(AD.n.paidSub)}</span>
              </span>
            </label>
            <label className={ui.field}>
              <span className={ui.label}>{t(AD.n.utr)}</span>
              <input
                className={`${ui.input} ${utr && utr.length !== 12 ? ui.inputBad : ""}`}
                inputMode="numeric"
                value={utr}
                onChange={(e) => setUtr(digitsOnly(e.target.value).slice(0, 12))}
                placeholder="123456789012"
              />
            </label>

            <button type="submit" className={`${ui.btn} ${ui.go} ${ui.block} ${s.submit}`} disabled={busy}>
              {busy ? <Spinner size={16} /> : <Check size={18} aria-hidden="true" />}
              <span className={ui.btnLabel}>{busy ? t(AD.n.creating) : `${t(AD.n.create)} · ${money(tot.grand)}`}</span>
            </button>
            <button type="button" className={`${ui.btn} ${ui.ghost} ${ui.small} ${ui.block}`} onClick={reset} disabled={busy}>
              <span className={ui.btnLabel}>{t(AD.n.reset)}</span>
            </button>
          </section>
        </aside>
      </div>
    </form>
  );
}
