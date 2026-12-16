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
import { adoptServerCart } from "../cartSync";
import Skeleton, { SkeletonGroup } from "@/components/feedback/Skeleton/Skeleton";
import { safeNext } from "../safeNext";
import Spinner from "@/components/feedback/Spinner/Spinner";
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
    adoptServerCart(r.cart); // server ne is phone + DB wala cart mila diya — wahi asli
    setSignedIn(r);
    toast.success(tr(AT.welcome, lang)((r.user?.name || "").split(" ")[0]));
    router.replace(localize(lang, next));
  };

  // Login ho gaya, agla page khul raha → saaf loader (grey dhaancha nahi — user ko pata chale kaam ho gaya)
  if (session.status === "in") {
    return (
      <div className={s.screen}>
        <div className={`${s.card} ${s.going}`} role="status" aria-live="polite">
          <Spinner size={30} />
          <p className={s.goingText}>{tr(AT.redirecting, lang)}</p>
        </div>
      </div>
    );
  }

  // Pata nahi login hai ya nahi → grey dhaancha (button jhapakna nahi)
  if (session.status === "loading") {
    return (
      <div className={s.screen}>
        <SkeletonGroup label={tr(AT.checking, lang)} className={`${s.card} ${s.skel}`}>
          <Skeleton w={72} h={72} r={20} />
          <Skeleton w="70%" h={30} />
          <Skeleton w="90%" h={14} />
          <Skeleton w="60%" h={14} />
          <Skeleton h={58} r={14} style={{ marginTop: 10 }} />
          <Skeleton w="50%" h={16} style={{ margin: "14px auto 0" }} />
        </SkeletonGroup>
      </div>
    );
  }

  return (
    <div className={s.screen}>
      <div className={s.card}>
        <LoginGate
          cart={items}
          summary={toCheckout && items.length ? `${t(ST.cartBar)(sum.count)} · ${money(sum.grand)}` : undefined}
          title={
            toCheckout ? undefined : next.startsWith("/account") ? tr(AT.accountTitle, lang) : tr(AT.loginTitle, lang)
          }
          allowGuest={toCheckout}
          onLoggedIn={onLoggedIn}
          onGuest={() => router.push(localize(lang, next))}
        />
      </div>
    </div>
  );
}
