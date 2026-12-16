"use client";

import { PackageOpen, MapPinHouse, MessageCircle } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import LocaleLink from "@/i18n/LocaleLink";
import { waLink } from "@/components/checkout/checkoutModel";
import { AC, tx } from "../accountText";
import s from "./QuickTiles.module.css";

const HELP = { hi: "नमस्ते SNP Biotech, मुझे मदद चाहिए।", en: "Hello SNP Biotech, I need some help." };

// Teen bade shortcut (Blinkit jaisa): मेरे ऑर्डर → orders page · मेरे पते → neeche pate wala hissa · मदद → WhatsApp
// orders: null = abhi aa rahe (ginti chhupi)
export default function QuickTiles({ total, active, addresses, onAddresses }) {
  const { lang } = useLang();
  const L = (o) => tx(o, lang);
  return (
    <nav className={s.grid} aria-label={L(AC.meta)}>
      <LocaleLink href="/account/orders" className={s.tile} data-tone="green">
        <span className={s.icon}>
          <PackageOpen size={22} strokeWidth={2} aria-hidden="true" />
        </span>
        {active ? <span className={s.badge}>{active}</span> : null}
        <span className={s.title}>{L(AC.tiles.orders)}</span>
        <span className={s.sub}>{total == null ? "…" : AC.tiles.ordersSub[lang](total, active)}</span>
      </LocaleLink>
      <button type="button" className={s.tile} data-tone="blue" onClick={onAddresses}>
        <span className={s.icon}>
          <MapPinHouse size={22} strokeWidth={2} aria-hidden="true" />
        </span>
        <span className={s.title}>{L(AC.tiles.addresses)}</span>
        <span className={s.sub}>{AC.tiles.addressesSub[lang](addresses)}</span>
      </button>
      <a href={waLink(HELP[lang])} target="_blank" rel="noopener noreferrer" className={s.tile} data-tone="amber">
        <span className={s.icon}>
          <MessageCircle size={22} strokeWidth={2} aria-hidden="true" />
        </span>
        <span className={s.title}>{L(AC.tiles.help)}</span>
        <span className={s.sub}>{L(AC.tiles.helpSub)}</span>
      </a>
    </nav>
  );
}
