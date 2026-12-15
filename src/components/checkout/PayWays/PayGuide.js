"use client";

import { Info } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { CHECKOUT } from "../checkoutData";
import { CT } from "../checkoutText";
import { money } from "../checkoutModel";
import styles from "./PayWays.module.css";

/* Sabse upar chhota guide:
   ₹2,000 tak → QR scan · ₹2,000 se upar → UPI ID / mobile number
   Customer ki rakam wali line highlight hoti hai, aur saaf likha hota hai "तरीका 1 अपनाएँ" */
export default function PayGuide({ amount }) {
  const { lang, t } = useLang();
  const W = CT.ways;
  const max = money(CHECKOUT.galleryQrMax);
  const small = amount <= CHECKOUT.galleryQrMax;
  return (
    <div className={styles.guide}>
      <p className={styles.guideTitle}>
        <Info size={16} strokeWidth={2.2} aria-hidden="true" />
        {t(W.guideTitle)}
      </p>
      <ul className={styles.guideList}>
        <li data-on={small || undefined}>{W.guideSmall[lang](max)}</li>
        <li data-on={!small || undefined}>{W.guideBig[lang](max)}</li>
      </ul>
      <p className={styles.guideYou}>{W.guideYou[lang](money(amount))}</p>
    </div>
  );
}
