"use client";

import { Minus, Plus, MessageCircle } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { useOrder, setQty, qtyOf } from "@/components/plants/orderStore";
import { whatsappLink } from "@/lib/site";
import { ST } from "../shopText";
import s from "./AddToCart.module.css";

// "+ जोड़ें" ↔ [− 5 +] — "मेरी सूची" (orderStore) mein seedha. Rate nahi → "रेट पूछें" WhatsApp.
// size: "sm" (card) | "lg" (product page)
export default function AddToCart({ product, variety = null, size = "sm", className = "" }) {
  const { lang, t } = useLang();
  const { items } = useOrder();
  const step = product.step || 1;
  const n = qtyOf(items, product.id, variety);
  const name = t(product.name);

  if (!product.sellable) {
    return (
      <a
        className={`${s.ask} ${className}`}
        data-size={size}
        href={whatsappLink(t(ST.askMsg)(name))}
        target="_blank"
        rel="noopener noreferrer"
      >
        <MessageCircle size={size === "lg" ? 20 : 17} strokeWidth={2.2} aria-hidden="true" />
        <span className={s.lbl}>{t(ST.askRate)}</span>
      </a>
    );
  }

  if (!n) {
    return (
      <button
        type="button"
        className={`${s.add} ${className}`}
        data-size={size}
        onClick={() => setQty(product.id, variety, step)}
        aria-label={`${name} — ${t(ST.add)}`}
      >
        <Plus size={size === "lg" ? 20 : 17} strokeWidth={2.6} aria-hidden="true" />
        <span className={s.lbl}>{t(ST.add)}</span>
      </button>
    );
  }

  return (
    <div className={`${s.stepper} ${className}`} data-size={size} role="group" aria-label={name}>
      <button type="button" className={s.sb} onClick={() => setQty(product.id, variety, n - step)} aria-label={t(ST.less)}>
        <Minus size={18} strokeWidth={2.8} aria-hidden="true" />
      </button>
      <label className="sr-only" htmlFor={`q-${product.id}-${variety ?? "x"}-${size}`}>
        {name}
      </label>
      <input
        id={`q-${product.id}-${variety ?? "x"}-${size}`}
        className={s.num}
        inputMode="numeric"
        value={n}
        onChange={(e) => {
          const v = Number(String(e.target.value).replace(/\D/g, ""));
          if (Number.isFinite(v) && v > 0) setQty(product.id, variety, v);
        }}
        onFocus={(e) => e.target.select()}
      />
      <button type="button" className={s.sb} onClick={() => setQty(product.id, variety, n + step)} aria-label={t(ST.more)}>
        <Plus size={18} strokeWidth={2.8} aria-hidden="true" />
      </button>
    </div>
  );
}
