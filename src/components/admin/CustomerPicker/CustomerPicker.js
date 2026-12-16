"use client";

import { useEffect, useRef, useState } from "react";
import { Search, UserRound, Link2, X } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import Spinner from "@/components/feedback/Spinner/Spinner";
import { searchAdminCustomers } from "../adminApi";
import { AD } from "../adminText";
import { when } from "../adminFormat";
import ui from "../adminUi/adminUi.module.css";
import s from "./CustomerPicker.module.css";

// =========================================================
// "पुराना ग्राहक खोजें" — naam / phone / email likho → suggestion → chuno
//   onPick(customer, address)  — form bharne ke liye (address = pehla ya chuna hua)
//   picked = chuna grahak (upar patti: khaate se juda / sirf pata bhara) · onClear = hatao
// =========================================================

const DEBOUNCE = 300;

export default function CustomerPicker({ picked, onPick, onClear }) {
  const { lang, t } = useLang();
  const [q, setQ] = useState("");
  const [res, setRes] = useState(null); // null = abhi khoja nahi
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const seq = useRef(0);
  const boxRef = useRef(null);

  // Likhna ruke → khojo (purana jawab naye ke upar na aaye — seq)
  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- chhota shabd → list band
      setRes(null);
      return;
    }
    const my = ++seq.current;
    setBusy(true);
    const tm = setTimeout(async () => {
      const r = await searchAdminCustomers(term);
      if (my !== seq.current) return;
      setBusy(false);
      setRes(r.ok ? r.customers : []);
      setActive(0);
    }, DEBOUNCE);
    return () => clearTimeout(tm);
  }, [q]);

  // Bahar click → list band
  useEffect(() => {
    const onDown = (e) => {
      if (!boxRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, []);

  const choose = (c) => {
    onPick(c, c.addresses[0] ?? null);
    setQ("");
    setRes(null);
    setOpen(false);
  };

  const onKey = (e) => {
    if (!res?.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(res.length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(0, i - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      choose(res[active]);
    } else if (e.key === "Escape") setOpen(false);
  };

  return (
    <div className={s.wrap} ref={boxRef}>
      {picked ? (
        <div className={`${s.picked} ${picked.uid ? s.pickedLink : ""}`}>
          <span className={s.pickedIcon} aria-hidden="true">
            {picked.uid ? <Link2 size={18} /> : <UserRound size={18} />}
          </span>
          <span className={s.pickedText}>
            <b>{picked.uid ? AD.n.linked[lang](picked.name || picked.email) : picked.name}</b>
            <span>
              {picked.uid ? `${picked.email} · ${t(AD.n.linkedSub)}` : t(AD.n.filledSub)}
            </span>
          </span>
          <button type="button" className={`${ui.btn} ${ui.ghost} ${ui.small}`} onClick={onClear}>
            <X size={15} aria-hidden="true" />
            <span className={ui.btnLabel}>{t(AD.n.unlink)}</span>
          </button>
        </div>
      ) : (
        <>
          <label className={s.search}>
            <span className={ui.label}>{t(AD.n.pick)}</span>
            <span className={s.inputWrap}>
              <Search size={18} aria-hidden="true" className={s.icon} />
              <input
                type="search"
                className={`${ui.input} ${s.input}`}
                placeholder={t(AD.n.pickPh)}
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setOpen(true);
                }}
                onFocus={() => setOpen(true)}
                onKeyDown={onKey}
                role="combobox"
                aria-expanded={open && !!res}
                aria-controls="cust-list"
                aria-autocomplete="list"
                autoComplete="off"
              />
              {busy ? <Spinner size={16} className={s.spin} /> : null}
            </span>
          </label>
          {open && q.trim().length >= 2 ? (
            <ul id="cust-list" className={s.list} role="listbox" data-lenis-prevent>
              {res === null ? (
                <li className={s.note}>{t(AD.n.searching)}</li>
              ) : res.length === 0 ? (
                <li className={s.note}>{t(AD.n.noCust)}</li>
              ) : (
                res.map((c, i) => (
                  <li key={c.id} role="option" aria-selected={i === active}>
                    <button
                      type="button"
                      className={`${s.hit} ${i === active ? s.hitOn : ""}`}
                      onMouseEnter={() => setActive(i)}
                      onClick={() => choose(c)}
                    >
                      {c.photo ? (
                        // eslint-disable-next-line @next/next/no-img-element -- Google ki chhoti photo
                        <img src={c.photo} alt="" width={36} height={36} className={s.avatar} referrerPolicy="no-referrer" />
                      ) : (
                        <span className={s.avatar} aria-hidden="true">
                          {(c.name || c.phone || "?").slice(0, 1).toUpperCase()}
                        </span>
                      )}
                      <span className={s.hitText}>
                        <span className={s.hitName}>{c.name || c.email || c.phone}</span>
                        <span className={s.hitMeta}>
                          {[c.phone, c.email, c.addresses[0]?.address?.city].filter(Boolean).join(" · ")}
                        </span>
                      </span>
                      <span className={s.hitTags}>
                        <span className={`${ui.tag} ${c.uid ? ui.tagGood : ""}`}>
                          <span className={ui.tagText}>{c.uid ? t(AD.n.account) : t(AD.n.guestTag)}</span>
                        </span>
                        {c.orders ? (
                          <span className={s.hitOrders}>
                            {AD.n.ordersN[lang](c.orders)}
                            {c.last ? ` · ${when(c.last, lang)}` : ""}
                          </span>
                        ) : null}
                      </span>
                    </button>
                  </li>
                ))
              )}
            </ul>
          ) : null}
          <p className={s.hint}>{t(AD.n.pickHint)}</p>
        </>
      )}

      {/* Kai pate → kaunsa? */}
      {picked && picked.addresses.length > 1 ? (
        <div className={s.addrs}>
          <p className={ui.label}>{t(AD.n.addrPick)}</p>
          <div className={s.addrList}>
            {picked.addresses.map((a, i) => (
              <button
                key={`${a.address.pin}-${i}`}
                type="button"
                className={`${s.addr} ${picked.addrIdx === i ? s.addrOn : ""}`}
                onClick={() => onPick(picked, a, i)}
                aria-pressed={picked.addrIdx === i}
              >
                <b>{a.address.city}</b>
                <span>
                  {a.address.line} · {a.address.pin}
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
