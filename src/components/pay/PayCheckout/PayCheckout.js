"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ChevronLeft, ShoppingBag } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { localize } from "@/i18n/config";
import LocaleLink from "@/i18n/LocaleLink";
import { useOrder, clearOrder, getOrderItems } from "@/components/plants/orderStore";
import { getPlant } from "@/components/plants/plantsModel";
import { PLANTS, SESSION_KEY, skuFor } from "@/components/checkout/checkoutData";
import {
  EMPTY_FORM,
  FIELD_ORDER,
  clampQty,
  cleanPhone,
  digits,
  emptyQty,
  money,
  rememberOrder,
  scrollToEl,
  totals as calcTotals,
  validateForm,
} from "@/components/checkout/checkoutModel";
import { errorText, RETRY } from "@/components/feedback/apiErrors";
import OrderTerms from "@/components/checkout/OrderTerms/OrderTerms";
import CheckoutSteps from "../CheckoutSteps/CheckoutSteps";
import AddressCard from "../AddressCard/AddressCard";
import ItemsCard from "../ItemsCard/ItemsCard";
import BillCard from "../BillCard/BillCard";
import PayBar from "../PayBar/PayBar";
import PayFlow from "../PayFlow/PayFlow";
import { createPayment, fetchOrderStatus, loadRazorpay, reportFailure, resetPayNonce, verifyPayment } from "../payClient";
import { FAIL_REASON, PT } from "../payText";
import s from "./PayCheckout.module.css";

/* =========================================================
   /order — ek page ka checkout (Blinkit jaisa): पता → पौधे → बिल → "₹X पेमेंट करें"
   Paudhe badalna /cart pe (cart hi sach hai). Rakam server ki — yahan sirf dikhane ke liye.

   Payment ke padaav (PayFlow poori screen pe):
     creating → opening → paying (Razorpay window) → verifying → success → /order/status?o=ID&new=1
                                          ↘ dismissed / failed (order bacha, "फिर से पेमेंट करें" — wahi order, wahi Razorpay order)
                                          ↘ pending (verify ka jawab nahi aaya — status page khud Razorpay se poochhega)
   Refresh beech mein → "snp:pay-live" se pichhla order jaancho (resume).
   Cart tabhi khaali jab paisa pakka.
   ========================================================= */

const ADDR_KEY = "snp:pay-addr"; // pata yaad (agli baar dobara na likhna pade) — note nahi
const LIVE_KEY = "snp:pay-live"; // pay chal raha tha: { id, amount, t, sig }
const RESUME_MS = 15 * 60_000;

// Tokri ki pehchaan — resume sirf tab jab tokri WAHI ho jiska pay chal raha tha
// (Dec 2026 bug: pay ke baad "Buy now" → naye checkout pe purane order ka "Payment done" chha jaata tha)
const cartSig = () =>
  JSON.stringify(
    getOrderItems()
      .map((x) => `${x.id}|${x.variety ?? ""}|${x.qty}`)
      .sort(),
  );
const BRAND = "#1b3a28";

const stamp = () => Date.now();
const pick = (v, lang) => (v && typeof v === "object" && "hi" in v ? (v[lang] ?? v.hi) : v);
// Server ke error field → form ke field
const SERVER_FIELD = {
  line: "addr",
  name: "name",
  phone: "phone",
  city: "city",
  dist: "dist",
  state: "state",
  pin: "pin",
};

function readJson(st, key) {
  try {
    return JSON.parse(st.getItem(key) || "null");
  } catch {
    return null;
  }
}
function writeJson(st, key, v) {
  try {
    if (v == null) st.removeItem(key);
    else st.setItem(key, JSON.stringify(v));
  } catch {}
}

export default function PayCheckout() {
  const { lang, t } = useLang();
  const router = useRouter();
  const { items: cartItems, note: cartNote } = useOrder();

  const [mounted, setMounted] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [editing, setEditing] = useState(true);
  const [phase, setPhase] = useState(null);
  const [flow, setFlow] = useState({ id: "", amount: 0, reason: "" });
  const fieldRefs = useRef({});
  const honeyRef = useRef(null);
  const busyRef = useRef(false);
  const live = useRef({});

  /* ---------- Cart → SKU ginti (+ jinka online rate nahi) ---------- */
  const { qty, missing } = useMemo(() => {
    const q = emptyQty();
    const miss = [];
    for (const it of cartItems) {
      const sku = skuFor(it.id, it.variety);
      const i = sku ? PLANTS.indexOf(sku) : -1;
      if (i >= 0 && !sku.test) q[i] = clampQty(q[i] + it.qty);
      else {
        // online rate nahi (kela, poplar…) ya amrud bina kism — WhatsApp wali list
        const p = getPlant(it.id);
        if (p) miss.push(p.name[lang] ?? p.name.hi);
      }
    }
    return { qty: q, missing: [...new Set(miss)] };
  }, [cartItems, lang]);
  const totals = useMemo(() => calcTotals(qty), [qty]);
  const valid = Object.keys(validateForm(form)).length === 0;

  useEffect(() => {
    live.current = { form, qty, totals, lang, phase };
  });

  /* ---------- Paisa pakka → jashn → status page ---------- */
  function done(id, amount) {
    setFlow((f) => ({ ...f, id, amount: amount || f.amount }));
    setPhase("success");
    writeJson(window.sessionStorage, LIVE_KEY, null);
    clearOrder(); // ab tokri khaali (login wale ka DB cart server pe markPaid ne khaali kiya)
    resetPayNonce();
    rememberOrder(id);
    try {
      navigator.vibrate?.(30);
    } catch {}
    setTimeout(() => router.replace(`${localize(lang, "/order/status")}?o=${encodeURIComponent(id)}&new=1`), 1900);
  }

  // Verify ka jawab nahi aaya — 3 baar status poochho (reconcile server pe), phir "pending"
  async function settle(id, amount) {
    for (let i = 0; i < 3; i++) {
      await new Promise((r) => setTimeout(r, 2500));
      const r = await fetchOrderStatus(id);
      if (r.ok && r.paid) return done(id, amount);
    }
    setPhase("pending");
  }

  // ⚠️ Next 16 + cacheComponents: route chhodne pe page unmount NAHI hota, <Activity hidden> mein state bachi rehti hai.
  // Wapas /order aaye ("नया ऑर्डर करें") to purani "पेमेंट हो गया" screen zinda mil rahi thi (Dec 2026 bug).
  // Effect ka cleanup chhupte waqt chalta hai → payment ki saari state yahin saaf.
  useEffect(
    () => () => {
      busyRef.current = false;
      setPhase(null);
      setFlow({ id: "", amount: 0, reason: "" });
      setErrors({});
    },
    [],
  );

  /* ---------- Pehli baar: yaad pata (naya → purane checkout wala) + adhoora payment ---------- */
  useEffect(() => {
    let f = readJson(window.localStorage, ADDR_KEY);
    if (!f) f = readJson(window.localStorage, SESSION_KEY)?.f ?? null;
    const start = {
      ...EMPTY_FORM,
      ...(f && typeof f === "object" ? f : {}),
      note: "",
    };
    // eslint-disable-next-line react-hooks/set-state-in-effect -- browser storage sirf yahin
    setForm(start);
    setEditing(Object.keys(validateForm(start)).length > 0);
    setMounted(true);

    // Refresh beech payment mein: wahi tokri + 15 min ke andar → pichhla payment jaancho. Warna nishaan mita do.
    const pend = readJson(window.sessionStorage, LIVE_KEY);
    writeJson(window.sessionStorage, LIVE_KEY, null);
    if (pend?.id && pend.sig === cartSig() && stamp() - (pend.t || 0) < RESUME_MS) {
      setFlow({ id: pend.id, amount: pend.amount || 0, reason: "" });
      setPhase("resume");
      fetchOrderStatus(pend.id).then((r) => {
        if (r.ok && r.paid) done(pend.id, r.amount || pend.amount);
        else {
          setPhase(null);
          if (r.ok && r.stage === "pending_payment")
            toast(pick(PT.flow.dismissed, lang), {
              description: pick(PT.flow.dismissedSub, lang),
            });
        }
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- sirf pehli baar
  }, []);

  // Cart ka note → checkout ka note (khaali ho tabhi) — render ke dauraan, effect nahi
  const [noteSeen, setNoteSeen] = useState("");
  if (mounted && cartNote?.trim() && cartNote !== noteSeen) {
    setNoteSeen(cartNote);
    if (!form.note) setForm({ ...form, note: cartNote.trim().slice(0, 300) });
  }

  // Pata yaad rakho (400ms baad) — sirf bhara hua, note nahi
  useEffect(() => {
    if (!mounted) return;
    const tm = setTimeout(() => {
      const { note: _n, ...rest } = form;
      if (Object.values(rest).some((v) => String(v).trim())) writeJson(window.localStorage, ADDR_KEY, rest);
    }, 400);
    return () => clearTimeout(tm);
  }, [form, mounted]);

  /* ---------- Pata ---------- */
  const onField = (k, v) => {
    const val = k === "pin" ? digits(v).slice(0, 6) : v;
    const next = { ...form, [k]: val };
    setForm(next);
    if (errors[k]) setErrors((e) => ({ ...e, [k]: validateForm(next)[k] }));
  };

  const pickSaved = useCallback((x) => {
    setForm((f) => {
      const next = {
        ...f,
        name: x.name ?? "",
        phone: x.phone ?? "",
        addr: x.address?.line ?? "",
        city: x.address?.city ?? "",
        dist: x.address?.dist ?? "",
        state: x.address?.state ?? "",
        pin: x.address?.pin ?? "",
      };
      if (Object.keys(validateForm(next)).length === 0) setEditing(false); // sev pata chuna → seedha card
      return next;
    });
    setErrors({});
  }, []);

  const focusFirst = (errs) => {
    const k = FIELD_ORDER.find((x) => errs[x]);
    const el = k && fieldRefs.current[k];
    if (!el) return;
    scrollToEl(el, -120);
    setTimeout(() => el.focus({ preventScroll: true }), 420);
  };

  const confirmAddress = () => {
    const e = validateForm(form);
    setErrors(e);
    if (Object.keys(e).length) {
      focusFirst(e);
      return false;
    }
    setEditing(false);
    return true;
  };

  /* ---------- "₹X पेमेंट करें" ---------- */
  const pay = async () => {
    if (busyRef.current) return;
    const L = live.current;
    if (!L.totals.count) return;
    if (!confirmAddress()) {
      toast.error(pick(PT.err.invalid, lang));
      setEditing(true);
      return;
    }
    busyRef.current = true;
    setPhase("creating");

    const f = L.form;
    const body = {
      items: PLANTS.map((p, i) => ({
        plantId: p.id,
        qty: L.qty[i] || 0,
      })).filter((x) => x.qty > 0),
      name: f.name.trim(),
      phone: cleanPhone(f.phone),
      address: {
        line: f.addr.trim(),
        city: f.city.trim(),
        dist: f.dist.trim(),
        state: f.state,
        pin: digits(f.pin),
      },
      note: f.note.trim(),
      lang,
      clientTotal: L.totals.grand,
      fax_ref: honeyRef.current?.value ?? "",
    };

    const r = await createPayment(body);
    if (!r.ok) {
      busyRef.current = false;
      setPhase(null);
      if (r.error === "invalid") {
        const e = {};
        for (const k of Object.keys(r.errors ?? {})) if (SERVER_FIELD[k]) e[SERVER_FIELD[k]] = true;
        setErrors(e);
        setEditing(true);
        setTimeout(() => focusFirst(e), 50);
        toast.error(pick(PT.err.invalid, lang));
        return;
      }
      const own = PT.err[r.error];
      const why = own ? { title: pick(own, lang) } : errorText(r.error, lang);
      toast.error(why.title, {
        description: own ? undefined : why.sub,
        duration: 10000,
        action:
          r.error === "empty" || r.error === "pay_not_configured" ? undefined : { label: RETRY[lang], onClick: () => pay() },
      });
      return;
    }

    const id = r.id;
    setFlow({ id, amount: r.total, reason: "" });
    if (r.priceChanged)
      toast.warning(PT.err.priceChanged[lang](money(r.total)), {
        duration: 12000,
      });
    if (r.paid) {
      busyRef.current = false;
      done(id, r.total);
      return;
    }

    setPhase("opening");
    let Razorpay;
    try {
      Razorpay = await loadRazorpay();
    } catch {
      busyRef.current = false;
      setPhase(null);
      toast.error(pick(PT.err.script, lang), {
        action: { label: RETRY[lang], onClick: () => pay() },
      });
      return;
    }

    let handled = false;
    let lastFail = null;
    writeJson(window.sessionStorage, LIVE_KEY, {
      id,
      amount: r.total,
      t: stamp(),
      sig: cartSig(),
    });

    const c = r.checkout;
    const rzp = new Razorpay({
      key: c.key,
      order_id: c.orderId,
      amount: c.amount,
      currency: c.currency,
      name: "SNP Biotech",
      description: `${lang === "en" ? "Order" : "ऑर्डर"} ${id}`,
      image: `${window.location.origin}/brand/icon-192.png`,
      prefill: c.prefill,
      notes: { snp_order: id },
      theme: { color: BRAND, backdrop_color: "rgba(10,26,18,0.72)" },
      // UPI sabse upar (zyaadatar grahak UPI se dete hain), baaki tareeke neeche
      config: {
        display: {
          blocks: {
            upi: {
              name: lang === "en" ? "Pay by UPI" : "UPI से पेमेंट",
              instruments: [{ method: "upi" }],
            },
          },
          sequence: ["block.upi"],
          preferences: { show_default_blocks: true },
        },
      },
      retry: { enabled: true, max_count: 3 },
      modal: {
        confirm_close: true,
        escape: false,
        ondismiss: () => {
          if (handled) return;
          busyRef.current = false;
          const reason = lastFail ? pick(FAIL_REASON[lastFail.reason], lang) || lastFail.description || "" : "";
          setFlow((x) => ({ ...x, reason }));
          setPhase(lastFail ? "failed" : "dismissed");
          writeJson(window.sessionStorage, LIVE_KEY, null);
          // UPI app mein pay karke seedha window band kar di ho — ek baar poochh lo
          fetchOrderStatus(id).then((st) => {
            if (st.ok && st.paid) done(id, r.total);
          });
        },
      },
      handler: async (resp) => {
        handled = true;
        setPhase("verifying");
        const v = await verifyPayment({ id, ...resp });
        busyRef.current = false;
        if (v.ok) done(id, r.total);
        else if (v.error === "bad_signature" || v.error === "wrong_order") {
          writeJson(window.sessionStorage, LIVE_KEY, null);
          setFlow((x) => ({ ...x, reason: "" }));
          setPhase("failed");
        } else settle(id, r.total); // net gaya — webhook/reconcile pakka karenge
      },
    });
    rzp.on("payment.failed", (resp) => {
      lastFail = resp?.error ?? {};
      reportFailure({
        id,
        razorpay_order_id: c.orderId,
        code: lastFail.code,
        reason: lastFail.reason || lastFail.description,
        payment_id: lastFail.metadata?.payment_id,
      });
    });
    setPhase("paying");
    rzp.open();
  };

  const closeFlow = () => {
    busyRef.current = false;
    writeJson(window.sessionStorage, LIVE_KEY, null);
    setPhase(null);
  };
  const retry = () => {
    setPhase(null);
    setTimeout(pay, 60);
  };
  const toStatus = () => router.replace(`${localize(lang, "/order/status")}?o=${encodeURIComponent(flow.id)}`);

  /* ---------- Render ---------- */
  const header = (
    <header className={s.head}>
      <LocaleLink href="/cart" className={s.back}>
        <ChevronLeft size={20} strokeWidth={2.4} aria-hidden="true" />
        <span>{t(PT.back)}</span>
      </LocaleLink>
      <h1 className={s.h1}>{t(PT.title)}</h1>
      <CheckoutSteps at={editing ? 1 : 2} />
    </header>
  );

  if (!mounted) {
    return (
      <div className={`container ${s.wrap}`} aria-busy="true">
        {header}
        <div className={s.skel} />
      </div>
    );
  }

  if (!totals.count && phase !== "success" && phase !== "resume") {
    return (
      <div className={`container ${s.wrap}`}>
        {header}
        <section className={s.empty}>
          <ShoppingBag size={40} strokeWidth={1.6} aria-hidden="true" />
          <h2 className={s.emptyH}>{t(PT.empty.title)}</h2>
          <p className={s.emptyP}>{t(PT.empty.sub)}</p>
          {missing.length ? <ItemsCard qty={qty} totals={totals} missing={missing} /> : null}
          <LocaleLink href="/plants" className={s.emptyBtn}>
            <span>{t(PT.empty.go)}</span>
          </LocaleLink>
        </section>
        <PayFlow phase={phase} amount={flow.amount} orderId={flow.id} onClose={closeFlow} onRetry={retry} onStatus={toStatus} />
      </div>
    );
  }

  return (
    <div className={`container ${s.wrap}`}>
      {header}
      <div className={s.grid}>
        <div className={s.main}>
          <AddressCard
            form={form}
            errors={errors}
            editing={editing}
            onEdit={() => setEditing(true)}
            onDone={confirmAddress}
            onField={onField}
            onPick={pickSaved}
            fieldRefs={fieldRefs}
            honeyRef={honeyRef}
          />
          <ItemsCard qty={qty} totals={totals} missing={missing} />
        </div>
        <aside className={s.side}>
          <BillCard totals={totals}>
            <PayBar variant="inline" amount={totals.grand} onPay={pay} busy={Boolean(phase)} />
          </BillCard>
        </aside>
        <div className={s.terms}>
          <OrderTerms />
        </div>
      </div>
      <PayBar amount={totals.grand} onPay={pay} busy={Boolean(phase)} hint={valid ? undefined : t(PT.addr.fix)} />
      <PayFlow
        phase={phase}
        amount={flow.amount}
        orderId={flow.id}
        reason={flow.reason}
        onClose={closeFlow}
        onRetry={retry}
        onStatus={toStatus}
      />
    </div>
  );
}
