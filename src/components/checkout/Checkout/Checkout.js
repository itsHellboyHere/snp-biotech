"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronRight, Info, Phone, Truck } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { localize } from "@/i18n/config";
import { useOrder, clearOrder, getOrderItems, replaceItems } from "@/components/plants/orderStore";
import { useMedia } from "@/components/plants/hooks";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import LocaleLink from "@/i18n/LocaleLink";
import { getPlant } from "@/components/plants/plantsModel";
import { CHECKOUT, PLANTS, SESSION_KEY, TEST_KEY, RATE_LIST_PLANTS, skuFor } from "../checkoutData";
import { CT } from "../checkoutText";
import {
  EMPTY_FORM,
  FIELD_ORDER,
  UTR_RE,
  buildOrder,
  clampQty,
  cleanPhone,
  clearSession,
  composeMessage,
  copyText,
  waLink,
  countOf,
  digits,
  emptyQty,
  loadSession,
  money,
  newOrderId,
  rememberOrder,
  saveSession,
  scrollToEl,
  totals as calcTotals,
  validateForm,
} from "../checkoutModel";
import { api } from "@/components/auth/authClient";
import { errorText, RETRY } from "@/components/feedback/apiErrors";
import CheckoutHero from "../CheckoutHero/CheckoutHero";
import StepCard from "../StepCard/StepCard";
import BulkMeter from "../BulkMeter/BulkMeter";
import CartPicker from "../CartPicker/CartPicker";
import AddressForm from "../AddressForm/AddressForm";
import SavedAddresses from "../SavedAddresses/SavedAddresses";
import OrderSummary from "../OrderSummary/OrderSummary";
import PayPanel from "../PayPanel/PayPanel";
import OrderTerms from "../OrderTerms/OrderTerms";
import MobileBar from "../MobileBar/MobileBar";
import StepProgress from "../StepProgress/StepProgress";
import ui from "../ui.module.css";
import styles from "./Checkout.module.css";

/* =========================================================
   /order — premium UPI checkout (partner ke order.html ka poora flow, naye design mein)
   1. Paudhe (25+ = bulk rate)   2. Pata   3. Kul → QR → UTR + screenshot → WhatsApp + Sheet
   Sheet mein save hua ya nahi — GET se pakka (3s, phir har 4s, 5 baar; 2nd pe dobara POST)
   Adhoora order phone mein yaad (localStorage, 24 ghante) — refresh / tab band / language badlo, order number wahi rahe
   ========================================================= */

// Phone wizard ka kadam URL mein (?step=2) — taaki phone ka back button pichhle kadam pe le jaaye
function readStep() {
  try {
    const s = Number(new URLSearchParams(window.location.search).get("step"));
    return s === 2 || s === 3 ? s : 1;
  } catch {
    return 1;
  }
}

const pick = (v, lang) => (v && typeof v === "object" && "hi" in v ? (v[lang] ?? v.hi) : v);

// Home ke cards se: /order?add=mango (tokri mein 1 jod do) · /order?show=kinnow,lemon (sujhav mein sabse upar)
function readIds(key) {
  try {
    const v = new URLSearchParams(window.location.search).get(key) || "";
    return v
      .split(",")
      .map((x) => x.trim())
      .filter((x) => PLANTS.some((p) => p.id === x))
      .slice(0, 10);
  } catch {
    return [];
  }
}

function hashForm(f) {
  const s = Object.values(f).join("~");
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return h;
}

// Checkout ki ek line (SKU) ki ginti → cart ("मेरी सूची" / login wale ka DB cart) mein bhi wahi.
// Pehle checkout apni alag list rakhta tha: yahan hataya, upar cart mein paudha pada reh jaata tha.
// Ek SKU pe cart ki kai lines aa sakti hain (aam ki koi bhi kism → "आम") — pehli line pe ginti, baaki hata do.
function syncSkuToCart(sku, n) {
  if (!sku || sku.test) return;
  const items = getOrderItems();
  const isThis = (it) => skuFor(it.id, it.variety) === sku;
  const first = items.findIndex(isThis);
  let next;
  if (first < 0) next = n > 0 ? [...items, { id: sku.plant, variety: sku.variety, qty: n }] : items;
  else
    next = items
      .map((it, i) => (i === first ? { ...it, qty: n } : it))
      .filter((it, i) => (i === first ? n > 0 : !isThis(it)));
  if (next !== items) replaceItems(next);
}

export default function Checkout() {
  const { lang, t } = useLang();
  const { items: listItems, note: listNote } = useOrder(); // website ki "मेरी सूची" (+ uska note)

  const [qty, setQty] = useState(emptyQty);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [order, setOrder] = useState(null);
  const [utr, setUtr] = useState("");
  const [shot, setShot] = useState(null); // { b64, url }
  const [proofErr, setProofErr] = useState({});
  const [sentBox, setSentBox] = useState(false);
  const [sent, setSent] = useState(null); // wait | ok | fail
  const [makeMsg, setMakeMsg] = useState(null);
  const [copyMsg, setCopyMsg] = useState(null);
  const [note, setNote] = useState(null); // { kind: "list" | "changed", missing }
  const [mstep, setMstep] = useState(1); // phone wizard: 1 पौधे · 2 पता · 3 पेमेंट (desktop pe sab ek saath)
  const [barMsg, setBarMsg] = useState(null);
  const [testOn, setTestOn] = useState(false); // ?test=1 → ₹1 wala test paudha (sirf live test)
  const [ready, setReady] = useState(false); // pichhla checkout wapas aa gaya — ab "मेरी सूची" jodo
  const [focusIds, setFocusIds] = useState([]); // ?show= wale paudhe — sujhav mein pehle
  const isPhone = useMedia("(max-width: 1023px)");
  const router = useRouter();
  const layoutRef = useRef(null);

  const fieldRefs = useRef({});
  const honeyRef = useRef(null);
  const utrRef = useRef(null);
  const shotRef = useRef(null);
  const sendRef = useRef(null);
  const payRef = useRef(null);
  const plantsRef = useRef(null);
  const restoredRef = useRef(false);
  // "मेरी सूची" ka kaunsa roop checkout mein jud chuka hai — list badli to hi dobara jode
  const listSigRef = useRef("");
  const firstSyncRef = useRef(true); // "भर दिए गए" wala note sirf pehli baar
  const resumeRef = useRef(false);
  const touchedRef = useRef(false);
  const doneRef = useRef(false);
  const sentKeyRef = useRef("");
  const vtokRef = useRef("");
  const logRef = useRef(null);
  const live = useRef({});

  const totals = useMemo(() => calcTotals(qty), [qty]);
  const statusHref = order ? `${localize(lang, "/order/status")}?o=${encodeURIComponent(order.id)}` : "";
  const message = useMemo(() => {
    if (!order) return "";
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    return composeMessage({ order, form, utr, lang, statusUrl: origin + statusHref });
  }, [order, form, utr, lang, statusHref]);

  useEffect(() => {
    live.current = { order, form, utr, shot, qty, lang, sentBox, sent };
  });

  /* ---------- Order → Firestore (ASLI) · Sheet ki copy server bhejta hai ---------- */
  const bodyOf = useCallback(() => {
    const L = live.current;
    return {
      id: L.order.id, // wahi number jo UPI note / WhatsApp mein gaya
      items: PLANTS.map((p, i) => ({ plantId: p.id, qty: L.qty[i] || 0 })).filter((x) => x.qty > 0 && !PLANTS.find((p) => p.id === x.plantId)?.test),
      name: L.form.name.trim(),
      phone: cleanPhone(L.form.phone),
      address: {
        line: L.form.addr.trim(),
        city: L.form.city.trim(),
        dist: L.form.dist.trim(),
        state: L.form.state,
        pin: digits(L.form.pin),
      },
      note: L.form.note.trim(),
      clientTotal: L.order.total,
      lang: L.lang,
      utr: L.utr,
      shot: L.shot?.b64 ?? "",
      fax_ref: honeyRef.current?.value ?? "",
    };
  }, []);

  const logOrder = useCallback(async () => {
    const L = live.current;
    if (!L.order) return;
    const key = `${L.order.id}|${L.utr}|${L.shot ? 1 : 0}|${hashForm(L.form)}`;
    if (sentKeyRef.current === key) return;
    sentKeyRef.current = key;
    const id = L.order.id;
    const tok = `${key}|${Date.now()}`;
    vtokRef.current = tok;
    setSent("wait");

    // Screenshot ke saath bada ho sakta hai, dheema net — 45s tak
    const r = await api("/api/orders", { method: "POST", body: bodyOf(), timeout: 45_000 });
    if (vtokRef.current !== tok) return;
    const L2 = live.current.lang;
    const askWa = {
      label: pick(CT.toast.whatsapp, L2),
      onClick: () => window.open(waLink(CT.status.askText[L2](id)), "_blank"),
    };

    if (r.ok) {
      setSent("ok");
      doneRef.current = true;
      clearSession(SESSION_KEY);
      clearOrder(); // order DB mein pahunch gaya — "मेरी सूची" (aur login wale ka DB cart) khaali, agla order naye se
      if (r.priceChanged && r.order) {
        // DB ka rate is page ke rate se alag nikla (rate abhi-abhi badla) — seedha batao, dobara pay na kare
        toast.warning(pick(CT.toast.mismatch, L2), {
          description: CT.toast.mismatchSub[L2](money(r.order.total || 0)),
          duration: Infinity,
          action: askWa,
        });
      } else {
        toast.success(pick(CT.toast.saved, L2), { description: CT.toast.savedSub[L2](id) });
      }
      return;
    }

    setSent("fail");
    sentKeyRef.current = ""; // dobara dabaane pe phir bheje
    if (r.error === "invalid") {
      toast.error(pick(CT.pay.fixFirst, L2));
      return;
    }
    const why = errorText(r.error, L2);
    toast.error(pick(CT.toast.failed, L2), {
      description: why.title + " — " + pick(CT.toast.failedSub, L2),
      duration: 15000,
      action: { label: RETRY[L2], onClick: () => logRef.current?.() },
      cancel: askWa,
    });
  }, [bodyOf]);
  // toast ka "फिर कोशिश करें" isi se (function apne andar se khud ko nahi bula sakta)
  useEffect(() => {
    logRef.current = logOrder;
  }, [logOrder]);

  // Page chhodte hi verify ka loop band
  useEffect(
    () => () => {
      vtokRef.current = "";
    },
    [],
  );

  /* ---------- Restore (pehle) → warna "मेरी सूची" se bharo ---------- */
  useEffect(() => {
    const d = loadSession(SESSION_KEY);
    // Test paudha: ?test=1 → is tab mein on · ?test=0 → off
    let test = false;
    try {
      const tv = new URLSearchParams(window.location.search).get("test");
      if (tv === "1") sessionStorage.setItem(TEST_KEY, "1");
      if (tv === "0") sessionStorage.removeItem(TEST_KEY);
      test = sessionStorage.getItem(TEST_KEY) === "1";
    } catch {
      test = false;
    }
    const testIdx = PLANTS.findIndex((p) => p.test);
    // Pichhle order mein test paudha tha to wo bhi wapas aaye (warna order number kho jaata)
    if (!test && testIdx >= 0 && clampQty(d?.q?.[testIdx]) > 0) test = true;
    const addIds = readIds("add");
    const showIds = readIds("show");
    if (addIds.length || showIds.length) {
      // URL saaf karo — reload pe dobara na jude (step wala param rehne do)
      const u0 = new URL(window.location.href);
      u0.searchParams.delete("add");
      u0.searchParams.delete("show");
      window.history.replaceState(null, "", u0);
    }
    // URL ka kadam (?step=2/3) tabhi jab wahan tak pahunch sakte hon (reload / share kiya link)
    const want = readStep();
    const hasPlants = !!d && Array.isArray(d.q) && d.q.some((x, i) => clampQty(x) > 0 && (test || i !== testIdx));
    const ok = want === 1 || (want === 2 && hasPlants) || (want === 3 && hasPlants && !!d?.id);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- URL + browser storage sirf yahin padh sakte hain
    setTestOn(test);
    setReady(true);
    let phoneNow = false;
    try {
      phoneNow = window.matchMedia("(max-width: 1023px)").matches;
    } catch {}
    if (ok && phoneNow && want === 1 && hasPlants && d?.id && !addIds.length) {
      // Bana hua order (naya tab / link dobara khola): seedha pay wale kadam pe — order number saamne
      // (history mein 2 aur 3 dono, taaki phone ka back pichhle kadam pe jaaye)
      for (const k of [2, 3]) {
        const u = new URL(window.location.href);
        u.searchParams.set("step", String(k));
        window.history.pushState(null, "", u);
      }
      setMstep(3);
    } else if (ok) setMstep(want);
    else {
      const u = new URL(window.location.href);
      u.searchParams.delete("step");
      window.history.replaceState(null, "", u);
    }
    if (showIds.length) setFocusIds(showIds);
    if (addIds.length) {
      touchedRef.current = true; // "मेरी सूची" ka bharna ise na mitaye
      // Cart hi sach hai — ?add= wala paudha cart mein jodo (cart → checkout sync use yahan le aayega)
      const cartNow = getOrderItems();
      for (const id of addIds) {
        const sku = PLANTS.find((p) => p.id === id);
        if (sku && !cartNow.some((it) => skuFor(it.id, it.variety) === sku)) syncSkuToCart(sku, 1);
      }
      const names = addIds.map((x) => PLANTS.find((p) => p.id === x)).map((p) => (lang === "en" ? p.en : p.hi));
      toast.success(CT.toast.added[lang](names.join(", ")));
      if (d) {
        // Pichhla adhoora checkout: pata wagairah rakho, par order/pay naye se (paudhe badle hain)
        restoredRef.current = true;
        listSigRef.current = typeof d.ls === "string" ? d.ls : "";
        setForm({ ...EMPTY_FORM, ...(d.f || {}) });
      }
      return;
    }
    if (!d) return;
    restoredRef.current = true;
    listSigRef.current = typeof d.ls === "string" ? d.ls : "";
    const q = emptyQty().map((_, i) => (i === testIdx && !test ? 0 : clampQty(d.q?.[i])));
    const f = { ...EMPTY_FORM, ...(d.f || {}) };
    setQty(q);
    setForm(f);
    if (d.id && countOf(q) > 0) {
      setOrder(buildOrder(q, lang, d.id));
      setUtr(digits(d.utr || "").slice(0, 12));
      if (d.shot) setShot({ b64: d.shot, url: `data:image/jpeg;base64,${d.shot}` });
      if (d.sent) {
        setSentBox(true);
        if (d.ok) {
          setSent("ok");
          doneRef.current = true;
        } else {
          resumeRef.current = true; // pichli baar save pakka nahi hua tha — order set hote hi dobara
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- sirf pehli baar
  }, []);

  useEffect(() => {
    if (!resumeRef.current || !order) return;
    resumeRef.current = false;
    logOrder();
  }, [order, logOrder]);

  /* ---------- Cart ("मेरी सूची" / DB cart) → checkout: cart hi sach hai ----------
     Pehle: checkout cart se sirf Math.max se judta tha aur badlaav wapas nahi likhta tha →
     checkout mein paudha hataya, header ka cart phir bhi bhara; cart mein ghataya, checkout mein nahi ghata.
     Ab: checkout ki har ginti = cart ki ginti (checkout ke badlaav syncSkuToCart se cart mein jaate hain).
     Sirf ₹1 wala test paudha cart mein nahi hota — wo checkout ka hi rehta hai. */
  useEffect(() => {
    if (!ready || doneRef.current) return; // order bhej diya → clearOrder() se cart khaali, "भेज दिया" screen na mite
    // Hydration ke pehle render mein list khaali aa sakti hai — asli store khaali ho tabhi khaali maano
    if (!listItems.length && getOrderItems().length) return;
    listSigRef.current = listItems.map((it) => `${it.id}|${it.variety ?? ""}|${it.qty}`).join(",");
    const q = emptyQty();
    const missing = [];
    const needVar = [];
    for (const it of listItems) {
      // (paudha, kism) → SKU · amrud bina kism / band / special → "WhatsApp पर पूछें" wali list
      const sku = skuFor(it.id, it.variety);
      const i = sku ? PLANTS.indexOf(sku) : -1;
      if (i >= 0) q[i] = clampQty(q[i] + it.qty);
      else {
        const p = getPlant(it.id);
        // amrud bina kism → "किस्म चुनें" (online milta hai) · baaki (kela, poplar…) → WhatsApp
        if (p) (RATE_LIST_PLANTS[it.id]?.varietyOnly && !it.variety ? needVar : missing).push(p.name[lang] ?? p.name.hi);
      }
    }
    const prev = live.current.qty || emptyQty();
    const next = q.map((x, i) => (PLANTS[i].test ? prev[i] || 0 : x));
    if (next.some((x, i) => x !== prev[i])) {
      setQty(next);
      // Paudhe badle → purana order number / pay ab galat — naya banega
      if (live.current.order) {
        setOrder(null);
        setUtr("");
        setShot(null);
        setProofErr({});
        setSentBox(false);
        setSent(null);
        sentKeyRef.current = "";
        vtokRef.current = "";
      }
    }
    if (listNote?.trim()) setForm((f) => (f.note ? f : { ...f, note: listNote.trim().slice(0, 300) }));
    if (firstSyncRef.current) {
      firstSyncRef.current = false;
      if (listItems.length) setNote({ kind: "list", ok: countOf(q) > 0, missing: [...new Set(missing)], needVar: [...new Set(needVar)] });
    }
  }, [ready, listItems, listNote, lang]);

  /* ---------- Save: 400ms baad, order banate hi turant, aur page chhodte/refresh karte waqt ---------- */
  const saveNow = useCallback(() => {
    if (doneRef.current) return;
    const L = live.current;
    if (!L.qty) return;
    saveSession(SESSION_KEY, {
      q: L.qty,
      f: L.form,
      id: L.order?.id ?? "",
      utr: L.utr,
      shot: L.shot?.b64 ?? null,
      sent: L.sentBox,
      ok: L.sent === "ok",
      ls: listSigRef.current,
    });
  }, []);

  useEffect(() => {
    if (doneRef.current) return;
    const tm = setTimeout(saveNow, 400);
    return () => clearTimeout(tm);
  }, [qty, form, order, utr, shot, sentBox, sent, saveNow]);

  // Naya order number bana → bina ruke likh do (turant refresh kiya to bhi na khoye)
  const orderId = order?.id ?? "";
  useEffect(() => {
    if (orderId) saveNow();
  }, [orderId, saveNow]);

  useEffect(() => {
    const flush = () => saveNow();
    const onVis = () => {
      if (document.visibilityState === "hidden") saveNow();
    };
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [saveNow]);

  /* ---------- Actions ---------- */
  const resetPay = () => {
    setOrder(null);
    setUtr("");
    setShot(null);
    setProofErr({});
    setSentBox(false);
    setSent(null);
    setCopyMsg(null);
    sentKeyRef.current = "";
    vtokRef.current = "";
    doneRef.current = false;
  };

  const onQty = (i, n) => {
    touchedRef.current = true;
    setMakeMsg(null);
    const v = clampQty(n);
    setQty((prev) => {
      const next = [...prev];
      next[i] = v;
      return next;
    });
    syncSkuToCart(PLANTS[i], v); // header ka cart / cart page / DB cart — sab mein wahi
    if (order) {
      resetPay();
      setNote({ kind: "changed" });
    } else if (note?.kind === "changed") setNote(null);
  };

  const onField = (k, v) => {
    let val = v;
    if (k === "pin") val = digits(v).slice(0, 6);
    const next = { ...form, [k]: val };
    setForm(next);
    if (errors[k]) setErrors((e) => ({ ...e, [k]: validateForm(next)[k] }));
  };

  // Profile ka sev pata chuna → form bhar do (grahak ka note wahi rahe)
  const pickSaved = useCallback((x) => {
    setForm((f) => ({
      ...f,
      name: x.name ?? "",
      phone: x.phone ?? "",
      addr: x.address?.line ?? "",
      city: x.address?.city ?? "",
      dist: x.address?.dist ?? "",
      state: x.address?.state ?? "",
      pin: x.address?.pin ?? "",
    }));
    setErrors({});
  }, []);

  const focusField = (k) => {
    const el = fieldRefs.current[k];
    if (!el) return;
    scrollToEl(el, -140);
    setTimeout(() => el.focus({ preventScroll: true }), 450);
  };

  /* ---------- Phone wizard ---------- */
  const toTop = () => {
    const el = layoutRef.current;
    if (!el) return;
    const y = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 84);
    window.scrollTo({ top: y, behavior: "instant" });
  };

  // Aage: URL mein ?step=N (history entry) · Peeche: browser ka back (popstate) hi kadam badalta hai
  const goStep = (n) => {
    setBarMsg(null);
    if (n === mstep) return;
    const cur = readStep();
    if (n > mstep) {
      // beech ke kadam bhi history mein (1 → 3 kiya to back pe 2 aaye)
      for (let k = mstep + 1; k <= n; k++) {
        const u = new URL(window.location.href);
        u.searchParams.set("step", String(k));
        window.history.pushState(null, "", u);
      }
    } else if (cur === mstep && cur > 1) {
      window.history.go(n - mstep); // popstate → setMstep
      return;
    } else {
      const u = new URL(window.location.href);
      if (n === 1) u.searchParams.delete("step");
      else u.searchParams.set("step", String(n));
      window.history.replaceState(null, "", u);
    }
    setMstep(n);
    requestAnimationFrame(toTop);
  };

  useEffect(() => {
    const onPop = () => {
      setMstep(readStep());
      setBarMsg(null);
      requestAnimationFrame(toTop);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const canGo = (n) => (n === 1 ? true : n === 2 ? totals.count > 0 : !!order);

  const wizBack = () => {
    if (mstep > 1) return goStep(mstep - 1);
    if (window.history.length > 1) router.back();
    else router.push(localize(lang, "/plants"));
  };

  const wizNext = () => {
    if (mstep === 1) {
      if (!totals.count) {
        toast.error(t(CT.pay.noPlant));
        return setBarMsg(t(CT.pay.noPlant));
      }
      return goStep(2);
    }
    if (mstep === 3 && order) return scrollToEl(sendRef.current, -140); // screenshot lag gaya → "ऑर्डर भेजें" tak
    make();
  };

  const make = () => {
    setMakeMsg(null);
    setBarMsg(null);
    if (!totals.count) {
      setMakeMsg(t(CT.pay.noPlant));
      toast.error(t(CT.pay.noPlant));
      if (isPhone) {
        setBarMsg(t(CT.pay.noPlant));
        goStep(1);
      } else scrollToEl(plantsRef.current);
      return;
    }
    if (CHECKOUT.minOrder && totals.sum < CHECKOUT.minOrder)
      return setMakeMsg(CT.pay.min[lang](money(CHECKOUT.minOrder)));
    if (totals.grand > CHECKOUT.maxTotal) return setMakeMsg(CT.pay.tooBig[lang](CHECKOUT.phoneDisplay));
    const errs = validateForm(form);
    setErrors(errs);
    const first = FIELD_ORDER.find((k) => errs[k]);
    if (first) {
      setMakeMsg(t(CT.pay.fixRed));
      toast.error(t(CT.pay.fixRed));
      if (isPhone) {
        setBarMsg(t(CT.pay.fixRed));
        if (mstep !== 2) goStep(2);
        setTimeout(() => focusField(first), 120);
      } else focusField(first);
      return;
    }
    if (!order) {
      setOrder(buildOrder(qty, lang, newOrderId()));
      setNote(null);
    }
    if (isPhone) goStep(3);
    else requestAnimationFrame(() => requestAnimationFrame(() => scrollToEl(payRef.current)));
  };

  const onSendClick = (e) => {
    const errs = validateForm(form);
    const first = FIELD_ORDER.find((k) => errs[k]);
    if (first) {
      e.preventDefault();
      setErrors(errs);
      setCopyMsg({ text: t(CT.pay.fixFirst), bad: true });
      toast.error(t(CT.pay.fixFirst));
      if (isPhone) {
        goStep(2);
        setTimeout(() => focusField(first), 120);
      } else focusField(first);
      return;
    }
    // Screenshot zaroori · UTR ab zaroori nahi — par likha hai to 12 ank ka ho
    if (!shot) {
      e.preventDefault();
      setProofErr({ shot: true });
      toast.error(t(CT.pay.shotErr));
      scrollToEl(shotRef.current, -160);
      return;
    }
    if (utr && !UTR_RE.test(utr)) {
      e.preventDefault();
      setProofErr({ utr: true });
      toast.error(t(CT.pay.utrOptErr));
      scrollToEl(utrRef.current, -160);
      setTimeout(() => utrRef.current?.focus({ preventScroll: true }), 450);
      return;
    }
    setProofErr({});
    setCopyMsg(null);
    logOrder();
    rememberOrder(order.id); // status page pe "इस फ़ोन के ऑर्डर" mein dikhe
    setSentBox(true);
  };

  const onCopy = async () => {
    const errs = validateForm(form);
    const first = FIELD_ORDER.find((k) => errs[k]);
    if (first) {
      setErrors(errs);
      setCopyMsg({ text: t(CT.pay.fixFirst), bad: true });
      focusField(first);
      return;
    }
    if (shot && (!utr || UTR_RE.test(utr))) logOrder();
    const ok = await copyText(message);
    setCopyMsg({ text: t(ok ? CT.pay.copied : CT.pay.notCopied), bad: !ok });
    if (ok) toast.success(t(CT.pay.copied));
    else toast.error(t(CT.pay.notCopied));
  };

  const formOk = order && !FIELD_ORDER.some((k) => errors[k]);
  // Bill ka bada button — jis kadam pe customer hai, wahi kaam (paise bhej diye to "पेमेंट करें" nahi)
  const stage = !order ? "make" : sentBox ? "sent" : shot ? "proof" : "pay";
  const primaryLabel = {
    make: t(CT.pay.makeShort),
    pay: t(CT.pay.payNow),
    proof: t(CT.pay.toSend),
    sent: null,
  }[stage];
  const onPrimary = () => {
    if (stage === "make") make();
    else if (stage === "pay") scrollToEl(payRef.current);
    else if (stage === "proof") scrollToEl(sendRef.current, -140);
  };

  return (
    <>
      <div className={styles.hero} data-mstep={mstep}>
        <CheckoutHero />
      </div>

      <div ref={layoutRef} className={`container ${styles.layout}`} data-mstep={mstep}>
        <div className={styles.main}>
          <StepProgress step={mstep} canGo={canGo} onGo={goStep} />

          <div className={styles.wstep} data-active={mstep === 1 || undefined}>
            {/* Phone: bade hero ki jagah — title, madad ka phone, purana order */}
            <div className={styles.intro}>
              <h1 className={styles.introTitle}>{t(CT.intro.title)}</h1>
              <div className={styles.introLinks}>
                <a className={styles.introCall} href={`tel:+91${CHECKOUT.phoneDisplay}`}>
                  <Phone size={16} strokeWidth={2.2} aria-hidden="true" />
                  <span>
                    {t(CT.intro.help)} <b lang="en">{CHECKOUT.phoneDisplay}</b>
                  </span>
                </a>
                <LocaleLink className={styles.introOld} href="/order/status">
                  {t(CT.intro.old)}
                  <ChevronRight size={16} strokeWidth={2.4} aria-hidden="true" />
                </LocaleLink>
              </div>
            </div>

            <div className={`${ui.callout} ${styles.notice}`}>
              <Truck size={18} strokeWidth={2} aria-hidden="true" />
              <span>{t(CT.noticeShort)}</span>
            </div>

            {note?.kind === "list" && (note.ok || note.missing.length || note.needVar?.length) ? (
              <div className={`${ui.callout} ${ui.calloutGreen}`} role="status">
                <Info size={18} strokeWidth={2} aria-hidden="true" />
                <span>
                  {note.ok ? t(CT.plants.fromList) : null}
                  {note.ok && note.missing.length ? " " : null}
                  {note.missing.length ? CT.plants.notInList[lang](note.missing.join(", ")) : null}
                  {note.needVar?.length ? ` ${CT.plants.needVariety[lang](note.needVar.join(", "))}` : null}
                </span>
              </div>
            ) : null}

            <div ref={plantsRef}>
              <StepCard
                n={1}
                id="step-plants"
                title={t(CT.plants.step)}
                hint={t(CT.plants.hint)}
                done={totals.count > 0}
              >
                <BulkMeter count={totals.bulkCount} />
                {note?.kind === "changed" ? (
                  <div className={`${ui.callout}`} role="status">
                    <Info size={18} strokeWidth={2} aria-hidden="true" />
                    <span>{t(CT.plants.changed)}</span>
                  </div>
                ) : null}
                <CartPicker qty={qty} bulkCount={totals.bulkCount} onQty={onQty} focus={focusIds} showTest={testOn} />
              </StepCard>
            </div>
          </div>

          <div className={styles.wstep} data-active={mstep === 2 || undefined}>
            <StepCard n={2} id="step-details" title={t(CT.form.step)} hint={t(CT.form.hint)} done={!!formOk}>
              <SavedAddresses form={form} onPick={pickSaved} />
              <AddressForm form={form} errors={errors} onChange={onField} fieldRefs={fieldRefs} honeyRef={honeyRef} />
            </StepCard>
          </div>

          <div className={styles.wstep} data-active={mstep === 3 || undefined}>
            <StepCard
              n={3}
              id="step-pay"
              title={t(CT.pay.step)}
              hint={order ? null : t(CT.pay.hint)}
              done={sent === "ok"}
            >
              <div className={styles.mobileOnly}>
                <OrderSummary compact qty={qty} totals={totals} />
              </div>

              {!order ? (
                <div className={styles.make}>
                  <button type="button" className={`${ui.btn} ${ui.full} ${styles.makeBtn}`} onClick={make}>
                    {t(CT.pay.make)}
                  </button>
                  {makeMsg ? (
                    <p className={`${ui.msg} ${ui.msgBad}`} role="alert">
                      {makeMsg}
                    </p>
                  ) : null}
                </div>
              ) : (
                <div ref={payRef} className={styles.pay}>
                  <PayPanel
                    order={order}
                    message={message}
                    utr={utr}
                    onUtr={(v) => {
                      setUtr(v);
                      if (proofErr.utr && (!v || UTR_RE.test(v))) setProofErr((p) => ({ ...p, utr: false }));
                    }}
                    shot={shot}
                    onShot={(s) => {
                      setShot(s);
                      if (s) setProofErr((p) => ({ ...p, shot: false }));
                    }}
                    proofErr={proofErr}
                    utrRef={utrRef}
                    shotRef={shotRef}
                    sendRef={sendRef}
                    onSendClick={onSendClick}
                    onCopy={onCopy}
                    copyMsg={copyMsg}
                    sentBox={sentBox}
                    sentState={sent}
                    statusHref={statusHref}
                  />
                </div>
              )}
            </StepCard>

            <OrderTerms />
          </div>
        </div>

        <aside className={styles.aside} aria-label={t(CT.summary.title)}>
          <div className={styles.sticky}>
            <OrderSummary
              qty={qty}
              totals={totals}
              orderId={order?.id}
              onPrimary={stage === "sent" ? null : onPrimary}
              primaryLabel={primaryLabel}
              stage={stage}
            />
          </div>
        </aside>
      </div>

      <MobileBar
        count={totals.count}
        total={totals.grand}
        onBack={wizBack}
        onNext={wizNext}
        msg={barMsg}
        nextLabel={
          mstep === 1
            ? t(CT.wiz.next1)
            : mstep === 2
              ? t(CT.wiz.next2)
              : !order
                ? t(CT.wiz.next3)
                : stage === "proof"
                  ? t(CT.pay.toSend)
                  : null
        }
      />
    </>
  );
}
