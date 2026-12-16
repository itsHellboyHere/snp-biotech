"use client";

import { useEffect } from "react";
import { toast } from "sonner";
import { useLang } from "@/i18n/LangProvider";
import { useOrder, getOrderItems, replaceItems } from "@/components/plants/orderStore";
import { mergeLines } from "@/lib/shared/cartLines";
import { useSession } from "../sessionStore";
import { takeCartFromUrl } from "../authClient";
import { loadServerCart, schedulePush, resetCartSync, getCartSync } from "../cartSync";

const T = {
  moved: { hi: "आपकी सूची साथ आ गई ✓", en: "Your list came along ✓" },
};

// Layout mein ek baar — kuch dikhata nahi. Cart ko DB ke saath jodta hai (cartSync.js dekho).
export default function CartSync() {
  const { items } = useOrder();
  const { status } = useSession();
  const { lang } = useLang();

  // WhatsApp/Insta → Chrome: link mein ?cart= token → wahi list yahan
  useEffect(() => {
    takeCartFromUrl().then((lines) => {
      if (!lines?.length) return;
      replaceItems(mergeLines(getOrderItems(), lines));
      toast.success(T.moved[lang], { id: "cart-moved" });
    });
    // sirf page khulne pe
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Login hua → DB wala cart · logout / login band → sirf phone
  useEffect(() => {
    if (status === "in") {
      if (getCartSync().status === "local" || getCartSync().status === "error") loadServerCart();
    } else if (status === "out") {
      resetCartSync();
    }
  }, [status]);

  // Har badlaav → 0.7s baad DB mein
  useEffect(() => {
    schedulePush();
  }, [items]);

  // Tab pe wapas aaye (doosre phone pe badla ho) → chupchaap DB se taaza · net wapas → adhoora bhejo
  useEffect(() => {
    const onVisible = () => document.visibilityState === "visible" && loadServerCart({ silent: true });
    const onOnline = () => {
      const s = getCartSync().status;
      if (s === "error") loadServerCart();
      else schedulePush(0);
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("online", onOnline);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("online", onOnline);
    };
  }, []);

  return null;
}
