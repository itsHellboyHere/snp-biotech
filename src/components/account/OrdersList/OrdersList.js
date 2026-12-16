"use client";

import { useMemo, useState } from "react";
import { Search, X, Sprout, SearchX, SearchCheck } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import LocaleLink from "@/i18n/LocaleLink";
import ErrorState from "@/components/feedback/ErrorState/ErrorState";
import Skeleton, { SkeletonGroup } from "@/components/feedback/Skeleton/Skeleton";
import { AC, tx } from "../accountText";
import { FILTERS, filterOrders, searchOrders, byMonth } from "../accountModel";
import PageHeader from "../PageHeader/PageHeader";
import OrderRow from "../OrderRow/OrderRow";
import ui from "../ui.module.css";
import s from "./OrdersList.module.css";

// /account/orders — saare ऑर्डर: khoj · tabs (सभी/चालू/भेजे गए/रद्द) · mahine ke hisaab se
export default function OrdersList({ orders, error, onRetry }) {
  const { lang } = useLang();
  const L = (o) => tx(o, lang);
  const [tab, setTab] = useState("all");
  const [q, setQ] = useState("");

  const counts = useMemo(() => Object.fromEntries(FILTERS.map((f) => [f, orders ? filterOrders(orders, f).length : 0])), [orders]);
  const groups = useMemo(() => (orders ? byMonth(searchOrders(filterOrders(orders, tab), q), lang) : []), [orders, tab, q, lang]);
  const has = orders?.length > 0;

  return (
    <div className={`${ui.page} ${ui.pageWide}`}>
      <PageHeader back="/account" backLabel={L(AC.orders.backTo)} title={L(AC.orders.title)} sub={has ? AC.orders.count[lang](orders.length) : null} />

      {error ? (
        <div className={ui.card}>
          <ErrorState compact error={error} onRetry={onRetry} />
        </div>
      ) : orders === null ? (
        <ListSkeleton label={L(AC.orders.loading)} />
      ) : !has ? (
        <div className={`${ui.card} ${ui.empty}`}>
          <span className={ui.emptyArt}>
            <Sprout size={38} strokeWidth={1.7} aria-hidden="true" />
          </span>
          <p className={ui.emptyTitle}>{L(AC.orders.none)}</p>
          <p className={ui.emptySub}>{L(AC.orders.noneSub)}</p>
          <LocaleLink href="/plants" className={`${ui.btn} ${ui.primary} ${ui.emptyCta}`}>
            <span className={ui.lbl}>{L(AC.orders.shop)}</span>
          </LocaleLink>
        </div>
      ) : (
        <>
          <div className={s.tools}>
            <label className={s.search}>
              <Search size={18} strokeWidth={2.3} aria-hidden="true" />
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={L(AC.orders.search)}
                aria-label={L(AC.orders.search)}
                enterKeyHint="search"
              />
              {q ? (
                <button type="button" className={s.clear} onClick={() => setQ("")} aria-label={L(AC.orders.clear)}>
                  <X size={16} strokeWidth={2.6} aria-hidden="true" />
                </button>
              ) : null}
            </label>
            <div className={s.tabs} role="group" aria-label={L(AC.orders.tabs.label)}>
              {FILTERS.map((f) => (
                <button key={f} type="button" className={s.tab} aria-pressed={tab === f} onClick={() => setTab(f)} disabled={f !== "all" && !counts[f]}>
                  <span className={ui.lbl}>{L(AC.orders.tabs[f])}</span>
                  <span className={s.count}>{counts[f]}</span>
                </button>
              ))}
            </div>
          </div>

          {groups.length ? (
            <div className={s.groups}>
              {groups.map((g) => (
                <section key={g.key} aria-labelledby={`m-${g.key}`}>
                  <h2 className={s.month} id={`m-${g.key}`}>
                    {g.label}
                  </h2>
                  <ul className={s.list}>
                    {g.orders.map((o) => (
                      <li key={o.id}>
                        <OrderRow order={o} />
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          ) : (
            <div className={`${ui.card} ${ui.empty}`}>
              <span className={ui.emptyArt}>
                <SearchX size={34} strokeWidth={1.8} aria-hidden="true" />
              </span>
              <p className={ui.emptyTitle}>{L(AC.orders.noMatch)}</p>
              <p className={ui.emptySub}>{L(AC.orders.noMatchSub)}</p>
            </div>
          )}
        </>
      )}

      <LocaleLink href="/order/status" className={s.guest}>
        <SearchCheck size={17} strokeWidth={2.2} aria-hidden="true" />
        <span>{L(AC.orders.guest)}</span>
      </LocaleLink>
    </div>
  );
}

function ListSkeleton({ label }) {
  return (
    <SkeletonGroup label={label} className={s.list}>
      <Skeleton h={50} r={14} />
      {[0, 1, 2].map((i) => (
        <div key={i} className={`${ui.card} ${s.sk}`}>
          <div className={s.skRow}>
            <Skeleton w={120} h={26} r={999} />
            <Skeleton w={110} h={12} />
          </div>
          <div className={s.skRow} style={{ justifyContent: "flex-start", gap: 14 }}>
            <Skeleton w={68} h={68} r={16} />
            <div style={{ flex: 1, display: "grid", gap: 8 }}>
              <Skeleton w="80%" h={15} />
              <Skeleton w={120} h={13} />
              <Skeleton w={90} h={10} />
            </div>
          </div>
        </div>
      ))}
    </SkeletonGroup>
  );
}
