"use client";

import Image from "next/image";
import { useDeferredValue, useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { localize } from "@/i18n/config";
import LocaleLink from "@/i18n/LocaleLink";
import { searchProducts, money } from "@/lib/catalog/catalog";
import { rememberSearch } from "../shared/recentSearches";
import { ST } from "../shopText";
import s from "./SearchBox.module.css";

// Header ka search — likhte hi neeche 6 paudhe (photo + rate), Enter = poora /search page
export default function SearchBox({ initial = "", autoFocus = false, className = "" }) {
  const { lang, t } = useLang();
  const router = useRouter();
  const [q, setQ] = useState(initial);
  const [open, setOpen] = useState(false);
  const deferred = useDeferredValue(q);
  const hits = deferred.trim() ? searchProducts(deferred, { limit: 6 }) : [];
  const boxRef = useRef(null);
  const listId = useId();

  useEffect(() => {
    const close = (e) => {
      if (!boxRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, []);

  const go = (e) => {
    e.preventDefault();
    const v = q.trim();
    if (!v) return;
    rememberSearch(v);
    setOpen(false);
    router.push(localize(lang, `/search?q=${encodeURIComponent(v)}`));
  };

  return (
    <form role="search" className={`${s.box} ${className}`} onSubmit={go} ref={boxRef}>
      <label htmlFor={`${listId}-q`} className="sr-only">
        {t(ST.search)}
      </label>
      <Search size={20} strokeWidth={2.2} aria-hidden="true" className={s.icon} />
      <input
        id={`${listId}-q`}
        className={s.input}
        type="search"
        role="combobox"
        enterKeyHint="search"
        autoComplete="off"
        placeholder={t(ST.searchPh)}
        value={q}
        autoFocus={autoFocus}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
        aria-autocomplete="list"
        aria-controls={listId}
        aria-expanded={open && hits.length > 0}
      />
      {q ? (
        <button type="button" className={s.clear} aria-label={t(ST.clear)} onClick={() => setQ("")}>
          <X size={16} strokeWidth={2.6} aria-hidden="true" />
        </button>
      ) : null}
      <button type="submit" className={s.go}>
        <span className={s.lbl}>{t(ST.search)}</span>
      </button>

      {open && hits.length ? (
        <ul id={listId} className={s.drop} role="listbox">
          {hits.map((p) => (
            <li key={p.id} role="option" aria-selected="false">
              <LocaleLink href={p.href} className={s.hit} onClick={() => {
                  rememberSearch(q.trim());
                  setOpen(false);
                }}>
                <Image src={p.shot} alt="" width={44} height={44} className={s.thumb} />
                <span className={s.name}>
                  {t(p.name)}
                  <span className={s.sub}>{lang === "en" ? p.name.hi : p.name.en}</span>
                </span>
                <span className={s.price}>{p.sellable ? `${money(p.retail)}${p.priceFrom ? ` ${t(ST.priceFrom)}` : ""}` : t(p.special ? ST.special : p.off ? ST.offline : ST.askRate)}</span>
              </LocaleLink>
            </li>
          ))}
        </ul>
      ) : null}
    </form>
  );
}
