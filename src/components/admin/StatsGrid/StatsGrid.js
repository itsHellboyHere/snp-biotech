"use client";

import { ShieldCheck, Package, Truck } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import Skeleton from "@/components/feedback/Skeleton/Skeleton";
import { AD } from "../adminText";
import { money, moneyShort, count } from "../adminFormat";
import SalesChart from "../SalesChart/SalesChart";
import ui from "../adminUi/adminUi.module.css";
import s from "./StatsGrid.module.css";

// Upar ka hisaab: aaj / 7 din / 30 din + "abhi kya karna hai" (pakka karna, pack, bhejna) + 14 din ka chart
export default function StatsGrid({ stats, loading }) {
  const { lang, t } = useLang();

  if (loading || !stats) {
    return (
      <section className={s.grid} aria-busy="true" aria-label={t(AD.checking)}>
        {[0, 1, 2].map((i) => (
          <div key={i} className={`${ui.card} ${s.tile}`}>
            <Skeleton w={70} h={12} />
            <Skeleton w="60%" h={30} style={{ marginTop: 14 }} />
            <Skeleton w={90} h={12} style={{ marginTop: 10 }} />
          </div>
        ))}
        <div className={`${ui.card} ${s.todo}`}>
          <Skeleton h={64} r={14} />
        </div>
        <div className={`${ui.card} ${s.chartCard}`}>
          <Skeleton h={150} r={14} />
        </div>
      </section>
    );
  }

  const money3 = [
    { key: "today", v: stats.today, extra: AD.stats.plants[lang](stats.today.plants) },
    { key: "week", v: stats.week },
    { key: "month", v: stats.month },
  ];

  const todo = [
    {
      key: "verify",
      Icon: ShieldCheck,
      n: stats.toVerify,
      label: t(AD.stats.toVerify),
      sub: stats.toVerify ? `${AD.stats.withProof[lang](stats.withProof)} · ${AD.stats.pendingAmt[lang](money(stats.pendingAmount))}` : "",
      tone: s.toneWarn,
    },
    {
      key: "pack",
      Icon: Package,
      n: stats.toPack,
      label: t(AD.stats.toPack),
      sub: "",
      tone: s.toneInfo,
    },
    {
      key: "ship",
      Icon: Truck,
      n: stats.toShip,
      label: t(AD.stats.toShip),
      sub: stats.waitingCharge ? AD.stats.waitCharge[lang](stats.waitingCharge) : "",
      tone: s.toneGood,
    },
  ];

  return (
    <section className={s.grid}>
      {stats.allTime ? (
        <div className={`${ui.card} ${s.all}`}>
          <div className={s.allItem}>
            <span className={s.k}>{t(AD.stats.allTime)}</span>
            <span className={`${s.allV} ${ui.num}`} title={money(stats.allTime.amount)}>
              {moneyShort(stats.allTime.amount, lang)}
            </span>
          </div>
          <div className={s.allItem}>
            <span className={s.k}>{t(AD.stats.allOrders)}</span>
            <span className={`${s.allV} ${ui.num}`}>{count(stats.allTime.orders)}</span>
          </div>
          {stats.customers != null ? (
            <div className={s.allItem}>
              <span className={s.k}>{t(AD.stats.customers)}</span>
              <span className={`${s.allV} ${ui.num}`}>{count(stats.customers)}</span>
            </div>
          ) : null}
        </div>
      ) : null}
      {money3.map(({ key, v, extra }) => (
        <div key={key} className={`${ui.card} ${s.tile} ${key === "today" ? s.tileHero : ""}`}>
          <p className={s.k}>{t(AD.stats[key])}</p>
          <p className={`${s.v} ${ui.num}`}>{money(v.amount)}</p>
          <p className={s.sub}>
            {AD.stats.orders[lang](v.orders)}
            {extra ? ` · ${extra}` : ""}
          </p>
        </div>
      ))}

      <div className={`${ui.card} ${s.todo}`}>
        {todo.map(({ key, Icon, n, label, sub, tone }) => (
          <div key={key} className={`${s.todoItem} ${n ? tone : s.toneDone}`}>
            <span className={s.todoIcon} aria-hidden="true">
              <Icon size={20} strokeWidth={2} />
            </span>
            <span className={s.todoText}>
              <span className={s.todoTop}>
                <span className={`${s.todoN} ${ui.num}`}>{n}</span>
                <span className={s.todoLabel}>{label}</span>
              </span>
              {sub ? <span className={s.todoSub}>{sub}</span> : null}
            </span>
          </div>
        ))}
      </div>

      <div className={`${ui.card} ${s.chartCard}`}>
        <SalesChart days={stats.days} />
      </div>
    </section>
  );
}
