"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ShieldAlert, LogIn, FlaskConical } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { localize } from "@/i18n/config";
import LocaleLink from "@/i18n/LocaleLink";
import { useSession } from "@/components/auth/sessionStore";
import Spinner from "@/components/feedback/Spinner/Spinner";
import ErrorState from "@/components/feedback/ErrorState/ErrorState";
import { toastError } from "@/components/feedback/apiErrors";
import { fetchAdminOrders, setAdminDemo } from "../adminApi";
import { AD } from "../adminText";
import { RANGE_KEYS, rangeOf } from "../adminFormat";
import AdminNav from "../AdminNav/AdminNav";
import StatsGrid from "../StatsGrid/StatsGrid";
import OrdersBoard from "../OrdersBoard/OrdersBoard";
import OrderDrawer from "../OrderDrawer/OrderDrawer";
import NewOrder from "../NewOrder/NewOrder";
import RatesEditor from "../RatesEditor/RatesEditor";
import ui from "../adminUi/adminUi.module.css";
import s from "./AdminApp.module.css";

// =========================================================
// /admin — SNP Biotech ka admin panel
//   ?tab=orders (default) | new | rates   ·   ?o=SNP-… → order ka drawer khula
//   Asli jaanch server pe (har /api/admin request) — yahan sirf sahi screen dikhana
// =========================================================

const TABS = ["orders", "new", "rates"];
const REFRESH_MS = 60_000;

export default function AdminApp() {
  const { lang, t } = useLang();
  const session = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const tab = TABS.includes(params.get("tab")) ? params.get("tab") : "orders";
  const openId = params.get("o");
  const demoParam = params.get("demo") === "1";
  // Tareekh URL mein: ?r=7d · ?r=custom&df=2026-12-01&dt=2026-12-15 (default 30 din)
  const rangeKey = RANGE_KEYS.includes(params.get("r")) ? params.get("r") : "30d";
  const custom = { from: params.get("df") ?? "", to: params.get("dt") ?? "" };
  const rangeSig = `${rangeKey}|${custom.from}|${custom.to}`;
  setAdminDemo(demoParam); // har API call ke saath ?demo=1 (server nakli data deta hai)

  const [data, setData] = useState(null); // { orders, stats, now }
  const [err, setErr] = useState(null);
  const [loading, setLoading] = useState(false);
  const loadingRef = useRef(false);

  const isAdmin = session.status === "in" && session.isAdmin;

  // Abhi ki tareekh (load ke andar padhne ke liye) — render ke baad, load wale effect se pehle
  const sigRef = useRef(rangeSig);
  useEffect(() => {
    sigRef.current = rangeSig;
  }, [rangeSig]);

  const load = useCallback(
    async ({ quiet = false } = {}) => {
      const sig = sigRef.current;
      const [k, df, dt] = sig.split("|");
      loadingRef.current = sig;
      setLoading(true);
      const r = await fetchAdminOrders(rangeOf(k, { from: df, to: dt }));
      if (loadingRef.current !== sig) return; // beech mein tareekh badal gayi — purana jawab chhodo
      loadingRef.current = false;
      setLoading(false);
      if (r.ok) {
        setData({
          orders: r.orders ?? [],
          capped: Boolean(r.capped),
          cap: r.cap ?? 0,
          stats: r.stats,
          now: r.now ?? Date.now(),
          demo: Boolean(r.demo),
        });
        setErr(null);
      } else if (quiet) {
        if (r.error !== "offline") toastError(r, { id: "admin-refresh" });
      } else setErr(r.error);
    },
    [],
  );

  // Pehli baar + har minute (tab dikh raha ho tab) + tab par wapas aane pe
  useEffect(() => {
    if (!isAdmin) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- network se orders laana
    load();
    const tm = setInterval(() => {
      if (!document.hidden) load({ quiet: true });
    }, REFRESH_MS);
    const onVis = () => {
      if (!document.hidden) load({ quiet: true });
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      clearInterval(tm);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [isAdmin, load, demoParam, rangeSig]);

  const setQuery = useCallback(
    (patch, { push = false } = {}) => {
      const q = new URLSearchParams(params.toString());
      for (const [k, v] of Object.entries(patch)) {
        if (v == null || v === "") q.delete(k);
        else q.set(k, v);
      }
      if (q.get("tab") === "orders") q.delete("tab");
      const url = `${pathname}${q.toString() ? `?${q}` : ""}`;
      (push ? router.push : router.replace)(url, { scroll: false });
    },
    [params, pathname, router],
  );

  // Drawer ya naya order ne order badla → list mein bhi turant wahi (poora reload baad mein chupchaap)
  const onOrderChanged = useCallback(
    (row) => {
      setData((d) => {
        if (!d) return d;
        const i = d.orders.findIndex((o) => o.id === row.id);
        const orders = i >= 0 ? d.orders.map((o) => (o.id === row.id ? { ...o, ...row } : o)) : [row, ...d.orders];
        return { ...d, orders };
      });
      load({ quiet: true });
    },
    [load],
  );

  /* ---------- Darwaza ---------- */
  if (session.status === "loading") {
    return (
      <div className={s.gate} role="status">
        <Spinner size={28} />
        <p className={ui.muted}>{t(AD.checking)}</p>
      </div>
    );
  }
  if (session.status === "error") {
    return (
      <div className={s.gateWrap}>
        <ErrorState error={session.error} onRetry={() => window.location.reload()} />
      </div>
    );
  }
  if (session.status !== "in") {
    return (
      <div className={s.gateWrap}>
        <div className={`${ui.card} ${s.gateCard}`}>
          <span className={s.gateIcon} aria-hidden="true">
            <LogIn size={26} />
          </span>
          <h1 className={s.gateTitle}>{t(AD.needLogin)}</h1>
          <p className={ui.muted}>{t(AD.needLoginSub)}</p>
          <LocaleLink href={`/login?next=${encodeURIComponent("/admin")}`} className={`${ui.btn} ${ui.primary} ${ui.block}`}>
            <span className={ui.btnLabel}>{t(AD.login)}</span>
          </LocaleLink>
        </div>
      </div>
    );
  }
  if (!session.isAdmin) {
    return (
      <div className={s.gateWrap}>
        <div className={`${ui.card} ${s.gateCard}`}>
          <span className={`${s.gateIcon} ${s.gateIconBad}`} aria-hidden="true">
            <ShieldAlert size={26} />
          </span>
          <h1 className={s.gateTitle}>{t(AD.noAccess)}</h1>
          <p className={ui.muted}>{AD.noAccessSub[lang](session.user?.email || "")}</p>
          <LocaleLink href="/" className={`${ui.btn} ${ui.ghost} ${ui.block}`}>
            <span className={ui.btnLabel}>{t(AD.toSite)}</span>
          </LocaleLink>
        </div>
      </div>
    );
  }

  const stats = data?.stats;
  const counts = {
    orders: stats ? stats.toVerify + stats.toPack + stats.toShip : 0,
  };

  return (
    <div className={s.shell}>
      <AdminNav
        tab={tab}
        counts={counts}
        user={session.user}
        onTab={(k) => setQuery({ tab: k, o: null }, { push: true })}
        siteHref={localize(lang, "/")}
      />

      <main id="main" className={s.main}>
        {data?.demo ? (
          <div className={s.demo} role="note">
            <FlaskConical size={20} aria-hidden="true" className={s.demoIcon} />
            <span className={s.demoText}>
              <b>{t(AD.demo.title)}</b>
              <span>{t(AD.demo.sub)}</span>
            </span>
            {demoParam ? (
              <button type="button" className={`${ui.btn} ${ui.ghost} ${ui.small}`} onClick={() => setQuery({ demo: null, o: null })}>
                <span className={ui.btnLabel}>{t(AD.demo.off)}</span>
              </button>
            ) : null}
          </div>
        ) : null}
        {tab === "orders" ? (
          <div className={s.stack}>
            <StatsGrid stats={stats} loading={!data && !err} />
            {err && !data ? (
              <div className={`${ui.card} ${ui.cardPad}`}>
                <ErrorState error={err} onRetry={() => load()} />
              </div>
            ) : (
              <OrdersBoard
                orders={data?.orders}
                capped={data?.capped}
                cap={data?.cap}
                range={rangeKey}
                custom={custom}
                onRange={(k, c) => setQuery({ r: k === "30d" ? null : k, df: k === "custom" ? c?.from : null, dt: k === "custom" ? c?.to : null })}
                now={data?.now}
                loading={loading}
                onRefresh={() => load()}
                onOpen={(id) => setQuery({ o: id }, { push: true })}
                activeId={openId}
              />
            )}
          </div>
        ) : null}

        {tab === "new" ? (
          <NewOrder
            onCreated={(order) => {
              onOrderChanged(order);
              setQuery({ tab: "orders", o: order.id }, { push: true });
            }}
          />
        ) : null}

        {tab === "rates" ? <RatesEditor /> : null}
      </main>

      {openId ? (
        <OrderDrawer
          key={openId}
          id={openId}
          onClose={() => setQuery({ o: null })}
          onChanged={onOrderChanged}
        />
      ) : null}
    </div>
  );
}
