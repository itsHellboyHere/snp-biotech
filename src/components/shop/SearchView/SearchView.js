"use client";

import { useEffect, useReducer, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import { Clock, MessageCircle } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { searchProducts, matchedVariety } from "@/lib/catalog/catalog";
import { whatsappLink } from "@/lib/site";
import ProductGrid from "../ProductGrid/ProductGrid";
import SearchBox from "../SearchBox/SearchBox";
import { recentSnapshot, rememberSearch, clearRecent } from "../shared/recentSearches";
import { ST } from "../shopText";
import s from "./SearchView.module.css";

const POPULAR = {
  hi: ["दशहरी आम", "ताइवान अमरूद", "कागज़ी नींबू", "किन्नू", "लीची", "सागवान", "नीम", "पपीता"],
  en: ["Dasheri mango", "Guava", "Kagzi lemon", "Kinnow", "Litchi", "Teak", "Neem", "Papaya"],
};
const noSub = () => () => {};

// /search?q=aam — Hindi / English / Hinglish, sab chalta hai
export default function SearchView() {
  const { lang, t } = useLang();
  const q = (useSearchParams().get("q") ?? "").trim();
  const [, rerender] = useReducer((n) => n + 1, 0);
  const recent = useSyncExternalStore(noSub, recentSnapshot, () => EMPTY);
  const hits = q ? searchProducts(q) : [];
  const v = hits[0] ? matchedVariety(hits[0], q) : null; // "dasheri" → aam ki dasheri

  useEffect(() => {
    if (q) rememberSearch(q);
  }, [q]);

  return (
    <div className={s.view}>
      <div className={s.searchRow}>
        <SearchBox key={q} initial={q} autoFocus={!q} />
      </div>

      {q ? (
        <>
          <h1 className={s.title}>
            {t(ST.results)(q, hits.length)}
            {v ? <span className={s.var}> · {t(v.name)}</span> : null}
          </h1>
          {hits.length ? (
            <ProductGrid products={hits} />
          ) : (
            <div className={s.none}>
              <p>{t(ST.noResults)(q)}</p>
              <a className={s.wa} href={whatsappLink(t(ST.askMsg)(q))} target="_blank" rel="noopener noreferrer">
                <MessageCircle size={18} strokeWidth={2.2} aria-hidden="true" />
                <span className={s.lbl}>WhatsApp</span>
              </a>
            </div>
          )}
        </>
      ) : null}

      {!q && recent.length ? (
        <section className={s.block}>
          <div className={s.blockHead}>
            <h2 className={s.h2}>{t(ST.recent)}</h2>
            <button
              type="button"
              className={s.clear}
              onClick={() => {
                clearRecent();
                rerender();
              }}
            >
              {t(ST.clear)}
            </button>
          </div>
          <div className={s.chips}>
            {recent.map((r) => (
              <a key={r} className={s.chip} href={`?q=${encodeURIComponent(r)}`}>
                <Clock size={14} strokeWidth={2.2} aria-hidden="true" />
                <span className={s.lbl}>{r}</span>
              </a>
            ))}
          </div>
        </section>
      ) : null}

      <section className={s.block}>
        <h2 className={s.h2}>{t(ST.popular)}</h2>
        <div className={s.chips}>
          {POPULAR[lang].map((r) => (
            <a key={r} className={`${s.chip} ${s.pop}`} href={`?q=${encodeURIComponent(r)}`}>
              <span className={s.lbl}>{r}</span>
            </a>
          ))}
        </div>
        <p className={s.hint}>{t(ST.englishToo)}</p>
      </section>
    </div>
  );
}

const EMPTY = [];
