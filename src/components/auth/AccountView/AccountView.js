"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PackageSearch, LogOut, MonitorSmartphone, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useLang } from "@/i18n/LangProvider";
import { localize } from "@/i18n/config";
import LocaleLink from "@/i18n/LocaleLink";
import { STATUS_LABEL } from "@/lib/shared/orderStatus";
import { money } from "@/lib/catalog/catalog";
import { useSession, signOut, forgetUser, refreshSession } from "../sessionStore";
import { fetchOrders, deleteAccount } from "../authClient";
import { toastError } from "@/components/feedback/apiErrors";
import ErrorState from "@/components/feedback/ErrorState/ErrorState";
import Skeleton, { SkeletonGroup } from "@/components/feedback/Skeleton/Skeleton";
import Spinner from "@/components/feedback/Spinner/Spinner";
import { AT, t as tr } from "../authText";
import s from "./AccountView.module.css";

// /account — sirf login wale. Bahar wale → /login?next=/account (Flipkart jaisa)
export default function AccountView() {
  const { lang } = useLang();
  const router = useRouter();
  const session = useSession();
  const [orders, setOrders] = useState(null); // null = load ho raha
  const [ordersErr, setOrdersErr] = useState(null);
  const [reload, setReload] = useState(0);
  const [busy, setBusy] = useState(null); // "out" | "all" | "del"
  const [confirmDel, setConfirmDel] = useState(false);
  const L = (o) => tr(o, lang);

  useEffect(() => {
    if (session.status === "out") router.replace(localize(lang, `/login?next=${encodeURIComponent("/account")}`));
    if (session.status !== "in") return;
    let live = true;
    fetchOrders().then((r) => {
      if (!live) return;
      if (r.ok) setOrders(r.orders ?? []);
      else if (r.error !== "login_required") setOrdersErr(r.error); // khaali list NAHI — saaf error
    });
    return () => {
      live = false;
    };
  }, [session.status, lang, router, reload]);

  const retryOrders = () => {
    setOrders(null);
    setOrdersErr(null);
    setReload((n) => n + 1);
  };

  // Login ka pata hi nahi chala (net/server)
  if (session.status === "error") return <ErrorState error={session.error} onRetry={() => refreshSession()} />;
  if (session.status !== "in") return <AccountSkeleton label={L(AT.checking)} />;

  const u = session.user;
  const out = async (all) => {
    if (busy) return;
    setBusy(all ? "all" : "out");
    const r = await signOut(all);
    setBusy(null);
    if (!r.ok) return toastError(r, { retry: () => out(all) });
    toast.success(L(AT.loggedOut));
    router.replace(localize(lang, "/"));
  };
  const del = async () => {
    if (busy) return;
    setBusy("del");
    const r = await deleteAccount();
    setBusy(null);
    if (!r.ok) return toastError(r, { retry: del });
    forgetUser();
    toast.success(L(AT.acct.deleted));
    router.replace(localize(lang, "/"));
  };
  const date = (ms) =>
    ms
      ? new Date(ms).toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      : "";

  return (
    <div className={s.layout}>
      <section className={s.me}>
        {u.photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- Google ki photo
          <img src={u.photo} alt="" width="56" height="56" className={s.avatar} referrerPolicy="no-referrer" />
        ) : (
          <span className={s.initial}>{(u.name || u.email || "?").slice(0, 1).toUpperCase()}</span>
        )}
        <div className={s.who}>
          <h1 className={s.name}>{u.name || L(AT.acct.hello)}</h1>
          <span className={s.email}>{u.email}</span>
        </div>
      </section>

      <section className={s.card}>
        <h2 className={s.h2}>
          <PackageSearch size={20} strokeWidth={2.2} aria-hidden="true" />
          {L(AT.acct.orders)}
        </h2>
        {ordersErr ? (
          <ErrorState compact error={ordersErr} onRetry={retryOrders} />
        ) : orders === null ? (
          <SkeletonGroup label={L(AT.acct.loadingOrders)} className={s.skel}>
            {[0, 1, 2].map((i) => (
              <div key={i} className={s.skRow}>
                <div className={s.skCol}>
                  <Skeleton w={90} h={14} />
                  <Skeleton w="80%" h={12} />
                  <Skeleton w={70} h={10} />
                </div>
                <div className={s.skEnd}>
                  <Skeleton w={64} h={24} r={999} />
                  <Skeleton w={54} h={14} />
                </div>
              </div>
            ))}
          </SkeletonGroup>
        ) : orders.length === 0 ? (
          <div className={s.none}>
            <p>{L(AT.acct.noOrders)}</p>
            <LocaleLink href="/plants" className={s.primary}>
              <span className={s.lbl}>{L(AT.acct.shop)}</span>
            </LocaleLink>
          </div>
        ) : (
          <ul className={s.orders}>
            {orders.map((o) => (
              <li key={o.id}>
                <div className={s.order}>
                  <span className={s.oMain}>
                    <strong className={s.oId}>#{o.id}</strong>
                    <span className={s.oItems}>
                      {(o.items ?? [])
                        .map((it) => `${lang === "en" ? it.nameEn || it.name : it.name} × ${it.qty}`)
                        .join(", ")}
                    </span>
                    <span className={s.oDate}>{date(o.createdAt)}</span>
                  </span>
                  <span className={s.oSide}>
                    <span className={`${s.status} ${s[`st_${o.status}`] ?? ""}`}>
                      <span className={s.lbl}>{STATUS_LABEL[o.status]?.[lang] ?? o.status}</span>
                    </span>
                    <strong className={s.oTotal}>{money(o.total)}</strong>
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
        <LocaleLink href="/order/status" className={s.guestLink}>
          {L(AT.guestStatus)}
        </LocaleLink>
      </section>

      <section className={s.card}>
        <button type="button" className={s.row} onClick={() => out(false)} disabled={Boolean(busy)}>
          {busy === "out" ? <Spinner size={20} /> : <LogOut size={20} strokeWidth={2} aria-hidden="true" />}
          <span className={s.lbl}>{L(AT.acct.logout)}</span>
        </button>
        <button type="button" className={s.row} onClick={() => out(true)} disabled={Boolean(busy)}>
          {busy === "all" ? <Spinner size={20} /> : <MonitorSmartphone size={20} strokeWidth={2} aria-hidden="true" />}
          <span className={s.lbl}>{L(AT.acct.logoutAll)}</span>
        </button>
        {confirmDel ? (
          <div className={s.danger}>
            <p>{L(AT.acct.delWarn)}</p>
            <div className={s.dangerBtns}>
              <button type="button" className={s.ghost} onClick={() => setConfirmDel(false)} disabled={busy === "del"}>
                <span className={s.lbl}>{L(AT.acct.cancel)}</span>
              </button>
              <button
                type="button"
                className={s.red}
                onClick={del}
                disabled={busy === "del"}
                aria-busy={busy === "del"}
              >
                {busy === "del" ? <Spinner size={16} /> : null}
                <span className={s.lbl}>{L(AT.acct.delYes)}</span>
              </button>
            </div>
          </div>
        ) : (
          <button type="button" className={`${s.row} ${s.rowRed}`} onClick={() => setConfirmDel(true)}>
            <Trash2 size={20} strokeWidth={2} aria-hidden="true" />
            <span className={s.lbl}>{L(AT.acct.del)}</span>
          </button>
        )}
      </section>
    </div>
  );
}

// Profile + orders ka grey dhaancha
function AccountSkeleton({ label }) {
  return (
    <SkeletonGroup label={label} className={s.layout}>
      <div className={`${s.me} ${s.meSkel}`}>
        <Skeleton round w={56} h={56} />
        <div className={s.skCol}>
          <Skeleton w={160} h={20} />
          <Skeleton w={200} h={12} />
        </div>
      </div>
      <div className={s.card}>
        <Skeleton w={120} h={18} style={{ marginBottom: 8 }} />
        {[0, 1].map((i) => (
          <div key={i} className={s.skRow}>
            <div className={s.skCol}>
              <Skeleton w={90} h={14} />
              <Skeleton w="80%" h={12} />
            </div>
            <Skeleton w={64} h={24} r={999} />
          </div>
        ))}
      </div>
      <div className={s.card}>
        <Skeleton w="40%" h={18} style={{ margin: "14px 0" }} />
        <Skeleton w="55%" h={18} style={{ margin: "14px 0" }} />
      </div>
    </SkeletonGroup>
  );
}
