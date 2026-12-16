"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { RefreshCw, Search, X, Inbox, ChevronRight, Phone } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import Skeleton from "@/components/feedback/Skeleton/Skeleton";
import { AD } from "../adminText";
import { money, when } from "../adminFormat";
import StageBadge from "../StageBadge/StageBadge";
import { PayTag, ExtraTags } from "../OrderTags/OrderTags";
import ui from "../adminUi/adminUi.module.css";
import s from "./OrdersBoard.module.css";

// Orders ki list — upar filter chips (ginti ke saath) + khoj · desktop: table · phone: card
// Filter "verify" = naya + payment pakka nahi (sabse zaroori kaam)
const FILTERS = ["all", "verify", "received", "paid", "packed", "courierpaid", "shipped", "cancelled"];

const match = (o, f) => {
  if (f === "all") return o.stage !== "cancelled";
  if (f === "verify") return o.stage === "received" && !o.paid;
  return o.stage === f;
};

const norm = (x) => String(x ?? "").toLowerCase();

export default function OrdersBoard({ orders, total, now, loading, onRefresh, onOpen, activeId }) {
  const { lang, t } = useLang();
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");
  const dq = useDeferredValue(q);

  const counts = useMemo(() => {
    const c = {};
    for (const f of FILTERS) c[f] = (orders ?? []).filter((o) => match(o, f)).length;
    return c;
  }, [orders]);

  const list = useMemo(() => {
    const words = norm(dq).split(/\s+/).filter(Boolean);
    return (orders ?? []).filter((o) => {
      // Khoj kar rahe ho → rad wale bhi milein
      if (!(words.length && filter === "all" ? true : match(o, filter))) return false;
      if (!words.length) return true;
      const hay = norm(`${o.id} ${o.name} ${o.phone} ${o.place} ${o.pin} ${o.utr ?? ""}`);
      return words.every((w) => hay.includes(w));
    });
  }, [orders, filter, dq]);

  const clear = () => {
    setFilter("all");
    setQ("");
  };

  return (
    <section className={`${ui.card} ${s.board}`} aria-labelledby="orders-h">
      <div className={s.head}>
        <h2 id="orders-h" className={ui.h2}>
          {t(AD.nav.orders)}
        </h2>
        <span className={`${ui.muted} ${s.shown}`}>
          {orders
            ? total && total > orders.length
              ? `${AD.shown[lang](list.length, orders.length)} · ${AD.recent[lang](orders.length)}`
              : AD.shown[lang](list.length, orders.length)
            : ""}
        </span>
        <button type="button" className={`${ui.iconBtn} ${s.refresh}`} onClick={onRefresh} aria-label={t(AD.refresh)} disabled={loading}>
          <RefreshCw size={18} className={loading ? s.spin : ""} aria-hidden="true" />
        </button>
      </div>

      <div className={s.tools}>
        <label className={s.search}>
          <Search size={18} aria-hidden="true" className={s.searchIcon} />
          <span className="sr-only">{t(AD.search)}</span>
          <input
            type="search"
            className={`${ui.input} ${s.searchInput}`}
            placeholder={t(AD.search)}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            enterKeyHint="search"
          />
          {q ? (
            <button type="button" className={s.searchClear} onClick={() => setQ("")} aria-label={t(AD.clear)}>
              <X size={16} aria-hidden="true" />
            </button>
          ) : null}
        </label>

        <div className={s.chips} role="tablist" aria-label={t(AD.col.status)}>
          {FILTERS.map((f) => {
            const on = filter === f;
            const label = f === "all" || f === "verify" ? t(AD.filter[f]) : t(AD.stage[f]);
            return (
              <button
                key={f}
                type="button"
                role="tab"
                aria-selected={on}
                className={`${s.chip} ${on ? s.chipOn : ""} ${f === "verify" && counts.verify ? s.chipHot : ""}`}
                onClick={() => setFilter(f)}
              >
                <span className={s.chipText}>{label}</span>
                <span className={s.chipN}>{counts[f] ?? 0}</span>
              </button>
            );
          })}
        </div>
      </div>

      {!orders ? (
        <div className={s.skel} aria-busy="true">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className={s.skelRow}>
              <Skeleton w={110} h={14} />
              <Skeleton w="40%" h={14} />
              <Skeleton w={70} h={22} r={999} />
            </div>
          ))}
        </div>
      ) : list.length === 0 ? (
        <div className={s.empty}>
          <span className={s.emptyIcon} aria-hidden="true">
            <Inbox size={26} />
          </span>
          <p className={s.emptyTitle}>{orders.length ? t(AD.noMatch) : t(AD.noOrders)}</p>
          {orders.length ? (
            <button type="button" className={`${ui.btn} ${ui.ghost} ${ui.small}`} onClick={clear}>
              <span className={ui.btnLabel}>{t(AD.clear)}</span>
            </button>
          ) : (
            <p className={ui.muted}>{t(AD.noOrdersSub)}</p>
          )}
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th scope="col">{t(AD.col.order)}</th>
                  <th scope="col">{t(AD.col.customer)}</th>
                  <th scope="col" className={s.r}>
                    {t(AD.col.plants)}
                  </th>
                  <th scope="col" className={s.r}>
                    {t(AD.col.total)}
                  </th>
                  <th scope="col">{t(AD.col.status)}</th>
                  <th scope="col" className={s.r}>
                    {t(AD.col.when)}
                  </th>
                </tr>
              </thead>
              <tbody>
                {list.map((o) => (
                  <tr
                    key={o.id}
                    className={`${s.row} ${activeId === o.id ? s.rowOn : ""}`}
                    onClick={() => onOpen(o.id)}
                  >
                    <td>
                      <button
                        type="button"
                        className={s.idBtn}
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpen(o.id);
                        }}
                      >
                        {o.id}
                      </button>
                      <div className={s.tags}>
                        <ExtraTags o={o} t={t} />
                      </div>
                    </td>
                    <td>
                      <div className={s.name}>{o.name}</div>
                      <div className={s.meta}>
                        {o.phone} · {o.place || o.pin}
                      </div>
                    </td>
                    <td className={`${s.r} ${ui.num}`}>{o.count}</td>
                    <td className={`${s.r} ${ui.num} ${s.amt}`}>{money(o.total)}</td>
                    <td>
                      <div className={s.statusCell}>
                        <StageBadge stage={o.stage} />
                        <PayTag o={o} t={t} />
                      </div>
                    </td>
                    <td className={`${s.r} ${s.meta}`}>{when(o.createdAt, lang, now)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Phone cards */}
          <ul className={s.cards}>
            {list.map((o) => (
              <li key={o.id}>
                <button type="button" className={`${s.card} ${activeId === o.id ? s.rowOn : ""}`} onClick={() => onOpen(o.id)}>
                  <span className={s.cardTop}>
                    <span className={s.cardName}>{o.name}</span>
                    <span className={`${s.amt} ${ui.num}`}>{money(o.total)}</span>
                  </span>
                  <span className={s.cardMeta}>
                    <span className={s.cardId}>{o.id}</span>
                    <span aria-hidden="true">·</span>
                    <span>{AD.stats.plants[lang](o.count)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{when(o.createdAt, lang, now)}</span>
                  </span>
                  <span className={s.cardMeta}>
                    <Phone size={13} aria-hidden="true" />
                    <span>
                      {o.phone} · {o.place || o.pin}
                    </span>
                  </span>
                  <span className={s.tags}>
                    <StageBadge stage={o.stage} />
                    <PayTag o={o} t={t} />
                    <ExtraTags o={o} t={t} />
                  </span>
                  <ChevronRight size={18} className={s.chev} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
