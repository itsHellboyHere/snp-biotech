"use client";

import { Fragment, useDeferredValue, useMemo, useRef, useState } from "react";
import { RefreshCw, Search, X, Inbox, ChevronRight, Phone, Download, AlertTriangle } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import Skeleton from "@/components/feedback/Skeleton/Skeleton";
import { AD } from "../adminText";
import { money, moneyShort, when, dayHead, timeOnly, dateShort, istDayStart, count, ymd } from "../adminFormat";
import { ordersCsv, downloadText } from "../adminCsv";
import StageBadge from "../StageBadge/StageBadge";
import DateRange from "../DateRange/DateRange";
import Pager from "../Pager/Pager";
import { PayTag, ExtraTags } from "../OrderTags/OrderTags";
import ui from "../adminUi/adminUi.module.css";
import s from "./OrdersBoard.module.css";

// =========================================================
// Orders — tareekh (range) server se aati hai; status / khoj / kram / page yahin (turant)
//   Naye/purane pehle → din ki patti ("आज · 16 दिसंबर · 6 ऑर्डर · ₹3,430") + har order ka samay
//   Badi rakam pehle → patti nahi, har order pe poori tareekh + samay
//   Desktop: table · phone: card · neeche page · CSV (jo filter laga hai wahi)
// =========================================================

const FILTERS = ["all", "verify", "received", "paid", "packed", "courierpaid", "shipped", "cancelled"];
const SORTS = ["new", "old", "big"];

const match = (o, f) => {
  if (f === "all") return o.stage !== "cancelled";
  if (f === "verify") return o.stage === "received" && !o.paid;
  return o.stage === f;
};
const norm = (x) => String(x ?? "").toLowerCase();

export default function OrdersBoard({ orders, now, loading, capped, cap, range, custom, onRange, onRefresh, onOpen, activeId }) {
  const { lang, t } = useLang();
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("new");
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(25);
  const dq = useDeferredValue(q);
  const boxRef = useRef(null); // page badle → list ke upar (id nahi — Next pichhla page chhupa ke rakhta hai, id do baar)

  const counts = useMemo(() => {
    const c = {};
    for (const f of FILTERS) c[f] = (orders ?? []).filter((o) => match(o, f)).length;
    return c;
  }, [orders]);

  const list = useMemo(() => {
    const words = norm(dq).split(/\s+/).filter(Boolean);
    const out = (orders ?? []).filter((o) => {
      // Khoj kar rahe ho ("सब") → rad wale bhi milein
      if (!(words.length && filter === "all" ? true : match(o, filter))) return false;
      if (!words.length) return true;
      const hay = norm(`${o.id} ${o.name} ${o.phone} ${o.place} ${o.pin} ${o.utr ?? ""}`);
      return words.every((w) => hay.includes(w));
    });
    if (sort === "old") out.sort((a, b) => (a.createdAt ?? 0) - (b.createdAt ?? 0));
    else if (sort === "big") out.sort((a, b) => b.total - a.total || (b.createdAt ?? 0) - (a.createdAt ?? 0));
    else out.sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
    return out;
  }, [orders, filter, dq, sort]);

  // Din ka kul (poori filter list pe — sirf is page pe nahi)
  const dayTotals = useMemo(() => {
    const m = new Map();
    for (const o of list) {
      const d = istDayStart(o.createdAt ?? 0);
      const x = m.get(d) ?? { n: 0, sum: 0 };
      x.n += 1;
      x.sum += o.stage === "cancelled" ? 0 : o.total;
      m.set(d, x);
    }
    return m;
  }, [list]);

  const sumAll = useMemo(() => list.reduce((a, o) => a + (o.stage === "cancelled" ? 0 : o.total), 0), [list]);
  const pages = Math.max(1, Math.ceil(list.length / size));
  const cur = Math.min(page, pages);
  const slice = list.slice((cur - 1) * size, cur * size);
  const grouped = sort !== "big";

  // Filter badla → pehla page
  const reset = (fn) => (v) => {
    fn(v);
    setPage(1);
  };
  const clear = () => {
    setFilter("all");
    setQ("");
    setPage(1);
  };
  const goPage = (p) => {
    setPage(Math.max(1, Math.min(pages, p)));
    boxRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const csv = () =>
    downloadText(
      ordersCsv(list, (st) => AD.stage[st]?.en ?? st),
      `snp-orders-${range}${range === "custom" && custom?.from ? `-${custom.from}-${custom.to}` : ""}-${ymd(Date.now())}.csv`,
    );

  const dayHeadText = (o) => {
    const tot = dayTotals.get(istDayStart(o.createdAt ?? 0));
    return [dayHead(o.createdAt, lang, now), AD.dayTotal[lang](tot?.n ?? 0, money(tot?.sum ?? 0))];
  };

  return (
    <section ref={boxRef} className={`${ui.card} ${s.board}`} aria-labelledby="orders-h">
      {/* ---------- Upar: naam · range ka kul · CSV / refresh ---------- */}
      <div className={s.head}>
        <div className={s.headText}>
          <h2 id="orders-h" className={ui.h2}>
            {t(AD.nav.orders)}
          </h2>
          <p className={`${s.summary} ${ui.num}`}>{orders ? AD.summary[lang](count(list.length), moneyShort(sumAll, lang)) : " "}</p>
        </div>
        <div className={s.headBtns}>
          <button type="button" className={`${ui.btn} ${ui.ghost} ${ui.small}`} onClick={csv} disabled={!list.length} aria-label={t(AD.csv)}>
            <Download size={15} aria-hidden="true" />
            <span className={`${ui.btnLabel} ${s.hideSm}`}>{t(AD.csv)}</span>
          </button>
          <button type="button" className={ui.iconBtn} onClick={onRefresh} aria-label={t(AD.refresh)} disabled={loading}>
            <RefreshCw size={18} className={loading ? s.spin : ""} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* ---------- Filter ---------- */}
      <div className={s.tools}>
        <DateRange
          value={range}
          custom={custom}
          onChange={(k, c) => {
            setPage(1);
            onRange(k, c);
          }}
          disabled={loading}
        />

        <div className={s.row}>
          <label className={s.search}>
            <Search size={18} aria-hidden="true" className={s.searchIcon} />
            <span className="sr-only">{t(AD.search)}</span>
            <input
              type="search"
              className={`${ui.input} ${s.searchInput}`}
              placeholder={t(AD.search)}
              value={q}
              onChange={(e) => reset(setQ)(e.target.value)}
              enterKeyHint="search"
            />
            {q ? (
              <button type="button" className={s.searchClear} onClick={() => reset(setQ)("")} aria-label={t(AD.clear)}>
                <X size={16} aria-hidden="true" />
              </button>
            ) : null}
          </label>
          <label className={s.sort}>
            <span className="sr-only">{t(AD.sort.label)}</span>
            <select className={`${ui.input} ${s.sortSel}`} value={sort} onChange={(e) => reset(setSort)(e.target.value)}>
              {SORTS.map((k) => (
                <option key={k} value={k}>
                  {t(AD.sort[k])}
                </option>
              ))}
            </select>
          </label>
        </div>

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
                onClick={() => reset(setFilter)(f)}
              >
                <span className={s.chipText}>{label}</span>
                <span className={s.chipN}>{count(counts[f] ?? 0)}</span>
              </button>
            );
          })}
        </div>

        {capped ? (
          <p className={s.capped} role="note">
            <AlertTriangle size={16} aria-hidden="true" />
            <span>{AD.range.capped[lang](count(cap))}</span>
          </p>
        ) : null}
      </div>

      {/* ---------- List ---------- */}
      <div className={`${s.listWrap} ${loading && orders ? s.dim : ""}`} aria-busy={loading}>
        {!orders ? (
          <div className={s.skel}>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className={s.skelRow}>
                <Skeleton w={120} h={14} />
                <Skeleton w="38%" h={14} />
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
                    <th scope="col" className={s.cWhen}>
                      {t(AD.col.when)}
                    </th>
                    <th scope="col">{t(AD.col.order)}</th>
                    <th scope="col">{t(AD.col.customer)}</th>
                    <th scope="col" className={s.r}>
                      {t(AD.col.plants)}
                    </th>
                    <th scope="col" className={s.r}>
                      {t(AD.col.total)}
                    </th>
                    <th scope="col">{t(AD.col.status)}</th>
                  </tr>
                </thead>
                <tbody>
                  {slice.map((o, i) => {
                    const d = istDayStart(o.createdAt ?? 0);
                    const newDay = grouped && (i === 0 || istDayStart(slice[i - 1].createdAt ?? 0) !== d);
                    const [dn, dt] = newDay ? dayHeadText(o) : [];
                    return (
                      <Fragment key={o.id}>
                        {newDay ? (
                          <tr className={s.dayRow}>
                            <th scope="rowgroup" colSpan={6}>
                              <span className={s.dayName}>{dn}</span>
                              <span className={`${s.dayTot} ${ui.num}`}>{dt}</span>
                            </th>
                          </tr>
                        ) : null}
                        <tr className={`${s.row2} ${activeId === o.id ? s.rowOn : ""}`} onClick={() => onOpen(o.id)}>
                          <td className={`${s.cWhen} ${ui.num}`}>
                            {grouped ? (
                              <>
                                <span className={s.time}>{timeOnly(o.createdAt, lang)}</span>
                                {d === istDayStart(now) ? <span className={s.ago}>{when(o.createdAt, lang, now)}</span> : null}
                              </>
                            ) : (
                              <>
                                <span className={s.time}>{dateShort(o.createdAt, lang)}</span>
                                <span className={s.ago}>{timeOnly(o.createdAt, lang)}</span>
                              </>
                            )}
                          </td>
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
                        </tr>
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Phone cards */}
            <ul className={s.cards}>
              {slice.map((o, i) => {
                const d = istDayStart(o.createdAt ?? 0);
                const newDay = grouped && (i === 0 || istDayStart(slice[i - 1].createdAt ?? 0) !== d);
                const [dn, dt] = newDay ? dayHeadText(o) : [];
                return (
                  <Fragment key={o.id}>
                    {newDay ? (
                      <li className={s.dayCard}>
                        <span className={s.dayName}>{dn}</span>
                        <span className={`${s.dayTot} ${ui.num}`}>{dt}</span>
                      </li>
                    ) : null}
                    <li>
                      <button type="button" className={`${s.card} ${activeId === o.id ? s.rowOn : ""}`} onClick={() => onOpen(o.id)}>
                        <span className={s.cardTop}>
                          <span className={s.cardName}>{o.name}</span>
                          <span className={`${s.amt} ${ui.num}`}>{money(o.total)}</span>
                        </span>
                        <span className={s.cardMeta}>
                          <span className={`${s.cardTime} ${ui.num}`}>
                            {grouped ? timeOnly(o.createdAt, lang) : `${dateShort(o.createdAt, lang)}, ${timeOnly(o.createdAt, lang)}`}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className={s.cardId}>{o.id}</span>
                          <span aria-hidden="true">·</span>
                          <span>{AD.stats.plants[lang](o.count)}</span>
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
                  </Fragment>
                );
              })}
            </ul>

            <Pager
              page={cur}
              size={size}
              total={list.length}
              onPage={goPage}
              onSize={(n) => {
                setSize(n);
                setPage(1);
              }}
            />
          </>
        )}
      </div>
    </section>
  );
}
