"use client";

import { useEffect, useState } from "react";
import { useLang } from "@/i18n/LangProvider";
import { CHECKOUT } from "../checkoutData";
import { CT } from "../checkoutText";
import { money } from "../checkoutModel";
import styles from "./UpiQr.module.css";

/* UPI QR — browser mein hi banta hai (koi server / CDN nahi).
   qrcode-generator sirf tab load hota hai jab ye dikhe (page halka rahe).
   SVG path = har screen pe tez aur saaf, kitna bhi bada karo. */
export default function UpiQr({ link, amount, label }) {
  const { t } = useLang();
  const [qr, setQr] = useState(null); // { n, d } | "fail" | null

  useEffect(() => {
    let alive = true;
    import("qrcode-generator")
      .then((m) => {
        const make = m.default ?? m;
        const q = make(0, "M");
        q.addData(link);
        q.make();
        const n = q.getModuleCount();
        let d = "";
        for (let r = 0; r < n; r++) {
          for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c},${r}h1v1h-1z`;
        }
        if (alive) setQr({ n, d });
      })
      .catch(() => alive && setQr("fail"));
    return () => {
      alive = false;
    };
  }, [link]);

  if (qr === "fail") {
    return (
      <div className={styles.fail} role="img" aria-label={label}>
        {t(CT.pay.qrFail)} <b>{CHECKOUT.upiId}</b> <b>{money(amount)}</b>
      </div>
    );
  }

  return (
    <div className={styles.tile}>
      {qr ? (
        <svg
          className={styles.svg}
          viewBox={`-2 -2 ${qr.n + 4} ${qr.n + 4}`}
          shapeRendering="crispEdges"
          role="img"
          aria-label={label}
        >
          <rect x="-2" y="-2" width={qr.n + 4} height={qr.n + 4} fill="#fff" />
          <path d={qr.d} fill="#0a1a12" />
        </svg>
      ) : (
        <div className={styles.loading} aria-hidden="true" />
      )}
    </div>
  );
}
