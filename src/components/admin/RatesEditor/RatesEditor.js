"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Search, AlertTriangle } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import Spinner from "@/components/feedback/Spinner/Spinner";
import Skeleton from "@/components/feedback/Skeleton/Skeleton";
import ErrorState from "@/components/feedback/ErrorState/ErrorState";
import { toastError } from "@/components/feedback/apiErrors";
import { fetchAdminPricing, saveAdminPricing } from "../adminApi";
import { AD } from "../adminText";
import { dateTime } from "../adminFormat";
import RateRow from "../RateRow/RateRow";
import DeliveryEditor from "../DeliveryEditor/DeliveryEditor";
import ui from "../adminUi/adminUi.module.css";
import s from "./RatesEditor.module.css";

// =========================================================
// Rate badlo — DB (config/pricing). Save pe poori site + naye order turant naye rate pe.
//   Draft browser mein · kitne badlaav (neeche patti) · save se pehle "pakka?" · galat khaane laal
// =========================================================

const clone = (x) => JSON.parse(JSON.stringify(x));
const slabToRows = (o) =>
  Object.entries(o)
    .map(([k, v]) => [Number(k), v])
    .sort((a, b) => a[0] - b[0]);
const rowsToSlab = (rows) => Object.fromEntries(rows.filter(([k, v]) => k != null && v != null).map(([k, v]) => [String(k), v]));

// Kitne ank badle (purane se)
function diffCount(a, b) {
  if (!a || !b) return 0;
  let n = 0;
  const walk = (x, y) => {
    if (x && typeof x === "object" && y && typeof y === "object") {
      for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k]);
    } else if ((x ?? null) !== (y ?? null)) n++;
  };
  walk(a, b);
  return n;
}

export default function RatesEditor() {
  const { lang, t } = useLang();
  const [base, setBase] = useState(null); // server se: { pricing, seed, shape, version, … }
  const [draft, setDraft] = useState(null);
  const [slab, setSlab] = useState([]);
  const [err, setErr] = useState(null);
  const [q, setQ] = useState("");
  const [bad, setBad] = useState(() => new Set());
  const [ask, setAsk] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setErr(null);
    const r = await fetchAdminPricing();
    if (!r.ok) return setErr(r.error);
    setBase(r);
    setDraft(clone(r.pricing));
    setSlab(slabToRows(r.pricing.delivery.other.slab));
    setBad(new Set());
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- network se rate laana
    load();
  }, [load]);

  const body = useMemo(() => {
    if (!draft) return null;
    const b = clone(draft);
    b.delivery.other.slab = rowsToSlab(slab);
    return b;
  }, [draft, slab]);

  const changes = useMemo(() => (base && body ? diffCount(base.pricing, body) : 0), [base, body]);

  const setPlant = (id, vid, k, v) =>
    setDraft((d) => {
      const n = clone(d);
      if (vid) n.plants[id].varieties[vid][k] = v;
      else n.plants[id][k] = v;
      return n;
    });

  const setTop = (k, v) => setDraft((d) => ({ ...d, [k]: v }));

  const setDelivery = (path, v) =>
    setDraft((d) => {
      const n = clone(d);
      const keys = path.split(".");
      let o = n.delivery;
      keys.slice(0, -1).forEach((k) => (o = o[k]));
      o[keys.at(-1)] = v;
      return n;
    });

  const shape = useMemo(() => {
    if (!base) return [];
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return base.shape;
    return base.shape.filter((p) => {
      const hay = `${p.hi} ${p.en} ${p.id} ${p.varieties.map((v) => `${v.hi} ${v.en}`).join(" ")}`.toLowerCase();
      return words.every((w) => hay.includes(w));
    });
  }, [base, q]);

  const save = async () => {
    setBusy(true);
    const r = await saveAdminPricing(body);
    setBusy(false);
    setAsk(false);
    if (r.ok) {
      toast.success(AD.r.saved[lang](r.version));
      if (r.warn?.length) toast.warning(AD.r.warn[lang](r.warn.length), { description: r.warn.join(", "), duration: 12000 });
      load();
      return;
    }
    if (r.error === "demo_mode") {
      toast.error(t(AD.err.demo_mode));
      return;
    }
    if (r.error === "invalid" && Array.isArray(r.bad)) {
      setBad(new Set(r.bad));
      toast.error(AD.r.bad[lang](r.bad.length));
      return;
    }
    toastError(r, { retry: save });
  };

  if (err) {
    return (
      <div className={`${ui.card} ${ui.cardPad}`}>
        <ErrorState error={err} onRetry={load} />
      </div>
    );
  }
  if (!draft) {
    return (
      <div className={s.wrap} aria-busy="true" aria-label={t(AD.checking)}>
        <Skeleton w="50%" h={30} />
        <Skeleton h={120} r={20} />
        <Skeleton h={420} r={20} />
      </div>
    );
  }

  const badOf = (id, vid) => ({
    w: bad.has(vid ? `${id}.${vid}.w` : `${id}.w`),
    r: bad.has(vid ? `${id}.${vid}.r` : `${id}.r`),
  });

  return (
    <div className={s.wrap}>
      <header className={s.head}>
        <h1 className={s.title}>{t(AD.r.title)}</h1>
        <p className={ui.muted}>{t(AD.r.sub)}</p>
        {base.exists ? (
          <p className={s.ver}>{AD.r.version[lang](base.version, base.updatedBy, base.updatedAt ? dateTime(base.updatedAt, lang) : "")}</p>
        ) : (
          <p className={s.notice}>
            <AlertTriangle size={18} aria-hidden="true" />
            <span>{t(AD.r.notInDb)}</span>
          </p>
        )}
      </header>

      {/* ---------- Aam niyam ---------- */}
      <section className={`${ui.card} ${ui.cardPad} ${s.sec}`}>
        <h2 className={ui.h2}>{t(AD.r.general)}</h2>
        <div className={s.general}>
          <label className={ui.field}>
            <span className={ui.label}>{t(AD.r.bulkFrom)}</span>
            <input
              className={`${ui.input} ${s.num} ${bad.has("bulkFrom") ? ui.inputBad : ""}`}
              inputMode="numeric"
              value={draft.bulkFrom ?? ""}
              onChange={(e) => setTop("bulkFrom", e.target.value === "" ? null : Number(e.target.value.replace(/\D/g, "").slice(0, 5)))}
            />
            <span className={s.help}>{t(AD.r.bulkFromHint)}</span>
          </label>
          <label className={ui.field}>
            <span className={ui.label}>{t(AD.r.retailAdd)}</span>
            <input
              className={`${ui.input} ${s.num} ${bad.has("retailAdd") ? ui.inputBad : ""}`}
              inputMode="numeric"
              value={draft.retailAdd ?? ""}
              onChange={(e) => setTop("retailAdd", e.target.value === "" ? null : Number(e.target.value.replace(/\D/g, "").slice(0, 5)))}
            />
            <span className={s.help}>{t(AD.r.retailAddHint)}</span>
          </label>
        </div>
      </section>

      {/* ---------- Paudhe ---------- */}
      <section className={`${ui.card} ${ui.cardPad} ${s.sec}`}>
        <div className={s.plantsHead}>
          <h2 className={ui.h2}>{t(AD.r.plants)}</h2>
          <label className={s.search}>
            <Search size={17} aria-hidden="true" className={s.searchIcon} />
            <span className="sr-only">{t(AD.r.find)}</span>
            <input type="search" className={`${ui.input} ${s.searchInput}`} placeholder={t(AD.r.find)} value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
        </div>
        <div className={s.colHead} aria-hidden="true">
          <span />
          <span>{t(AD.r.w)}</span>
          <span>{t(AD.r.rr)}</span>
        </div>
        <div className={s.plants}>
          {shape.map((p) => {
            const d = draft.plants[p.id];
            const sd = base.seed.plants[p.id];
            const name = lang === "en" ? p.en : p.hi;
            return (
              <div key={p.id} className={s.plant}>
                <div className={s.plantName}>
                  <span>{name}</span>
                  {p.off ? (
                    <span className={ui.tag}>
                      <span className={ui.tagText}>{t(AD.r.off)}</span>
                    </span>
                  ) : null}
                  {p.special ? (
                    <span className={`${ui.tag} ${ui.tagInfo}`}>
                      <span className={ui.tagText}>{t(AD.r.special)}</span>
                    </span>
                  ) : null}
                  {p.crate ? (
                    <span className={`${ui.tag} ${ui.tagWarn}`}>
                      <span className={ui.tagText}>{AD.r.crate[lang](p.crate)}</span>
                    </span>
                  ) : null}
                </div>
                {p.hasOwn ? (
                  <RateRow
                    label={p.varieties.length ? t(AD.r.own) : name}
                    w={d.w}
                    r={d.r}
                    showR={p.ownR}
                    retailAdd={draft.retailAdd ?? 0}
                    seed={sd}
                    bad={badOf(p.id)}
                    onChange={(k, v) => setPlant(p.id, null, k, v)}
                  />
                ) : null}
                {p.varieties.map((v) => (
                  <RateRow
                    key={v.id}
                    label={lang === "en" ? v.en : v.hi}
                    w={d.varieties[v.id]?.w}
                    r={d.varieties[v.id]?.r}
                    retailAdd={draft.retailAdd ?? 0}
                    seed={sd?.varieties?.[v.id]}
                    bad={badOf(p.id, v.id)}
                    onChange={(k, val) => setPlant(p.id, v.id, k, val)}
                  />
                ))}
              </div>
            );
          })}
        </div>
      </section>

      {/* ---------- Delivery ---------- */}
      <section className={`${ui.card} ${ui.cardPad} ${s.sec}`}>
        <h2 className={ui.h2}>{t(AD.r.delivery)}</h2>
        <DeliveryEditor value={draft.delivery} slab={slab} onChange={setDelivery} onSlab={setSlab} bad={bad} />
      </section>

      {/* ---------- Neeche chipki patti: badlaav + save ---------- */}
      <div className={`${s.bar} ${changes || !base.exists ? s.barOn : ""}`}>
        {ask ? (
          <div className={s.barInner} role="alertdialog" aria-label={t(AD.r.save)}>
            <p className={s.barText}>{AD.r.confirm[lang](changes || "—")}</p>
            <div className={s.barBtns}>
              <button type="button" className={`${ui.btn} ${ui.ghost}`} onClick={() => setAsk(false)} disabled={busy}>
                <span className={ui.btnLabel}>{t(AD.d.keep)}</span>
              </button>
              <button type="button" className={`${ui.btn} ${ui.go}`} onClick={save} disabled={busy}>
                {busy ? <Spinner size={15} /> : null}
                <span className={ui.btnLabel}>{busy ? t(AD.r.saving) : t(AD.r.yes)}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className={s.barInner}>
            <p className={s.barText}>{changes ? AD.r.changed[lang](changes) : t(AD.r.noChange)}</p>
            <div className={s.barBtns}>
              <button
                type="button"
                className={`${ui.btn} ${ui.ghost}`}
                onClick={() => {
                  setDraft(clone(base.pricing));
                  setSlab(slabToRows(base.pricing.delivery.other.slab));
                  setBad(new Set());
                }}
                disabled={!changes}
              >
                <span className={ui.btnLabel}>{t(AD.r.undo)}</span>
              </button>
              <button type="button" className={`${ui.btn} ${ui.go}`} onClick={() => setAsk(true)} disabled={!changes && base.exists}>
                <span className={ui.btnLabel}>{t(AD.r.save)}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
