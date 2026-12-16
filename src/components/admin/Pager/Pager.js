"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { AD } from "../adminText";
import { count } from "../adminFormat";
import s from "./Pager.module.css";

// Neeche ka page-switcher: "112 में से 26–50" · ‹ 1 2 3 … 9 › · ek page pe 25/50/100
const SIZES = [25, 50, 100];

// 1 … 4 5 6 … 12 — paas wale + pehla/aakhri
function pagesToShow(page, pages) {
  const set = new Set([1, pages, page - 1, page, page + 1]);
  const list = [...set].filter((p) => p >= 1 && p <= pages).sort((a, b) => a - b);
  const out = [];
  list.forEach((p, i) => {
    if (i && p - list[i - 1] > 1) out.push(`gap-${p}`);
    out.push(p);
  });
  return out;
}

export default function Pager({ page, size, total, onPage, onSize }) {
  const { lang, t } = useLang();
  const pages = Math.max(1, Math.ceil(total / size));
  const a = total ? (page - 1) * size + 1 : 0;
  const b = Math.min(total, page * size);

  return (
    <nav className={s.pager} aria-label={t(AD.page.of)(a, b, total)}>
      <p className={s.of}>{AD.page.of[lang](count(a), count(b), count(total))}</p>

      {pages > 1 ? (
        <div className={s.nums}>
          <button type="button" className={s.arrow} onClick={() => onPage(page - 1)} disabled={page <= 1} aria-label={t(AD.page.prev)}>
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          {pagesToShow(page, pages).map((p) =>
            typeof p === "string" ? (
              <span key={p} className={s.gap} aria-hidden="true">
                …
              </span>
            ) : (
              <button
                key={p}
                type="button"
                className={`${s.num} ${p === page ? s.on : ""}`}
                onClick={() => onPage(p)}
                aria-current={p === page ? "page" : undefined}
                aria-label={AD.page.go[lang](p)}
              >
                {p}
              </button>
            ),
          )}
          <button type="button" className={s.arrow} onClick={() => onPage(page + 1)} disabled={page >= pages} aria-label={t(AD.page.next)}>
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>
      ) : null}

      <label className={s.size}>
        <span>{t(AD.page.size)}</span>
        <select value={size} onChange={(e) => onSize(Number(e.target.value))}>
          {SIZES.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </label>
    </nav>
  );
}
