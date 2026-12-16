"use client";

import { toast } from "sonner";

// =========================================================
// Har API/network/DB galti ka ek hi jagah se saaf Hindi/English sandesh + toast
//   errorText(code, lang)  → { title, sub }
//   toastError(result, { retry, id })  → laal toast (retry ho to "फिर कोशिश करें" button)
// =========================================================

const MSG = {
  network: {
    hi: ["इंटरनेट से जुड़ नहीं पाए", "नेटवर्क देखकर फिर कोशिश करें।"],
    en: ["Couldn't connect", "Check your internet and try again."],
  },
  offline: {
    hi: ["इंटरनेट बंद है", "नेट चालू होते ही फिर कोशिश करें।"],
    en: ["You're offline", "Try again once you're back online."],
  },
  timeout: {
    hi: ["सर्वर जवाब नहीं दे रहा", "नेट धीमा है या सर्वर व्यस्त — थोड़ी देर में फिर कोशिश करें।"],
    en: ["Server isn't responding", "Slow network or busy server — try again shortly."],
  },
  db_unavailable: {
    hi: ["डेटाबेस से जुड़ नहीं पाए", "कुछ सेकंड में फिर कोशिश करें।"],
    en: ["Couldn't reach the database", "Try again in a few seconds."],
  },
  db_busy: {
    hi: ["आज सर्वर पर बहुत भीड़ है", "थोड़ी देर बाद कोशिश करें या WhatsApp पर ऑर्डर भेजें।"],
    en: ["The server is very busy today", "Try later or send your order on WhatsApp."],
  },
  pricing_missing: {
    hi: ["रेट अभी सेट नहीं हैं", "कृपया WhatsApp या फ़ोन से ऑर्डर करें।"],
    en: ["Prices aren't set up yet", "Please order on WhatsApp or call us."],
  },
  server_error: {
    hi: ["सर्वर में दिक्कत आ गई", "हमें पता चल गया है — थोड़ी देर में फिर कोशिश करें।"],
    en: ["Something went wrong on our side", "Please try again in a moment."],
  },
  not_configured: {
    hi: ["यह सुविधा अभी चालू नहीं है", "कृपया WhatsApp या फ़ोन से ऑर्डर करें।"],
    en: ["This isn't switched on yet", "Please order on WhatsApp or call us."],
  },
  rate_limited: {
    hi: ["बहुत बार कोशिश हो गई", "एक मिनट रुककर फिर कोशिश करें।"],
    en: ["Too many attempts", "Wait a minute and try again."],
  },
  login_required: {
    hi: ["लॉगिन ख़त्म हो गया", "दोबारा लॉगिन करें।"],
    en: ["You've been logged out", "Please log in again."],
  },
  forbidden: {
    hi: ["यह काम नहीं हो सकता", "पेज रीफ़्रेश करके फिर कोशिश करें।"],
    en: ["That isn't allowed", "Refresh the page and try again."],
  },
  generic: {
    hi: ["कुछ गड़बड़ हो गई", "फिर कोशिश करें।"],
    en: ["Something went wrong", "Please try again."],
  },
};

export const RETRY = { hi: "फिर कोशिश करें", en: "Try again" };

const pageLang = () => (typeof document !== "undefined" && document.documentElement.lang === "en" ? "en" : "hi");

export function errorKey(code) {
  if (!code) return "generic";
  if (MSG[code]) return code;
  if (/^http_5\d\d$/.test(code)) return "server_error";
  return "generic";
}

export function errorText(code, lang = pageLang()) {
  const [title, sub] = MSG[errorKey(code)][lang];
  return { title, sub };
}

// result = { ok:false, error } jaisa api() deta hai
export function toastError(result, { retry, id, lang = pageLang() } = {}) {
  const { title, sub } = errorText(result?.error, lang);
  return toast.error(title, {
    id,
    description: sub,
    duration: retry ? 10000 : 6000,
    ...(retry ? { action: { label: RETRY[lang], onClick: retry } } : {}),
  });
}
