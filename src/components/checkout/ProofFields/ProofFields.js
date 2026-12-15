"use client";

import { useId, useState } from "react";
import { ImagePlus, RefreshCw } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { CT } from "../checkoutText";
import { toast } from "sonner";
import { digits, readShot } from "../checkoutModel";
import ui from "../ui.module.css";
import styles from "./ProofFields.module.css";

/* Payment ka saboot.
   - Courier (status page): pehle UTR, phir screenshot — dono zaroori (UTR ke aakhri 4 ank se jaanch hoti hai)
   - Order (utrOptional): pehle screenshot (zaroori), phir UTR (ज़रूरी नहीं — daala to 12 ank ka ho)
   Photo browser mein hi chhoti JPEG ban jaati hai (1600px, ~0.72) — Sheet ki limit ke andar. */
export default function ProofFields({
  utr,
  onUtr,
  shot,
  onShot,
  errors = {},
  utrRef,
  shotRef,
  dark = false,
  utrOptional = false,
}) {
  const { t } = useLang();
  const id = useId();
  const [badFile, setBadFile] = useState(false);

  const pickFile = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = ""; // wahi photo dobara chun sakein
    if (!f) return;
    const r = await readShot(f);
    setBadFile(!r);
    if (!r) toast.error(t(CT.pay.shotBad));
    onShot(r);
  };

  const shotErr = badFile ? t(CT.pay.shotBad) : errors.shot ? t(CT.pay.shotErr) : null;

  const utrField = (
    <div className={`${ui.field} ${errors.utr ? ui.bad : ""}`}>
      <label className={ui.label} htmlFor={`${id}-utr`}>
        {utrOptional ? t(CT.pay.utrOpt) : t(CT.pay.utr)}
      </label>
      <p className={ui.sub} id={`${id}-utr-sub`}>
        {t(CT.pay.utrSub)}
      </p>
      <input
        ref={utrRef}
        id={`${id}-utr`}
        className={`${ui.input} ${ui.num} ${styles.utr}`}
        inputMode="numeric"
        autoComplete="off"
        enterKeyHint="done"
        maxLength={12}
        placeholder={t(CT.pay.utrPh)}
        aria-invalid={errors.utr || undefined}
        aria-describedby={`${id}-utr-sub${errors.utr ? ` ${id}-utr-err` : ""}`}
        value={utr}
        onChange={(e) => onUtr(digits(e.target.value).slice(0, 12))}
        lang="en"
      />
      <div className={styles.utrMeta} aria-hidden="true">
        <span className={ui.num}>{utr.length}/12</span>
      </div>
      {errors.utr ? (
        <p className={ui.err} id={`${id}-utr-err`}>
          {utrOptional ? t(CT.pay.utrOptErr) : t(CT.pay.utrErr)}
        </p>
      ) : null}
    </div>
  );

  const shotField = (
    <div className={`${ui.field} ${shotErr ? ui.bad : ""}`}>
      <span className={ui.label} id={`${id}-shot-l`}>
        {t(CT.pay.shot)}
      </span>
      <p className={ui.sub}>{t(CT.pay.shotSub)}</p>
      <label ref={shotRef} className={styles.drop} data-has={shot ? "" : undefined} data-bad={shotErr ? "" : undefined}>
        <input
          type="file"
          accept="image/*"
          className={styles.file}
          aria-labelledby={`${id}-shot-l`}
          onChange={pickFile}
        />
        {shot ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element -- base64 preview, next/image ki zaroorat nahi */}
            <img src={shot.url} alt={t(CT.pay.shot)} className={styles.preview} />
            <span className={styles.change}>
              <RefreshCw size={16} strokeWidth={2.2} aria-hidden="true" />
              {t(CT.pay.shotChange)}
            </span>
          </>
        ) : (
          <span className={styles.pick}>
            <ImagePlus size={22} strokeWidth={2} aria-hidden="true" />
            {t(CT.pay.shotPick)}
          </span>
        )}
      </label>
      {shotErr ? <p className={ui.err}>{shotErr}</p> : null}
    </div>
  );

  return (
    <div className={styles.wrap} data-dark={dark || undefined}>
      {utrOptional ? shotField : utrField}
      {utrOptional ? utrField : shotField}
    </div>
  );
}
