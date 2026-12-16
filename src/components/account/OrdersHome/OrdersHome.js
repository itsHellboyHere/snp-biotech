"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Skeleton, { SkeletonGroup } from "@/components/feedback/Skeleton/Skeleton";
import { useLang } from "@/i18n/LangProvider";
import { AC, tx } from "../accountText";
import { useAccount, loadAccount } from "../ordersStore";
import AccountGate from "../AccountGate/AccountGate";
import OrdersList from "../OrdersList/OrdersList";
import OrderDetail from "../OrderDetail/OrderDetail";
import ui from "../ui.module.css";

// =========================================================
// /account/orders — mere saare ऑर्डर (alag page, profile se alag)
// /account/orders?o=SNP-… — ek order ki poori jaankari (list wahi data — dobara fetch nahi)
// =========================================================
export default function OrdersHome() {
  return <AccountGate skeleton={<OrdersSkeleton />}>{() => <Orders />}</AccountGate>;
}

function Orders() {
  const params = useSearchParams();
  const id = (params.get("o") || "").trim().toUpperCase();
  const { orders, error } = useAccount();

  // List ↔ detail badalne pe upar se shuru
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [id]);

  if (id && orders) return <OrderDetail id={id} order={orders.find((o) => o.id === id) ?? null} />;
  return <OrdersList orders={id && !orders ? null : orders} error={error} onRetry={() => loadAccount({ force: true })} />;
}

function OrdersSkeleton() {
  const { lang } = useLang();
  return (
    <SkeletonGroup label={tx(AC.checking, lang)} className={`${ui.page} ${ui.pageWide}`}>
      <Skeleton w={110} h={16} style={{ marginBottom: 14 }} />
      <Skeleton w={180} h={32} style={{ marginBottom: 22 }} />
      <Skeleton h={50} r={15} style={{ marginBottom: 12 }} />
      <Skeleton h={160} r={20} style={{ marginBottom: 12 }} />
      <Skeleton h={160} r={20} />
    </SkeletonGroup>
  );
}
