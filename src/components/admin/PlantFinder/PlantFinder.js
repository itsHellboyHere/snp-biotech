"use client";

import { useMemo, useState } from "react";
import { Search, Plus } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { PLANTS } from "@/components/checkout/checkoutData";
import { unitRate } from "@/components/checkout/checkoutModel";
import { AD } from "../adminText";
import { money } from "../adminFormat";
import ui from "../adminUi/adminUi.module.css";
import s from "./PlantFinder.module.css";

// Paudha khojo (Hindi / English / kism) → "जोड़ें". Jo pehle se list mein hai wo nahi dikhta.
const SKUS = PLANTS.filter((p) => !p.test);
const norm = (x) => String(x ?? "").toLowerCase();

export default function PlantFinder({ picked, bulkCount, onAdd }) {
  const { lang, t } = useLang();
  const [q, setQ] = useState("");

  const hits = useMemo(() => {
    const words = norm(q).split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    return SKUS.filter((p) => !picked.has(p.id))
      .filter((p) => {
        const hay = norm(`${p.hi} ${p.en} ${p.id}`);
        return words.every((w) => hay.includes(w));
      })
      .slice(0, 8);
  }, [q, picked]);

  return (
    <div className={s.wrap}>
      <label className={s.search}>
        <Search size={18} aria-hidden="true" className={s.icon} />
        <span className="sr-only">{t(AD.n.find)}</span>
        <input
          type="search"
          className={`${ui.input} ${s.input}`}
          placeholder={t(AD.n.find)}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && hits[0]) {
              e.preventDefault();
              onAdd(hits[0].id);
              setQ("");
            }
          }}
          enterKeyHint="done"
        />
      </label>
      {q.trim() ? (
        <ul className={s.list} role="listbox" aria-label={t(AD.n.find)}>
          {hits.length ? (
            hits.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  className={s.hit}
                  onClick={() => {
                    onAdd(p.id);
                    setQ("");
                  }}
                >
                  <span className={s.name}>
                    {lang === "en" ? p.en : p.hi}
                    <span className={s.sub}>{lang === "en" ? p.hi : p.en}</span>
                  </span>
                  <span className={`${s.rate} ${ui.num}`}>{money(unitRate(p, bulkCount))}</span>
                  <span className={s.add} aria-hidden="true">
                    <Plus size={16} />
                  </span>
                </button>
              </li>
            ))
          ) : (
            <li className={s.none}>{t(AD.n.noFind)}</li>
          )}
        </ul>
      ) : null}
    </div>
  );
}
