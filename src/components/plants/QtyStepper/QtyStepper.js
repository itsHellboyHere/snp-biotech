"use client";

import { useEffect, useRef, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { MAX_QTY } from "../plantsModel";
import { PT } from "../plantsText";
import styles from "./QtyStepper.module.css";

const HOLD_DELAY = 420; // itni der dabaye rakho → apne aap chalne lage (ms)
const HOLD_EVERY = 90; // phir har itne ms mein ek step
const clamp = (n) => Math.min(MAX_QTY, Math.max(0, n));

/* − 1 + : ek-ek karke (paudhe ka "step" data mein badla ja sakta hai)
   - Button dabaye rakho → tez chalta hai; ~1.5 second baad 10-10 ki chhalaang
   - Beech ke number pe tap karke seedha likh bhi sakte hain (jaise 250)
   - 0 = list se hat gaya (parent decide karta hai kya dikhana hai) */
export default function QtyStepper({ value, step = 1, onChange, size = "md", label }) {
  const { t } = useLang();
  const [draft, setDraft] = useState(null); // likhte waqt ka text; null = value dikhao

  // Hold ke dauran timer purani value na pakde — hamesha taaza value + onChange
  const live = useRef({ value, onChange });
  useEffect(() => {
    live.current = { value, onChange };
  });
  const hold = useRef({ wait: 0, tick: 0, count: 0 });
  // 0 karne wala "−" pointerdown pe nahi, click pe chalta hai (neeche dekho) — kaunse button pe dabaya
  const zeroOn = useRef(null);

  // floor: hold karte waqt 0 tak nahi jaate (kam se kam ek step) — hatana ho to alag se tap
  const bump = (dir, n = step, floor = 0) => {
    const { value: v, onChange: change } = live.current;
    const next = dir > 0 ? clamp(v < step ? step : v + n) : Math.max(floor, v - n > 0 ? v - n : 0);
    if (next !== v) {
      live.current.value = next; // agla tick isi se aage badhe
      change(next);
    }
  };

  const stop = () => {
    clearTimeout(hold.current.wait);
    clearInterval(hold.current.tick);
  };
  // Unmount pe timer band (jaise dabaye-dabaye 0 hua aur stepper "जोड़ें" ban gaya)
  useEffect(() => {
    const h = hold.current;
    return () => {
      clearTimeout(h.wait);
      clearInterval(h.tick);
    };
  }, []);

  // Kaunsa button (−1 / +1) — data-dir se; handlers render mein call nahi hote
  const dirOf = (e) => Number(e.currentTarget.dataset.dir);

  const onDown = (e) => {
    if (e.button !== 0) return;
    e.preventDefault(); // phone pe text select / zoom na ho
    const dir = dirOf(e);
    stop();
    zeroOn.current = null;
    // BUG FIX: 1 → 0 pointerdown pe kiya to stepper hat ke usi jagah "जोड़ें" button aa jaata tha,
    // aur ungli uthne pe wahi tap ("click") naye button pe lag ke paudha phir jod deta tha —
    // lagta tha "−" kaam hi nahi kar raha. Ab 0 wala kaam click pe hota hai (tap poora hone ke baad).
    if (dir < 0 && live.current.value - step <= 0) {
      zeroOn.current = e.currentTarget;
      return;
    }
    bump(dir);
    hold.current.count = 0;
    hold.current.wait = setTimeout(() => {
      hold.current.tick = setInterval(() => {
        hold.current.count += 1;
        // pehle ~16 baar ek-ek, phir 10-10 (bade order jaldi)
        bump(dir, hold.current.count > 16 ? Math.max(step, 10) : step, dir < 0 ? step : 0);
        if (dir < 0 && live.current.value <= step) stop(); // hold se 0 nahi — wahi ghost-click wali dikkat
      }, HOLD_EVERY);
    }, HOLD_DELAY);
  };

  // Keyboard (Enter/Space) wala click — mouse/touch pointer se pehle hi sambhal liya
  // + "−" ka 0 wala tap (pointerdown pe roka tha) — ab yahan, jab click isi button pe poora ho chuka
  const onKeyClick = (e) => {
    if (zeroOn.current && zeroOn.current === e.currentTarget) {
      zeroOn.current = null;
      bump(-1);
      return;
    }
    if (e.detail === 0) bump(dirOf(e));
  };
  const onCancel = () => {
    stop();
    zeroOn.current = null; // ungli khisak ke scroll ban gayi — kuch mat hatao
  };

  const commit = (raw) => {
    setDraft(null);
    const n = clamp(Math.floor(Number(String(raw).replace(/\D/g, "")) || 0));
    if (n !== value) onChange(n);
  };

  return (
    <div className={styles.stepper} data-size={size} role="group" aria-label={label ?? t(PT.qty)}>
      <button type="button" className={styles.btn} aria-label={t(PT.less)}
        data-dir="-1"
        onPointerDown={onDown}
        onPointerUp={stop}
        onPointerLeave={stop}
        onPointerCancel={onCancel}
        onContextMenu={(e) => e.preventDefault()}
        onClick={onKeyClick}
      >
        <Minus size={16} strokeWidth={2.4} aria-hidden="true" />
      </button>
      <input
        className={styles.input}
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        aria-label={t(PT.qty)}
        value={draft ?? String(value)}
        onFocus={(e) => e.target.select()}
        onChange={(e) => setDraft(e.target.value.replace(/\D/g, "").slice(0, 4))}
        onBlur={(e) => commit(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
          if (e.key === "Escape") setDraft(null);
        }}
        lang="en"
      />
      <button type="button" className={styles.btn} aria-label={t(PT.more)}
        data-dir="1"
        onPointerDown={onDown}
        onPointerUp={stop}
        onPointerLeave={stop}
        onPointerCancel={onCancel}
        onContextMenu={(e) => e.preventDefault()}
        onClick={onKeyClick}
      >
        <Plus size={16} strokeWidth={2.4} aria-hidden="true" />
      </button>
    </div>
  );
}
