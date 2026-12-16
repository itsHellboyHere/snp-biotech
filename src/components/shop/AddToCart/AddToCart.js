"use client";

import { Minus, Plus, MessageCircle, ListChecks } from "lucide-react";
import LocaleLink from "@/i18n/LocaleLink";
import { priceOf } from "@/lib/catalog/catalog";
import { useLang } from "@/i18n/LangProvider";
import { useOrder, setQty, qtyOf } from "@/components/plants/orderStore";
import { whatsappLink } from "@/lib/site";
import { ST } from "../shopText";
import s from "./AddToCart.module.css";

// "+ जोड़ें" ↔ [− 5 +] — "मेरी सूची" (orderStore) mein seedha. size: "sm" (card) | "lg" (product page)
// Rate list (Dec 2026):
//   amrud (har kism ka rate alag) bina kism → "किस्म चुनें" (product page) · poplar → "स्पेशल ऑर्डर" WhatsApp
//   kela/papita → "WhatsApp पर पूछें" · rate nahi → "रेट पूछें" · eucalyptus → ginti = crate
export default function AddToCart({ product, variety = null, size = "sm", className = "" }) {
  const { lang, t } = useLang();
  const { items } = useOrder();
  const step = product.step || 1;
  const n = qtyOf(items, product.id, variety);
  const name = t(product.name);

  if (product.varietyOnly && !variety) {
    return (
      <LocaleLink href={product.href} className={`${s.add} ${className}`} data-size={size} aria-label={`${name} — ${t(ST.chooseVariety)}`}>
        <ListChecks size={size === "lg" ? 20 : 17} strokeWidth={2.4} aria-hidden="true" />
        <span className={s.lbl}>{t(ST.chooseVariety)}</span>
      </LocaleLink>
    );
  }

  if (!product.sellable || (variety && !priceOf(product, variety))) {
    const msg = product.special ? t(ST.specialMsg)(name) : t(ST.askMsg)(name);
    const label = product.special ? ST.special : product.off ? ST.askWa : ST.askRate;
    return (
      <a
        className={`${s.ask} ${className}`}
        data-size={size}
        href={whatsappLink(msg)}
        target="_blank"
        rel="noopener noreferrer"
      >
        <MessageCircle size={size === "lg" ? 20 : 17} strokeWidth={2.2} aria-hidden="true" />
        <span className={s.lbl}>{t(label)}</span>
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
