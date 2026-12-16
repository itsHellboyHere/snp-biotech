"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { useLang } from "@/i18n/LangProvider";
import { localize } from "@/i18n/config";
import { useOrder } from "@/components/plants/orderStore";
import { cartSummary, money } from "@/lib/catalog/catalog";
import LoginGate from "../LoginGate/LoginGate";
import { useSession, setSignedIn } from "../sessionStore";
import { toServerItems, mergeServerItems } from "../cartBridge";
import { safeNext } from "../safeNext";
import { AT, t as tr } from "../authText";
import { ST } from "@/components/shop/shopText";
import s from "./LoginScreen.module.css";

// /login?next=/order — Flipkart jaisa: login ke baad wahin wapas jahan se aaye.
// next = /order (checkout) → "बिना लॉगिन ऑर्डर करें" bhi · next = /account → sirf login (ya status page)
export default function LoginScreen() {
  const { lang, t } = useLang();
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"), "/account");
  const session = useSession();
  const { items } = useOrder();
  const sum = cartSummary(items);
  const toCheckout = next.startsWith("/order") && !next.startsWith("/order/status");

  // Pehle se login hai → seedha aage
  useEffect(() => {
    if (session.status === "in") router.replace(localize(lang, next));
  }, [session.status, lang, next, router]);

  const onLoggedIn = (r) => {
    setSignedIn(r);
    mergeServerItems(r.cart, items);
    toast.success(tr(AT.welcome, lang)((r.user?.name || "").split(" ")[0]));
    router.replace(localize(lang, next));
  };

  return (
    <div className={s.screen}>
      <div className={s.card}>
        <LoginGate
          cart={toServerItems(items)}
          summary={toCheckout && items.length ? `${t(ST.cartBar)(sum.count)} · ${money(sum.total)}` : undefined}
          title={toCheckout ? undefined : next.startsWith("/account") ? tr(AT.accountTitle, lang) : tr(AT.loginTitle, lang)}
          allowGuest={toCheckout}
          onLoggedIn={onLoggedIn}
          onGuest={() => router.push(localize(lang, next))}
        />
      </div>
    </div>
  );
}
