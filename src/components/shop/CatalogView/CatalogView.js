"use client";

import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, Tag } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { localize } from "@/i18n/config";
import LocaleLink from "@/i18n/LocaleLink";
import { CATEGORY_LIST, PRODUCTS, BESTSELLERS, productsIn } from "@/lib/catalog/catalog";
import { resolveCategory } from "@/components/plants/plantsModel";
import ProductGrid from "../ProductGrid/ProductGrid";
import { ST } from "../shopText";
import s from "./CatalogView.module.css";

const POP_RANK = new Map(BESTSELLERS.map((p, i) => [p.id, i]));
const SORTS = {
  popular: (a, b) => (POP_RANK.get(a.id) ?? 99) - (POP_RANK.get(b.id) ?? 99) || a.order - b.order,
  low: (a, b) => (a.retail ?? 1e9) - (b.retail ?? 1e9),
  high: (a, b) => (b.retail ?? -1) - (a.retail ?? -1),
  name: (lang) => (a, b) => (a.name[lang] ?? a.name.hi).localeCompare(b.name[lang] ?? b.name.hi, lang),
};

// /plants?cat=fruit&sort=low — chips + sort URL mein (share / back button sahi chale)
export default function CatalogView() {
  const { lang, t } = useLang();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  // Purana link /plants?plant=mango → naya product page
  const legacy = params.get("plant");
  useEffect(() => {
    if (legacy && PRODUCTS.some((p) => p.id === legacy)) router.replace(localize(lang, `/plants/${legacy}`));
  }, [legacy, lang, router]);

  const cat = resolveCategory(params.get("cat"));
  const sortKey = SORTS[params.get("sort")] ? params.get("sort") : "popular";
  const cmp = sortKey === "name" ? SORTS.name(lang) : SORTS[sortKey];
  const list = [...productsIn(cat)].sort(cmp);
  const current = CATEGORY_LIST.find((c) => c.id === cat);

  const setParam = (key, val) => {
    const next = new URLSearchParams(params.toString());
    if (!val || val === "all" || (key === "sort" && val === "popular")) next.delete(key);
    else next.set(key, val);
    next.delete("plant");
    const qs = next.toString();
    router.replace(`${pathname}${qs ? `?${qs}` : ""}`, { scroll: false });
  };

  const chips = [{ id: "all", label: ST.all, count: PRODUCTS.length }, ...CATEGORY_LIST];

  return (
    <div className={s.view}>
      <nav className={s.crumbs} aria-label="Breadcrumb">
        <LocaleLink href="/">{t(ST.home)}</LocaleLink>
        <span aria-hidden="true">›</span>
        <span aria-current="page">{current ? t(current.label) : t(ST.allPlants)}</span>
      </nav>

      <header className={s.head}>
        <h1 className={s.title}>{current ? t(current.label) : t(ST.allPlants)}</h1>
        <span className={s.count}>{t(ST.countPlants)(list.length)}</span>
      </header>

      <div className={s.bar}>
        <div className={s.chips} role="group" aria-label={t(ST.menuCats)}>
          {chips.map((c) => (
            <button
              key={c.id}
              type="button"
              className={s.chip}
              aria-pressed={cat === c.id}
              onClick={() => setParam("cat", c.id)}
            >
              <span className={s.lbl}>{t(c.label)}</span>
              <span className={s.n}>{c.count}</span>
            </button>
          ))}
        </div>
        <label className={s.sort}>
          <span className={s.sortLbl}>{t(ST.sort)}:</span>
          <select value={sortKey} onChange={(e) => setParam("sort", e.target.value)} className={s.select}>
            {Object.keys(ST.sorts).map((k) => (
              <option key={k} value={k}>
                {t(ST.sorts[k])}
              </option>
            ))}
          </select>
          <ChevronDown size={16} strokeWidth={2.4} aria-hidden="true" className={s.caret} />
        </label>
      </div>

      <p className={s.band}>
        <Tag size={18} strokeWidth={2.2} aria-hidden="true" />
        <span>{t(ST.mixBand)}</span>
      </p>

      {list.length ? <ProductGrid products={list} /> : <p className={s.empty}>{t(ST.empty)}</p>}
    </div>
  );
}
