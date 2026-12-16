"use client";

import { useEffect, useState, startTransition } from "react";
import { useRouter } from "next/navigation";
import { RotateCw, Home } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import LocaleLink from "@/i18n/LocaleLink";
import Spinner from "../Spinner/Spinner";
import s from "./RouteError.module.css";

const T = {
  title: { hi: "यह पेज नहीं खुल पाया", en: "This page couldn't load" },
  offline: {
    hi: "इंटरनेट बंद लग रहा है। नेट चालू करके फिर कोशिश करें।",
    en: "You seem to be offline. Turn on internet and try again.",
  },
  sub: {
    hi: "नेट धीमा हो सकता है या हमारी तरफ़ कोई दिक्कत है।",
    en: "The network may be slow, or something broke on our side.",
  },
  retry: { hi: "फिर कोशिश करें", en: "Try again" },
  home: { hi: "होम पर जाएँ", en: "Go home" },
  code: { hi: "कोड", en: "Code" },
};

// Page crash / data nahi aaya → safed screen nahi, saaf sandesh + dobara + home
export default function RouteError({ error, reset }) {
  const { t } = useLang();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const offline = typeof navigator !== "undefined" && navigator.onLine === false;

  useEffect(() => {
    console.error("[page]", error);
  }, [error]);

  const retry = () => {
    setBusy(true);
    startTransition(() => {
      router.refresh(); // server se taaza
      reset();
    });
  };

  return (
    <main id="main" className={s.page}>
      <div className={s.box} role="alert">
        <span className={s.icon} aria-hidden="true">
          🌱
        </span>
        <h1 className={s.title}>{t(T.title)}</h1>
        <p className={s.sub}>{t(offline ? T.offline : T.sub)}</p>
        <div className={s.btns}>
          <button type="button" className={s.primary} onClick={retry} disabled={busy}>
            {busy ? <Spinner size={18} /> : <RotateCw size={18} strokeWidth={2.4} aria-hidden="true" />}
            <span className={s.lbl}>{t(T.retry)}</span>
          </button>
          <LocaleLink href="/" className={s.ghost}>
            <Home size={18} strokeWidth={2.2} aria-hidden="true" />
            <span className={s.lbl}>{t(T.home)}</span>
          </LocaleLink>
        </div>
        {error?.digest ? (
          <p className={s.code}>
            {t(T.code)}: {error.digest}
          </p>
        ) : null}
      </div>
    </main>
  );
}
