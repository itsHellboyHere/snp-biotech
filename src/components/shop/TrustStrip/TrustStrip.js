"use client";

import { Sprout, Star, Wallet, MessageCircle } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { ST } from "../shopText";
import s from "./TrustStrip.module.css";

const ICONS = { sprout: Sprout, star: Star, wallet: Wallet, chat: MessageCircle };

// 4 bharose ki baatein — sirf sach (nursery se confirm): kalam, 10+ saal, ek payment, madad ka samay
export default function TrustStrip() {
  const { t } = useLang();
  return (
    <ul className={s.strip}>
      {ST.trust.map((x) => {
        const Icon = ICONS[x.icon];
        return (
          <li key={x.icon} className={s.item}>
            <span className={s.icon}>
              <Icon size={22} strokeWidth={2} aria-hidden="true" />
            </span>
            <span className={s.txt}>
              <span className={s.t}>{t(x.t)}</span>
              <span className={s.l}>{t(x.l)}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
