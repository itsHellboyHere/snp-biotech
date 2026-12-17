"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CircleCheck, ChevronRight, CreditCard, MessageCircle, Package, RefreshCw, ShoppingBag } from "lucide-react";
import LocaleLink from "@/i18n/LocaleLink";
import { useLang } from "@/i18n/LangProvider";
import { localize } from "@/i18n/config";
import { CHECKOUT } from "../../checkoutData";
import { CT } from "../../checkoutText";
import { ID_RE, UTR_RE, money, recentOrders, rememberOrder, scrollToEl, waLink } from "../../checkoutModel";
import { postCourierPay, fetchStatus, postToSheet } from "../../checkoutApi";
import StatusLookup from "../../StatusLookup/StatusLookup";
import StatusTimeline from "../StatusTimeline/StatusTimeline";
import CourierPay from "../CourierPay/CourierPay";
import ShipCard from "../ShipCard/ShipCard";
import ui from "../../ui.module.css";
import styles from "./OrderStatus.module.css";

/* =========================================================
   /order/status?o=SNP-DDMM-XXXXXX — partner ke status.html ka poora logic, naye design mein
   - Har 60 sec chupchaap refresh (sirf jab tab saamne ho)
   - Packed + charge: courier QR → UTR + screenshot → "courierpay" POST → GET se pakka (cutrTail)
   ========================================================= */

const STAGE_IDX = { pending_payment: 0, received: 0, paid: 1, packed: 2, courierpaid: 2, shipped: 4 };

// Sheet ka item "अमरूद (Guava) × 30 = ₹3,600" — English mein bracket wala naam
const itemText = (s, lang) => (lang === "en" ? String(s).replace(/^[^(]*\(([^)]*)\)/, "$1") : String(s));

// Checkout se seedha aaye (?new=1) → upar jashn wala header (ek hi baar; URL se hata dete hain)
function readNew() {
  try {
    return new URLSearchParams(window.location.search).get("new") === "1";
  } catch {
    return false;
  }
}

const PAY_WORD = { upi: "UPI", card: { hi: "कार्ड", en: "Card" }, netbanking: { hi: "नेटबैंकिंग", en: "Netbanking" }, wallet: { hi: "वॉलेट", en: "Wallet" } };

function readId() {
  try {
    return (new URLSearchParams(window.location.search).get("o") || "").trim().toUpperCase();
  } catch {
    return "";
  }
}

export default function OrderStatus() {
  const { lang, t } = useLang();
  const router = useRouter();
  const S = CT.status;

  const [id, setId] = useState(null); // null = abhi URL padha nahi
  const [view, setView] = useState("load"); // load | find | err | view
  const [err, setErr] = useState("");
  const [data, setData] = useState(null);
  const [utr, setUtr] = useState("");
  const [shot, setShot] = useState(null);
  const [proofErr, setProofErr] = useState({});
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const [utrSent, setUtrSent] = useState(false);
  const [corrOpen, setCorrOpen] = useState(false);
  const [spin, setSpin] = useState(false);
  const utrRef = useRef(null);
  const alive = useRef(true);
  const [mine, setMine] = useState([]); // is phone pe kiye orders (localStorage)
  const [fresh, setFresh] = useState(false); // abhi-abhi pay karke aaye
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage sirf browser mein
    if (view === "find") setMine(recentOrders());
  }, [view]);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      setFresh(false); // Activity mein chhupa → wapas aane pe "ऑर्डर पक्का हो गया" dobara nahi
    };
  }, []);

  // URL se order number (sirf browser mein)
  useEffect(() => {
    const v = readId();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- URL browser mein hi milta hai
    setId(v);
    if (!ID_RE.test(v)) setView("find");
    if (readNew()) {
      setFresh(true);
      const u = new URL(window.location.href);
      u.searchParams.delete("new");
      window.history.replaceState(window.history.state, "", u);
    }
  }, []);

  const load = useCallback(
    async (quiet) => {
      if (!id || !ID_RE.test(id)) return;
      if (!CHECKOUT.sheetUrl) {
        setErr(t(S.netFail));
        setView("err");
        return;
      }
      if (!quiet) setView("load");
      setSpin(true);
      try {
        const d = await fetchStatus(id);
        if (!alive.current) return;
        if (d && d.ok) {
          setData(d);
          setView("view");
          rememberOrder(id); // WhatsApp link se khola (naya phone) — agli baar ek tap mein
        } else if (d && d.busy) {
          if (!quiet) {
            setErr(t(S.busy));
            setView("err");
          }
        } else {
          setErr(t(S.notFound));
          setView("err");
        }
      } catch {
        if (!quiet && alive.current) {
          setErr(t(S.netFail));
          setView("err");
        }
      } finally {
        if (alive.current) setSpin(false);
      }
    },
    [id, t, S],
  );

  useEffect(() => {
    if (!id || !ID_RE.test(id)) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- network se status laana
    load(false);
  }, [id, load]);

  // Pay pakka hone ka intezaar → har 5 sec (3 min tak; server Razorpay se khud milata hai) · baaki har 60 sec
  const waiting = data?.stage === "pending_payment";
  useEffect(() => {
    if (!id || !ID_RE.test(id)) return;
    const every = waiting ? 5000 : 60000;
    const until = Date.now() + 3 * 60_000;
    const tm = setInterval(() => {
      if (waiting && Date.now() > until) return;
      if (!document.hidden) load(true);
    }, every);
    return () => clearInterval(tm);
  }, [id, load, waiting]);

  const goTo = (v) => {
    router.replace(`${localize(lang, "/order/status")}?o=${encodeURIComponent(v)}`);
    setUtrSent(false);
    setCorrOpen(false);
    setData(null);
    setId(v);
  };

  /* ---------- Courier ka UTR bhejo ---------- */
  const sendCourier = () => {
    if (busy) return;
    const u = utr;
    if (!UTR_RE.test(u)) {
      setProofErr({ utr: true });
      setMsg({ text: t(S.utrLen), bad: true });
      toast.error(t(S.utrLen));
      scrollToEl(utrRef.current, -160);
      setTimeout(() => utrRef.current?.focus({ preventScroll: true }), 450);
      return;
    }
    if (!shot) {
      setProofErr({ shot: true });
      setMsg({ text: t(S.shotToo), bad: true });
      toast.error(t(S.shotToo));
      return;
    }
    setProofErr({});
    setBusy(true);
    setMsg({ text: t(S.sending), bad: false });
    const post = () => {
      postCourierPay(id, u); // DB (asli)
      postToSheet({ type: "courierpay", id, utr: u, shot: shot.b64 }); // screenshot ki copy
    };
    post();
    let n = 0;
    const again = () => {
      n++;
      if (n >= 5) {
        if (!alive.current) return;
        setBusy(false);
        setMsg({ text: t(S.sentFail), bad: true });
        toast.error(t(S.sentFail), {
          duration: 12000,
          action: { label: t(CT.toast.whatsapp), onClick: () => window.open(waLink(S.askText[lang](id)), "_blank") },
        });
        return;
      }
      if (n === 2) post();
      setTimeout(check, 4000);
    };
    const check = () => {
      if (!alive.current) return;
      fetchStatus(id)
        .then((d) => {
          if (!alive.current) return;
          if (d && d.ok && d.courierUtr && (!d.cutrTail || d.cutrTail === u.slice(-4))) {
            setUtrSent(true);
            setCorrOpen(false);
            setBusy(false);
            setMsg({ text: t(S.sentOk), bad: false });
            toast.success(t(S.sentOk));
            setData(d);
          } else again();
        })
        .catch(again);
    };
    setTimeout(check, 3000);
  };

  /* ---------- Kya dikhana hai ---------- */
  let h = "";
  let p = "";
  let needPay = false;
  let fixBtn = false;
  if (data) {
    const utrDone = !!data.courierUtr || utrSent;
    const st = data.stage;
    if (st === "pending_payment") [h, p] = [t(S.h.pending_payment), t(S.p.pending_payment)];
    else if (st === "received") [h, p] = [t(S.h.received), t(S.p.received)];
    else if (st === "paid") [h, p] = [t(S.h.paid), t(S.p.paid)];
    else if (st === "packed") {
      h = t(S.h.packed);
      if (data.charge === 0) p = t(S.p.packedFree);
      else if (!(data.charge > 0)) p = t(S.p.packedWait);
      else if (utrDone && !corrOpen) {
        p = t(S.p.packedUtr);
        fixBtn = true;
      } else if (utrDone && corrOpen) {
        p = t(S.p.packedUtr);
        needPay = true;
      } else {
        p = t(S.p.packedPay);
        needPay = true;
      }
    } else if (st === "courierpaid")
      [h, p] = [data.charge === 0 ? t(S.h.courierpaidFree) : t(S.h.courierpaid), t(S.p.courierpaid)];
    else if (st === "shipped") [h, p] = [t(S.h.shipped), data.tracking ? t(S.p.shipped) : t(S.p.shippedWait)];
    else if (st === "cancelled") [h, p] = [t(S.h.cancelled), t(S.p.cancelled)];
    else [h, p] = [t(S.h.received), t(S.p.received)];
  }
  const cancelled = data?.stage === "cancelled";
  const idx = STAGE_IDX[data?.stage] ?? 0;
  const showShip = data?.stage === "shipped" && (data.courier || data.tracking);

  return (
    <div className={`container ${styles.wrap}`}>
      <header className={styles.head}>
        <p className={`eyebrow ${styles.eyebrow}`}>{t(S.eyebrow)}</p>
        {id && ID_RE.test(id) ? (
          <h1 className={`h2 ${styles.title}`} lang="en">
            {id}
          </h1>
        ) : (
          <h1 className={`h2 ${styles.title}`}>{t(S.findTitle)}</h1>
        )}
        {data?.name ? <p className={styles.hello}>{S.hello[lang](data.name)}</p> : null}
      </header>

      {view === "find" ? (
        <div className={styles.find}>
          {mine.length ? (
            <section className={`${ui.card} ${styles.box}`} aria-labelledby="mine-h">
              <h2 id="mine-h" className={styles.findH}>
                <Package size={20} strokeWidth={2} aria-hidden="true" />
                {t(S.mine)}
              </h2>
              <ul className={styles.mine}>
                {mine.map((o) => (
                  <li key={o.id}>
                    <button type="button" className={styles.mineBtn} onClick={() => goTo(o.id)}>
                      <span className={styles.mineId} lang="en">
                        {o.id}
                      </span>
                      <span className={styles.mineGo}>
                        {t(S.mineOpen)}
                        <ChevronRight size={18} strokeWidth={2.4} aria-hidden="true" />
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <div className={`${ui.card} ${styles.box}`}>
            <StatusLookup initial={id ?? ""} onGo={goTo} />
          </div>

          <section className={`${ui.card} ${styles.box}`} aria-labelledby="where-h">
            <h2 id="where-h" className={styles.findH}>
              {t(S.where)}
            </h2>
            <ul className={styles.where}>
              {t(S.whereLines).map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
            <div className={styles.findActions}>
              <a
                className={`${ui.btn} ${ui.wa}`}
                href={waLink(t(S.whereAsk))}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle size={18} strokeWidth={2.2} aria-hidden="true" />
                {t(S.ask)}
              </a>
              <LocaleLink className={`${ui.ghost}`} href="/order">
                <ShoppingBag size={18} strokeWidth={2.2} aria-hidden="true" />
                {t(S.newOrder)}
              </LocaleLink>
            </div>
          </section>
        </div>
      ) : null}

      {view === "load" ? (
        <div className={`${ui.card} ${styles.box} ${styles.loading}`} role="status">
          <RefreshCw className={styles.spin} size={20} strokeWidth={2.2} aria-hidden="true" />
          {t(S.loading)}
        </div>
      ) : null}

      {view === "err" ? (
        <div className={`${ui.card} ${styles.box}`}>
          <p className={styles.errText} role="alert">
            {err}
          </p>
          <StatusLookup initial={id ?? ""} onGo={goTo} />
          <a
            className={`${ui.btn} ${ui.wa}`}
            href={waLink(id ? S.askText[lang](id) : "")}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle size={18} strokeWidth={2.2} aria-hidden="true" />
            {t(S.ask)}
          </a>
        </div>
      ) : null}

      {view === "view" && data ? (
        <div className={styles.grid}>
          <div className={styles.main}>
            {fresh && data.paid ? (
              <section className={styles.cheer} role="status">
                <span className={styles.cheerIcon} aria-hidden="true">
                  <CircleCheck size={30} strokeWidth={2.2} />
                </span>
                <div>
                  <h2 className={styles.cheerH}>{t(S.cheer)}</h2>
                  <p className={styles.cheerP}>
                    {S.cheerPaid[lang](money(data.amount || data.total || 0), data.payMethod ? t(PAY_WORD[data.payMethod] ?? data.payMethod) : "")}
                  </p>
                </div>
              </section>
            ) : null}
            <section className={`${ui.card} ${styles.box}`} aria-live="polite">
              {!cancelled ? <StatusTimeline idx={idx} /> : null}
              {/* Sheet sirf backup (v2.3) — rakam ki jaanch yahan nahi; asli total DB ka */}
              <div className={styles.now} data-cancel={cancelled || undefined}>
                <h2 className={styles.h}>{h}</h2>
                <p className={styles.p}>{p}</p>
              </div>
              {waiting ? (
                <div className={styles.payAgain}>
                  <span className={styles.live} aria-hidden="true" />
                  <span>{t(S.watching)}</span>
                  <LocaleLink href="/order" className={`${ui.btn} ${ui.lime}`}>
                    <CreditCard size={18} strokeWidth={2.2} aria-hidden="true" />
                    {t(S.payNow)}
                  </LocaleLink>
                </div>
              ) : null}
              {fixBtn ? (
                <button
                  type="button"
                  className={ui.ghost}
                  onClick={() => {
                    setCorrOpen(true);
                    setTimeout(() => scrollToEl(document.getElementById("courier-pay")), 60);
                  }}
                >
                  {t(S.utrFix)}
                </button>
              ) : null}
            </section>

            {needPay ? (
              <CourierPay
                id={id}
                charge={data.charge}
                utr={utr}
                onUtr={(v) => {
                  setUtr(v);
                  if (proofErr.utr) setProofErr((x) => ({ ...x, utr: false }));
                }}
                shot={shot}
                onShot={(s) => {
                  setShot(s);
                  if (s) setProofErr((x) => ({ ...x, shot: false }));
                }}
                errors={proofErr}
                utrRef={utrRef}
                busy={busy}
                msg={msg}
                onSend={sendCourier}
              />
            ) : msg && !msg.bad && utrSent ? (
              <p className={`${ui.msg} ${styles.okMsg}`} role="status">
                {msg.text}
              </p>
            ) : null}

            {showShip ? <ShipCard courier={data.courier} tracking={data.tracking} link={data.link} /> : null}
          </div>

          <aside className={styles.side}>
            <section className={`${ui.card} ${styles.box}`} aria-labelledby="items-h">
              <h2 className={`h3 ${styles.itemsTitle}`} id="items-h">
                {t(S.items)}
              </h2>
              <ul className={styles.items}>
                {(data.items || []).map((x, i) => (
                  <li key={`${i}-${x}`}>{itemText(x, lang)}</li>
                ))}
              </ul>
              <div className={styles.total}>
                <span>{t(CT.summary.plantsTotal)}</span>
                <b lang="en">{money(data.total || 0)}</b>
              </div>
            </section>

            <div className={styles.actions}>
              <button type="button" className={ui.ghost} onClick={() => load(false)} disabled={spin}>
                <RefreshCw className={spin ? styles.spin : ""} size={16} strokeWidth={2.2} aria-hidden="true" />
                {t(S.refresh)}
              </button>
              <a
                className={`${ui.btn} ${ui.wa}`}
                href={waLink(S.askText[lang](id))}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle size={18} strokeWidth={2.2} aria-hidden="true" />
                {t(S.ask)}
              </a>
            </div>
            <p className={styles.keep}>{t(S.keep)}</p>
            <LocaleLink href="/order" className={`${ui.link} ${styles.newOrder}`}>
              <ShoppingBag size={16} strokeWidth={2} aria-hidden="true" />
              {t(S.newOrder)}
            </LocaleLink>
          </aside>
        </div>
      ) : null}
    </div>
  );
}
