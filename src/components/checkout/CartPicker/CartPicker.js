"use client";

import { useState } from "react";
import { Check, ChevronDown, Plus, ShoppingBasket, Trash2 } from "lucide-react";
import Image from "@/components/media/SmartImage";
import QtyStepper from "@/components/plants/QtyStepper/QtyStepper";
import { useLang } from "@/i18n/LangProvider";
import { CHECKOUT, GROUPS, PLANTS, POPULAR } from "../checkoutData";
import { CT } from "../checkoutText";
import { isBulk, money, unitRate } from "../checkoutModel";
import styles from "./CartPicker.module.css";

const SUGGEST_MAX = 8;

const Leaf = ({ size = 30 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" aria-hidden="true">
    <path
      d="M5 19c0-7 4-13 14-14 0 9-5 14-12 14"
      fill="#d9efb0"
      stroke="#4f8a5b"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <path d="M5 19c3-4 6-7 10-9" stroke="#4f8a5b" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

function Pic({ p, size }) {
  return (
    <span className={styles.pic} data-size={size}>
      {p.img ? (
        <Image
          src={p.img}
          alt=""
          width={size === "lg" ? 240 : 64}
          height={size === "lg" ? 240 : 64}
          sizes={size === "lg" ? "160px" : "64px"}
        />
      ) : (
        <Leaf size={size === "lg" ? 52 : 30} />
      )}
    </span>
  );
}

/* Step 1 — Blinkit / Flipkart jaisa:
   1. "आपकी टोकरी" — sirf chune hue paudhe (− 1 + , hatao)
   2. "आपके लिए सुझाव" — 8 card, ek tap mein "+ जोड़ें" (jo tokri mein hai uske saath wale group pehle)
   3. "सभी पौधे देखें" — khulne wali poori list (sab 21), har line pe "+ जोड़ें"
   Jo card se joda, wo card wahin "✓ जुड़ गया" ban ke rehta hai — list uchhalti nahi. */
export default function CartPicker({ qty, bulkCount, onQty, focus = [], showTest = false }) {
  const { lang, t } = useLang();
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(() => new Set()); // sujhav se jode — wahin dikhte rahen
  const bulk = isBulk(bulkCount);

  const list = PLANTS.map((p, i) => ({ p, i })).filter(({ p }) => showTest || !p.test);
  const cart = list.filter(({ i }) => qty[i] > 0);
  const nameOf = (p) => (lang === "en" ? p.en : p.hi);
  const otherOf = (p) => (lang === "en" ? p.hi : p.en);

  const groupsInCart = new Set(cart.map(({ p }) => p.g));

  // Rank: jo group tokri mein hai → sabse zyada bikne wale → photo wale
  const rank = (p) => {
    if (p.test) return -2000; // ?test=1 pe sabse pehle
    if (focus.includes(p.id)) return -1000 + focus.indexOf(p.id); // home card se aaye — sabse pehle
    const pop = POPULAR.indexOf(p.id);
    const base = pop < 0 ? 99 : pop;
    return base + (groupsInCart.size && !groupsInCart.has(p.g) ? 50 : 0) + (p.img ? 0 : 20);
  };
  const suggest = list
    .filter(({ p, i }) => !qty[i] || pinned.has(p.id))
    .sort((a, b) => rank(a.p) - rank(b.p))
    .slice(0, SUGGEST_MAX);

  const add = (i, id, fromCard) => {
    if (fromCard) setPinned((s) => new Set(s).add(id));
    onQty(i, Math.max(1, qty[i] + 1));
  };

  const rateOf = (p) => {
    const u = unitRate(p, bulkCount);
    return (
      <span className={styles.rate}>
        <span className={styles.per}>
          <b lang="en">{money(u)}</b> {(p.unit === "crate" ? CT.plants.perCrate : CT.plants.per)[lang]}
        </span>
        {!bulk && !p.fixed ? (
          <span className={styles.bulkHint}>{CT.plants.bulkAt[lang](CHECKOUT.bulkFrom, money(p.r))}</span>
        ) : null}
      </span>
    );
  };

  const addBtn = (p, i, fromCard) =>
    qty[i] > 0 ? (
      <span className={styles.added}>
        <Check size={16} strokeWidth={2.6} aria-hidden="true" />
        {t(CT.plants.added)}
      </span>
    ) : (
      <button
        type="button"
        className={styles.add}
        onClick={() => add(i, p.id, fromCard)}
        aria-label={CT.plants.addLabel[lang](nameOf(p))}
      >
        <Plus size={18} strokeWidth={2.6} aria-hidden="true" />
        {t(CT.plants.add)}
      </button>
    );

  return (
    <div className={styles.wrap}>
      {/* ---------- 1. Tokri ---------- */}
      <section className={styles.cart} aria-labelledby="cart-h">
        <h3 id="cart-h" className={styles.h}>
          <ShoppingBasket size={20} strokeWidth={2} aria-hidden="true" />
          {t(CT.plants.cart)}
          {cart.length ? <span className={styles.hCount}>{CT.plants.cartKinds[lang](cart.length)}</span> : null}
        </h3>

        {cart.length ? (
          <ul className={styles.rows}>
            {cart.map(({ p, i }) => {
              const u = unitRate(p, bulkCount);
              return (
                <li key={p.id} className={styles.row}>
                  <Pic p={p} />
                  <div className={styles.info}>
                    <p className={styles.name}>
                      {nameOf(p)}
                      {p.test ? <span className={styles.testTag}>{t(CT.plants.testTag)}</span> : null}
                    </p>
                    <p className={styles.other} lang={lang === "en" ? "hi" : "en"}>
                      {otherOf(p)}
                    </p>
                    {rateOf(p)}
                  </div>
                  <button
                    type="button"
                    className={styles.remove}
                    onClick={() => onQty(i, 0)}
                    aria-label={CT.plants.removeLabel[lang](nameOf(p))}
                  >
                    <Trash2 size={18} strokeWidth={2} aria-hidden="true" />
                  </button>
                  <div className={styles.qty}>
                    <QtyStepper
                      value={qty[i]}
                      onChange={(n) => onQty(i, n)}
                      label={`${nameOf(p)} — ${CT.plants.qty[lang]}`}
                    />
                  </div>
                  <p className={styles.line} lang="en">
                    {qty[i]} × {money(u)} = <b>{money(qty[i] * u)}</b>
                  </p>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className={styles.empty}>
            <Leaf size={40} />
            <div>
              <p className={styles.emptyT}>{t(CT.plants.cartEmpty)}</p>
              <p className={styles.emptyS}>{t(CT.plants.cartEmptySub)}</p>
            </div>
          </div>
        )}
      </section>

      {/* ---------- 2. Sujhav ---------- */}
      {suggest.length ? (
        <section aria-labelledby="sug-h">
          <h3 id="sug-h" className={styles.h}>
            {focus.some((id) => list.some(({ p, i }) => p.id === id && !qty[i]))
              ? t(CT.plants.suggestFocus)
              : cart.length
                ? t(CT.plants.suggestMore)
                : t(CT.plants.suggestTop)}
          </h3>
          <ul className={styles.cards}>
            {suggest.map(({ p, i }) => (
              <li key={p.id} className={styles.card} data-on={qty[i] > 0 || undefined}>
                <Pic p={p} size="lg" />
                <div className={styles.cInfo}>
                  <p className={styles.cName}>
                    {nameOf(p)}
                    {p.test ? <span className={styles.testTag}>{t(CT.plants.testTag)}</span> : null}
                  </p>
                  <p className={styles.cRate}>
                    <b lang="en">{money(unitRate(p, bulkCount))}</b> <span>{(p.unit === "crate" ? CT.plants.perCrate : CT.plants.per)[lang]}</span>
                  </p>
                </div>
                {addBtn(p, i, true)}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* ---------- 3. Sabhi paudhe ---------- */}
      <button
        type="button"
        className={styles.toggle}
        aria-expanded={open}
        aria-controls="all-plants"
        onClick={() => setOpen((o) => !o)}
      >
        {open ? t(CT.plants.allClose) : CT.plants.allOpen[lang](list.filter(({ p }) => !p.test).length)}
        <ChevronDown
          size={18}
          strokeWidth={2.4}
          aria-hidden="true"
          className={styles.chev}
          data-open={open || undefined}
        />
      </button>

      {open ? (
        <div id="all-plants" className={styles.all}>
          {GROUPS.map((g) => (
            <div key={g.id} className={styles.group}>
              <h4 className={styles.gname}>{g.name[lang]}</h4>
              <ul className={styles.mini}>
                {list
                  .filter(({ p }) => p.g === g.id)
                  .map(({ p, i }) => (
                    <li key={p.id} className={styles.miniRow} data-on={qty[i] > 0 || undefined}>
                      <Pic p={p} />
                      <div className={styles.info}>
                        <p className={styles.name}>
                          {nameOf(p)}
                          {p.test ? <span className={styles.testTag}>{t(CT.plants.testTag)}</span> : null}
                        </p>
                        {rateOf(p)}
                      </div>
                      {addBtn(p, i, false)}
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
