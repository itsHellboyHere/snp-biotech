"use client";

import { useEffect, useRef } from "react";
import { useOrder } from "@/components/plants/orderStore";
import { useSession } from "../sessionStore";
import { api } from "../authClient";
import { toServerItems } from "../cartBridge";

// Login hai to "मेरी सूची" chupchaap server pe bhi (1.5s ruk ke) — dusre phone pe login karo, cart wahin.
// Kuch dikhata nahi. Bina login: kuch nahi bhejta.
export default function CartSync() {
  const { items } = useOrder();
  const { status } = useSession();
  const last = useRef("");

  useEffect(() => {
    if (status !== "in") {
      last.current = "";
      return;
    }
    const body = toServerItems(items);
    const key = JSON.stringify(body);
    if (key === last.current) return;
    const id = setTimeout(() => {
      last.current = key;
      api("/api/cart", { method: "PUT", body: { items: body } });
    }, 1500);
    return () => clearTimeout(id);
  }, [items, status]);

  return null;
}
