"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useLang } from "@/i18n/LangProvider";
import { localize } from "@/i18n/config";
import { useSession, refreshSession } from "@/components/auth/sessionStore";
import { fetchOrders, fetchProfile } from "@/components/auth/authClient";
import ErrorState from "@/components/feedback/ErrorState/ErrorState";
import Skeleton, { SkeletonGroup } from "@/components/feedback/Skeleton/Skeleton";
import { AC, tx } from "../accountText";
import { statsOf } from "../accountModel";
import ProfileCard from "../ProfileCard/ProfileCard";
import AccountTabs, { TABS } from "../AccountTabs/AccountTabs";
import OrdersPanel from "../OrdersPanel/OrdersPanel";
import AddressBook from "../AddressBook/AddressBook";
import SettingsPanel from "../SettingsPanel/SettingsPanel";
import ui from "../ui.module.css";
import s from "./AccountApp.module.css";

// =========================================================
// /account — mera khata. Sirf login wale (bahar wale → /login?next=/account, Flipkart jaisa)
//   Upar: profile card (photo, naam, 3 number) · Tabs: मेरे ऑर्डर | मेरे पते | सेटिंग्स (?tab=)
//   Phone: sab ek ke neeche ek · Desktop: baayein profile + tabs (chipke), daayein panel
// =========================================================
export default function AccountApp() {
  const { lang } = useLang();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const session = useSession();
  const L = (o) => tx(o, lang);

  const want = params.get("tab");
  const tab = TABS.some((t) => t.id === want) ? want : "orders";

  const [orders, setOrders] = useState(null);
  const [ordersErr, setOrdersErr] = useState(null);
  const [profile, setProfile] = useState(null);
  const [reload, setReload] = useState(0);
  const editorRef = useRef(null);
  const focusPhone = useRef(false);

  useEffect(() => {
    if (session.status === "out") router.replace(localize(lang, `/login?next=${encodeURIComponent("/account")}`));
    if (session.status !== "in") return;
    let live = true;
    fetchOrders().then((r) => {
      if (!live) return;
      if (r.ok) setOrders(r.orders ?? []);
      else if (r.error !== "login_required") setOrdersErr(r.error);
    });
    // Profile na aaye to bhi page chale — session wala naam/email dikhte rahein
    fetchProfile().then((r) => live && r.ok && setProfile(r.profile));
    return () => {
      live = false;
    };
  }, [session.status, lang, router, reload]);

  // "WhatsApp नंबर जोड़ें" → settings tab khule, phir phone ke khaane pe
  useEffect(() => {
    if (tab === "settings" && focusPhone.current) {
      focusPhone.current = false;
      editorRef.current?.focusPhone();
    }
  }, [tab]);

  const stats = useMemo(() => (orders ? statsOf(orders) : null), [orders]);

  const setTab = (id) => {
    const q = new URLSearchParams(params.toString());
    if (id === "orders") q.delete("tab");
    else q.set("tab", id);
    const qs = q.toString();
    router.replace(`${pathname}${qs ? `?${qs}` : ""}`, { scroll: false });
  };

  if (session.status === "error") return <ErrorState error={session.error} onRetry={() => refreshSession()} />;
  if (session.status !== "in") return <AccountSkeleton label={L(AC.checking)} />;

  const user = session.user;
  const addresses = session.addresses ?? [];
  const counts = { orders: orders?.filter((o) => o.status !== "cancelled").length || 0, addresses: addresses.length };

  return (
    <div className={s.wrap}>
      <div className={s.profile}>
        <ProfileCard
          user={user}
          profile={profile}
          stats={ordersErr ? { orders: 0, plants: 0, spent: 0 } : stats}
          onAddPhone={() => {
            focusPhone.current = true;
            if (tab === "settings") {
              focusPhone.current = false;
              editorRef.current?.focusPhone();
            } else setTab("settings");
          }}
        />
      </div>
      <nav className={s.tabs}>
        <AccountTabs tab={tab} onChange={setTab} counts={counts} />
      </nav>
      <div className={s.main} role="tabpanel" id={`acct-panel-${tab}`} aria-labelledby={`acct-tab-${tab}`}>
        {tab === "orders" ? (
          <OrdersPanel
            orders={orders}
            error={ordersErr}
            onRetry={() => {
              setOrders(null);
              setOrdersErr(null);
              setReload((n) => n + 1);
            }}
          />
        ) : tab === "addresses" ? (
          <AddressBook addresses={addresses} />
        ) : (
          <SettingsPanel
            profile={profile ?? { name: user.name, phone: user.phone ?? "" }}
            email={user.email}
            editorRef={editorRef}
            onProfile={setProfile}
          />
        )}
      </div>
    </div>
  );
}

// Login jaanchte waqt ka grey dhaancha — asli layout jaisa hi
function AccountSkeleton({ label }) {
  return (
    <SkeletonGroup label={label} className={s.wrap}>
      <div className={`${ui.card} ${s.profile} ${s.skProfile}`}>
        <div className={s.skTop}>
          <Skeleton round w={76} h={76} />
          <div className={s.skCol}>
            <Skeleton w={60} h={11} />
            <Skeleton w={170} h={24} />
            <Skeleton w={200} h={12} />
          </div>
        </div>
        <Skeleton h={64} r={16} />
      </div>
      <div className={s.tabs}>
        <Skeleton h={72} r={18} />
      </div>
      <div className={s.main}>
        <Skeleton w={160} h={26} style={{ marginBottom: 14 }} />
        <Skeleton h={260} r={22} />
      </div>
    </SkeletonGroup>
  );
}
