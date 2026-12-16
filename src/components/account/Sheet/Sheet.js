"use client";

import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { AC, tx } from "../accountText";
import s from "./Sheet.module.css";

// Phone pe neeche se upar aane wali sheet · 768+ pe beech mein dialog.
// Khulte hi: page ka scroll band, pehle khaane pe focus, Tab andar hi ghoome · Esc / bahar tap = band.
// as="form" + onSubmit → poori sheet ek form (Enter se sev). footer = neeche chipka button wala hissa.
export default function Sheet({ title, onClose, busy = false, as = "div", onSubmit, footer, children, size = "md" }) {
  const { lang } = useLang();
  const boxRef = useRef(null);
  const titleId = useId();
  const closeRef = useRef(onClose);
  const busyRef = useRef(busy);
  useEffect(() => {
    closeRef.current = onClose;
    busyRef.current = busy;
  });

  useEffect(() => {
    const back = document.activeElement;
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    const t = setTimeout(() => {
      const box = boxRef.current;
      const first = box?.querySelector("[data-autofocus]") ?? box?.querySelector("input:not([readonly]), textarea, select, button[type=submit]");
      first?.focus({ preventScroll: true });
    }, 60);
    const onKey = (e) => {
      if (e.key === "Escape" && !busyRef.current) closeRef.current();
      if (e.key !== "Tab" || !boxRef.current) return;
      const f = [...boxRef.current.querySelectorAll("button, input, select, textarea, a[href]")].filter((el) => !el.disabled && el.tabIndex !== -1);
      if (!f.length) return;
      const [first, last] = [f[0], f[f.length - 1]];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      root.style.overflow = prev;
      back?.focus?.({ preventScroll: true });
    };
  }, []);

  const Box = as;
  return createPortal(
    <div className={s.scrim} onMouseDown={(e) => e.target === e.currentTarget && !busy && onClose()}>
      <Box
        ref={boxRef}
        className={s.sheet}
        data-size={size}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onSubmit={onSubmit}
        noValidate={as === "form" ? true : undefined}
      >
        <header className={s.head}>
          <span className={s.grab} aria-hidden="true" />
          <h2 id={titleId} className={s.title}>
            {title}
          </h2>
          <button type="button" className={s.close} onClick={onClose} disabled={busy} aria-label={tx(AC.confirm.close, lang)}>
            <X size={20} strokeWidth={2.4} aria-hidden="true" />
          </button>
        </header>
        <div className={s.body} data-lenis-prevent>
          {children}
        </div>
        {footer ? <footer className={s.foot}>{footer}</footer> : null}
      </Box>
    </div>,
    document.body,
  );
}
