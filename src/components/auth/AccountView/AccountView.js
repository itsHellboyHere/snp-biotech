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
import { useSession, signOut } from "../sessionStore";
import { api, deleteAccount } from "../authClient";
import { AT, t as tr } from "../authText";
import s from "./AccountView.module.css";

// /account — sirf login wale. Bahar wale → /login?next=/account (Flipkart jaisa)
export default function AccountView() {
  const { lang } = useLang();
  const router = useRouter();
  const session = useSession();
  const [orders, setOrders] = useState(null); // null = load ho raha
  const [confirmDel, setConfirmDel] = useState(false);
  const L = (o) => tr(o, lang);

  useEffect(() => {
    if (session.status === "out") router.replace(localize(lang, `/login?next=${encodeURIComponent("/account")}`));
    if (session.status !== "in") return;
    let live = true;
    api("/api/orders").then((r) => live && setOrders(r.ok ? r.orders : []));
    return () => {
      live = false;
    };
  }, [session.status, lang, router]);

  if (session.status !== "in") return <div className={s.wait} aria-busy="true" />;

  const u = session.user;
  const out = async (all) => {
    await signOut(all);
    toast.success(L(AT.loggedOut));
    router.replace(localize(lang, "/"));
  };
  const del = async () => {
    const r = await deleteAccount();
    if (!r.ok) return toast.error(L(AT.acct.delFail));
    await signOut().catch(() => {});
    toast.success(L(AT.acct.deleted));
    router.replace(localize(lang, "/"));
  };
  const date = (ms) =>
    ms ? new Date(ms).toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", { day: "numeric", month: "short", year: "numeric" }) : "";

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
        {orders === null ? (
          <div className={s.skel} aria-busy="true">
            <span />
            <span />
          </div>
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
        <button type="button" className={s.row} onClick={() => out(false)}>
          <LogOut size={20} strokeWidth={2} aria-hidden="true" />
          <span className={s.lbl}>{L(AT.acct.logout)}</span>
        </button>
        <button type="button" className={s.row} onClick={() => out(true)}>
          <MonitorSmartphone size={20} strokeWidth={2} aria-hidden="true" />
          <span className={s.lbl}>{L(AT.acct.logoutAll)}</span>
        </button>
        {confirmDel ? (
          <div className={s.danger}>
            <p>{L(AT.acct.delWarn)}</p>
            <div className={s.dangerBtns}>
              <button type="button" className={s.ghost} onClick={() => setConfirmDel(false)}>
                <span className={s.lbl}>{L(AT.acct.cancel)}</span>
              </button>
              <button type="button" className={s.red} onClick={del}>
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
