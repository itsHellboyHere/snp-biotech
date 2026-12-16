"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { ArrowUpRight, Info, Sprout } from "lucide-react";
import { toast } from "sonner";
import { useLang } from "@/i18n/LangProvider";
import LocaleLink from "@/i18n/LocaleLink";
import { inAppBrowser, chromeIntentUrl } from "@/lib/browser/inAppBrowser";
import {
  loginWithGoogle,
  completeRedirectLogin,
  linkWithCart,
  hasPendingRedirect,
} from "../authClient";
import { copyText } from "@/components/checkout/checkoutModel";
import { AT, t } from "../authText";
import Spinner from "@/components/feedback/Spinner/Spinner";
import s from "./LoginGate.module.css";

// =========================================================
// Checkout ka login step (mockup screen 3 / 3b)
//   - "Google से जारी रखें" bada, "बिना लॉगिन ऑर्डर करें" chhota link
//   - WhatsApp/Insta ke andar: pehle "Chrome में खोलें" (cart saath), aur bina-login utna hi bada
// props:
//   cart       [{plantId, qty}] — login pe server cart mein merge, Chrome mein le jaane ke liye bhi
//   summary    "17 पौधे · ₹4,255" jaisa chhota chip (optional)
//   onLoggedIn({ user, isAdmin, cart })   onGuest()
// =========================================================

// UA sirf browser mein — server pe null (hydration same rahe), subscribe ki zaroorat nahi
const noSubscribe = () => () => {};
let cachedInApp;
const readInApp = () =>
  cachedInApp === undefined ? (cachedInApp = inAppBrowser()) : cachedInApp;
const serverInApp = () => null;

function GoogleMark() {
  return (
    <svg width="22" height="22" viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.9 6.1C12.5 13.6 17.8 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z"
      />
      <path
        fill="#FBBC05"
        d="M10.6 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C1 16.6 0 20.2 0 24s1 7.4 2.7 10.7l7.9-6.1z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.2 0-11.5-4.1-13.4-9.8l-7.9 6.1C6.6 42.6 14.6 48 24 48z"
      />
    </svg>
  );
}

export default function LoginGate({
  cart = [],
  summary,
  onLoggedIn,
  onGuest,
  allowGuest = true,
  title,
}) {
  const { lang } = useLang();
  const inApp = useSyncExternalStore(noSubscribe, readInApp, serverInApp);
  const [busy, setBusy] = useState(false);
  // null · "popup" (Google ki khidki khuli) · "verify" (Google ne haan bola, server pe session ban raha / aage ja rahe)
  const [phase, setPhase] = useState(null);
  const [error, setError] = useState(null);
  const [iosHint, setIosHint] = useState(false);

  // Redirect wale login se wapas aaye (popup block tha)? To yahin poora karo
  useEffect(() => {
    let alive = true;
    // Google se laut ke aaye → turant "लॉगिन हो रहा है…" (khaali login card nahi)
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sessionStorage sirf browser mein
    if (hasPendingRedirect()) setPhase("verify");
    completeRedirectLogin(cart).then((r) => {
      if (!alive) return;
      if (r?.ok) return onLoggedIn?.(r); // phase "verify" hi rahe — page aage ja raha hai
      setPhase(null);
      if (r) setError(r.error);
    });
    return () => {
      alive = false;
    };
    // sirf pehli baar — cart badalne pe dobara nahi
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function google() {
    if (busy || phase) return;
    setPhase("popup");
    setError(null);
    const r = await loginWithGoogle(cart, {
      onToken: () => setPhase("verify"),
    });
    if (r.redirecting) return; // page Google pe ja raha hai
    if (r.ok) return onLoggedIn?.(r); // loader bana rahe jab tak agla page na khule (button wapas na jhapke)
    setPhase(null);
    setError(r.error === "cancelled" ? "cancelled" : r.error);
  }

  async function openOutside() {
    if (busy) return;
    setBusy(true);
    const href = await linkWithCart(cart);
    setBusy(false);
    if (inApp?.android) {
      window.location.href = chromeIntentUrl(href);
      return;
    }
    // iPhone: app ke andar se Safari zabardasti nahi khulta — link copy + rasta batao
    await copyText(href);
    toast.success(t(AT.copied, lang));
    setIosHint(true);
  }

  const errKey = error && (AT.err[error] ? error : "generic");
  const privacy = t(AT.privacy, lang);

  return (
    <section className={s.gate} aria-labelledby="login-title">
      {summary ? <p className={s.summary}>{summary}</p> : null}

      <div className={s.body}>
        {inApp ? (
          <div className={s.warn} role="note">
            <Info
              size={24}
              strokeWidth={2}
              aria-hidden="true"
              className={s.warnIcon}
            />
            <div>
              <p className={s.warnTitle}>{t(AT.inAppTitle, lang)(inApp.app)}</p>
              <p className={s.warnText}>
                {t(inApp.ios && iosHint ? AT.inAppBodyIos : AT.inAppBody, lang)}
              </p>
            </div>
          </div>
        ) : (
          <span className={s.mark} aria-hidden="true">
            <Sprout size={36} strokeWidth={1.8} />
          </span>
        )}

        <div className={s.head}>
          <h2 id="login-title" className={s.title}>
            {title ?? t(AT.title, lang)}
          </h2>
          {inApp ? null : <p className={s.lead}>{t(AT.lead, lang)}</p>}
        </div>

        {phase === "verify" ? (
          <div className={s.verify} role="status" aria-live="polite">
            <Spinner size={30} />
            <p className={s.verifyTitle}>{t(AT.verifying, lang)}</p>
            <p className={s.verifySub}>{t(AT.verifyingSub, lang)}</p>
          </div>
        ) : (
          <div className={s.actions}>
            {inApp ? (
              <>
                <button
                  type="button"
                  className={s.primary}
                  onClick={openOutside}
                  disabled={busy}
                >
                  <span className={s.label}>
                    {t(inApp.android ? AT.openChrome : AT.copyLink, lang)}
                  </span>
                  {busy ? (
                    <Spinner size={18} className={s.accentIcon} />
                  ) : (
                    <ArrowUpRight
                      size={20}
                      strokeWidth={2.4}
                      aria-hidden="true"
                      className={s.accentIcon}
                    />
                  )}
                </button>
                {allowGuest ? (
                  <>
                    <button
                      type="button"
                      className={s.secondary}
                      onClick={onGuest}
                    >
                      <span className={s.label}>{t(AT.guest, lang)}</span>
                    </button>
                    <p className={s.note}>{t(AT.guestNote, lang)}</p>
                  </>
                ) : (
                  <LocaleLink href="/order/status" className={s.secondary}>
                    <span className={s.label}>{t(AT.guestStatus, lang)}</span>
                  </LocaleLink>
                )}
              </>
            ) : (
              <>
                <button
                  type="button"
                  className={s.google}
                  onClick={google}
                  disabled={!!phase}
                  aria-busy={!!phase}
                >
                  {phase ? <Spinner size={20} /> : <GoogleMark />}
                  <span className={s.label}>
                    {t(phase ? AT.googleBusy : AT.google, lang)}
                  </span>
                </button>
                {phase === "popup" ? (
                  <p className={s.hint} role="status">
                    {t(AT.googleWait, lang)}
                  </p>
                ) : null}
                {errKey ? (
                  <p className={s.error} role="alert">
                    {t(AT.err[errKey], lang)}
                  </p>
                ) : null}
                <div className={s.or} aria-hidden="true">
                  <span>{t(AT.or, lang)}</span>
                </div>
                {allowGuest ? (
                  <button type="button" className={s.link} onClick={onGuest}>
                    {t(AT.guest, lang)}
                  </button>
                ) : (
                  <LocaleLink href="/order/status" className={s.link}>
                    {t(AT.guestStatus, lang)}
                  </LocaleLink>
                )}
              </>
            )}
          </div>
        )}
      </div>

      <p className={s.privacy}>
        {privacy[0]}
        <LocaleLink href="/privacy">{privacy[1]}</LocaleLink>
        {privacy[2]}
      </p>
    </section>
  );
}
