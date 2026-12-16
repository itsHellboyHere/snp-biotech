"use client";

import { useMemo, useState } from "react";
import { Sprout, SearchCheck } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import LocaleLink from "@/i18n/LocaleLink";
import ErrorState from "@/components/feedback/ErrorState/ErrorState";
import Skeleton, { SkeletonGroup } from "@/components/feedback/Skeleton/Skeleton";
import { AC, tx } from "../accountText";
import { FILTERS, filterOrders } from "../accountModel";
import OrderCard from "../OrderCard/OrderCard";
import ui from "../ui.module.css";
import s from "./OrdersPanel.module.css";

// orders: null = aa rahe · [] = koi nahi · error = server/net galti (khaali list NAHI)
export default function OrdersPanel({ orders, error, onRetry }) {
  const { lang } = useLang();
  const L = (o) => tx(o, lang);
  const [filter, setFilter] = useState("all");
  const counts = useMemo(
    () => Object.fromEntries(FILTERS.map((f) => [f, orders ? filterOrders(orders, f).length : 0])),
    [orders],
  );
  const shown = orders ? filterOrders(orders, filter) : [];

  return (
    <div className={s.panel}>
      <div className={ui.head}>
        <div>
          <h2 className={ui.title}>{L(AC.orders.title)}</h2>
          {orders?.length ? <p className={ui.sub}>{AC.orders.count[lang](orders.length)}</p> : null}
        </div>
      </div>

      {error ? (
        <div className={`${ui.card} ${s.boxed}`}>
          <ErrorState compact error={error} onRetry={onRetry} />
        </div>
      ) : orders === null ? (
        <OrdersSkeleton label={L(AC.orders.loading)} />
      ) : orders.length === 0 ? (
        <div className={`${ui.card} ${ui.empty}`}>
          <span className={ui.emptyIcon}>
            <Sprout size={34} strokeWidth={1.8} aria-hidden="true" />
          </span>
          <p className={ui.emptyTitle}>{L(AC.orders.none)}</p>
          <p className={ui.emptySub}>{L(AC.orders.noneSub)}</p>
          <LocaleLink href="/plants" className={`${ui.btn} ${ui.primary} ${ui.emptyCta}`}>
            <span className={ui.lbl}>{L(AC.orders.shop)}</span>
          </LocaleLink>
        </div>
      ) : (
        <>
          <div className={ui.chips} role="group" aria-label={L(AC.orders.filters.label)}>
            {FILTERS.map((f) =>
              f === "all" || counts[f] ? (
                <button key={f} type="button" className={ui.chip} aria-pressed={filter === f} onClick={() => setFilter(f)}>
                  <span className={ui.lbl}>{L(AC.orders.filters[f])}</span>
                  <span className={ui.count}>{counts[f]}</span>
                </button>
              ) : null,
            )}
          </div>
          {shown.length ? (
            <ul className={s.list}>
              {shown.map((o) => (
                <li key={o.id}>
                  <OrderCard order={o} />
                </li>
              ))}
            </ul>
          ) : (
            <p className={`${ui.card} ${s.none}`}>{L(AC.orders.noneFilter)}</p>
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

function OrdersSkeleton({ label }) {
  return (
    <SkeletonGroup label={label} className={s.list}>
      {[0, 1].map((i) => (
        <div key={i} className={`${ui.card} ${s.skCard}`}>
          <div className={s.skRow}>
            <Skeleton w={118} h={28} r={999} />
            <Skeleton w={120} h={12} />
          </div>
          <div className={s.skRow} style={{ justifyContent: "flex-start", gap: 14 }}>
            <Skeleton w={56} h={56} r={16} />
            <div style={{ flex: 1, display: "grid", gap: 8 }}>
              <Skeleton w="85%" h={14} />
              <Skeleton w={70} h={11} />
            </div>
          </div>
          <Skeleton h={30} r={10} />
          <div className={s.skRow}>
            <Skeleton w={150} h={18} />
            <Skeleton w={80} h={24} />
          </div>
        </div>
      ))}
    </SkeletonGroup>
  );
}
