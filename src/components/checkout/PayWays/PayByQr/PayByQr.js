"use client";

import { useState } from "react";
import { Download, QrCode, ScanLine } from "lucide-react";
import { toast } from "sonner";
import { useLang } from "@/i18n/LangProvider";
import { CHECKOUT } from "../../checkoutData";
import { CT } from "../../checkoutText";
import { money, upiLink } from "../../checkoutModel";
import UpiQr from "../../UpiQr/UpiQr";
import WayHead from "../WayHead";
import { makeQrPng } from "./qrImage";
import styles from "../PayWays.module.css";

/* QR — sirf ₹2,000 tak ke liye:
   - Desktop: phone ke UPI ऐप se scan
   - Phone: "QR फ़ोटो सेव करें" → UPI ऐप → Scan → Gallery
   - ₹2,000 se upar (phone/desktop dono): saaf note "तरीका 1 अपनाएँ", QR band dibbe mein */
export default function PayByQr({ n, amount, note, phone, main }) {
  const { lang, t } = useLang();
  const W = CT.ways;
  const link = upiLink(amount, note);
  const [busy, setBusy] = useState(false);
  const tooBig = amount > CHECKOUT.galleryQrMax;

  const save = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const blob = await makeQrPng({ link, amount, payee: CHECKOUT.payeeName, upiId: CHECKOUT.upiId, note });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `SNP-Biotech-QR-${note}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      toast.success(t(W.qrSaved));
    } catch {
      toast.error(t(CT.pay.qrFail));
    } finally {
      setBusy(false);
    }
  };

  const qr = (
    <div className={styles.qrBox}>
      <UpiQr link={link} amount={amount} label={`UPI QR — ${money(amount)}`} />
    </div>
  );

  return (
    <section className={styles.way} data-main={main || undefined}>
      <WayHead n={n} icon={QrCode} title={t(W.qrTitle)} badge={main ? t(W.forYou) : null} />
      {tooBig ? (
        <>
          <p className={styles.warn}>{W.qrBig[lang](money(CHECKOUT.galleryQrMax))}</p>
          <details className={styles.more}>
            <summary>{t(W.qrOther)}</summary>
            {qr}
          </details>
        </>
      ) : !phone ? (
        <>
          {qr}
          <p className={styles.note}>
            <ScanLine size={16} strokeWidth={2} aria-hidden="true" />
            {t(W.qrDesk)}
          </p>
        </>
      ) : (
        <>
          {qr}
          <p className={styles.note}>{t(W.qrPhone)}</p>
          <button type="button" className={styles.saveBtn} onClick={save} disabled={busy}>
            <Download size={18} strokeWidth={2.2} aria-hidden="true" />
            {t(W.qrSave)}
          </button>
        </>
      )}
    </section>
  );
}
