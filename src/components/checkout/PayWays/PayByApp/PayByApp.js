"use client";

import { useEffect, useRef } from "react";
import { ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { useLang } from "@/i18n/LangProvider";
import { CT } from "../../checkoutText";
import { upiLink } from "../../checkoutModel";
import WayHead from "../WayHead";
import styles from "../PayWays.module.css";

/* upi://pay link — rakam bhar ke UPI ऐप khulta hai. Personal UPI pe kuch ऐप warning dete hain,
   isliye ye aakhri / chhota tareeka hai, saaf note ke saath. */
export default function PayByApp({ n, amount, note }) {
  const { t } = useLang();
  const W = CT.ways;
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const onOpen = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      if (!document.hidden) toast.error(t(CT.pay.noApp));
    }, 2500);
  };
  return (
    <section className={styles.way} data-minor>
      <WayHead n={n} icon={ExternalLink} title={t(W.appTitle)} />
      <a className={styles.appBtn} href={upiLink(amount, note)} onClick={onOpen}>
        {t(CT.pay.openApp)}
      </a>
      <p className={styles.note}>{t(W.appNote)}</p>
    </section>
  );
}
