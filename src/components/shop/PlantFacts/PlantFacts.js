"use client";

import { Hourglass, Ruler, Scale, Sprout, TriangleAlert } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { monthsText } from "@/lib/catalog/catalog";
import { ST } from "../shopText";
import s from "./PlantFacts.module.css";

/* =========================================================
   Product page — "पौधे के बारे में"
   Partner ki plant sheet (plants/plantSheets.js) se:
     upar 3 bade ank — fal wale: पहला फल · उपज · दूरी  |  lakdi wale: तैयार होने में · लकड़ी · दूरी
     neeche baaki baatein (किस्में, पौधा, लगाने का समय, मिट्टी, किसके लिए…)
     "ध्यान दें" — savdhani alag peele dibbe mein (vana vibhag ke niyam, paala, thinning…)
   Jis paudhe ki sheet nahi (pear, gulmohar, rudraksh) → purane facts (mahine, doori, size).
   ========================================================= */

export default function PlantFacts({ plant: p }) {
  const { lang, t } = useLang();
  const sh = p.sheet;
  const L = ST.sheet;
  const perAcre = p.perAcre ? t(ST.approx)(p.perAcre) : null;

  // ---------- Sheet nahi → purana chhota roop ----------
  if (!sh) {
    const facts = [
      p.months.length ? [ST.facts.plant, monthsText(p.months, lang)] : null,
      p.harvest.length ? [ST.facts.harvest, monthsText(p.harvest, lang)] : null,
      p.spacing ? [ST.facts.spacing, `${p.spacing[0]} × ${p.spacing[1]} ${lang === "en" ? "m" : "मीटर"}`] : null,
      perAcre ? [ST.facts.perAcre, perAcre] : null,
      p.grafted ? [ST.facts.type, t(ST.graftedYes)] : null,
      p.size ? [ST.size, t(p.size)] : null,
    ].filter(Boolean);
    if (!facts.length) return null;
    return (
      <section className={s.card} aria-labelledby="facts-h">
        <h2 id="facts-h" className={s.h2}>
          {t(ST.about)}
        </h2>
        <dl className={s.rows}>
          {facts.map(([k, v]) => (
            <div key={t(k)} className={s.row}>
              <dt>{t(k)}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </section>
    );
  }

  const timber = sh.kind === "timber";
  // Upar ke 3 ank — jo na ho wo chhod do (kinnow/nimbu mein "पहला फल" nahi → "फल कब")
  const stats = [
    timber
      ? sh.mature && { icon: Hourglass, label: L.mature, value: sh.mature }
      : (sh.firstFruit && { icon: Sprout, label: L.firstFruit, value: sh.firstFruit }) ||
        (sh.fruiting && { icon: Sprout, label: L.fruiting, value: sh.fruiting }),
    sh.yield && { icon: Scale, label: timber ? L.timberYield : L.yield, value: sh.yield },
    sh.spacing && { icon: Ruler, label: L.spacing, value: sh.spacing },
  ].filter(Boolean);
  const inStats = new Set(stats.map((x) => x.value));

  const rows = [
    [L.varieties, sh.varieties],
    [L.uses, sh.uses],
    [L.fruiting, sh.fruiting],
    [L.plant, sh.plant],
    [L.planting, sh.planting],
    [L.soil, sh.soil],
    [L.goodFor, sh.goodFor],
  ]
    .filter(([, v]) => v && !inStats.has(v))
    .map(([k, v]) => [k, t(v)]);
  if (perAcre) rows.push([L.perAcre, perAcre]);
  if (p.size) rows.push([ST.size, t(p.size)]);

  return (
    <section className={s.card} aria-labelledby="facts-h">
      <header className={s.head}>
        <h2 id="facts-h" className={s.h2}>
          {t(ST.about)}
        </h2>
        {sh.aka ? (
          <p className={s.aka}>
            {t(L.aka)}: <span>{t(sh.aka)}</span>
          </p>
        ) : null}
      </header>

      {stats.length ? (
        <ul className={s.stats}>
          {stats.map(({ icon: Icon, label, value }) => (
            <li key={label.en} className={s.stat}>
              <span className={s.statIcon} aria-hidden="true">
                <Icon size={18} strokeWidth={2.2} />
              </span>
              <span className={s.statLabel}>{t(label)}</span>
              <span className={s.statValue}>{t(value)}</span>
            </li>
          ))}
        </ul>
      ) : null}

      <dl className={s.rows}>
        {rows.map(([k, v]) => (
          <div key={t(k)} className={s.row}>
            <dt>{t(k)}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>

      {sh.note ? (
        <aside className={s.note}>
          <TriangleAlert size={18} strokeWidth={2.2} aria-hidden="true" />
          <p>
            <b>{t(L.note)}:</b> {t(sh.note)}
          </p>
        </aside>
      ) : null}
    </section>
  );
}
