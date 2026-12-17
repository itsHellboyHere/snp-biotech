"use client";

import Image from "@/components/media/SmartImage";
import QtyStepper from "@/components/plants/QtyStepper/QtyStepper";
import { useLang } from "@/i18n/LangProvider";
import { CHECKOUT, GROUPS, PLANTS } from "../checkoutData";
import { CT } from "../checkoutText";
import { isBulk, money, unitRate } from "../checkoutModel";
import styles from "./PlantPicker.module.css";

const Leaf = () => (
  <svg viewBox="0 0 24 24" width="30" height="30" fill="none" aria-hidden="true">
    <path d="M5 19c0-7 4-13 14-14 0 9-5 14-12 14" fill="#d9efb0" stroke="#4f8a5b" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M5 19c3-4 6-7 10-9" stroke="#4f8a5b" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

/* Saare 21 paudhe, do group (फलदार / लकड़ी) — rate kul ginti se badalta hai (25+ = bulk) */
export default function PlantPicker({ qty, count, onQty }) {
  const { lang } = useLang();
  const bulk = isBulk(count);

  return (
    <div className={styles.groups}>
      {GROUPS.map((g) => (
        <div key={g.id} className={styles.group}>
          <h3 className={styles.gname}>{g.name[lang]}</h3>
          <ul className={styles.list}>
            {PLANTS.map((p, i) => {
              if (p.g !== g.id) return null;
              const name = lang === "en" ? p.en : p.hi;
              const other = lang === "en" ? p.hi : p.en;
              const on = qty[i] > 0;
              const u = unitRate(p, count);
              return (
                <li key={p.id} className={styles.row} data-on={on || undefined}>
                  <div className={styles.pic}>
                    {p.img ? <Image src={p.img} alt="" width={64} height={64} sizes="64px" /> : <Leaf />}
                  </div>
                  <div className={styles.info}>
                    <p className={styles.name} lang={lang}>
                      {name}
                    </p>
                    <p className={styles.other} lang={lang === "en" ? "hi" : "en"}>
                      {other}
                    </p>
                    <p className={styles.rate}>
                      <b lang="en">{money(u)}</b> <span>{(p.unit === "crate" ? CT.plants.perCrate : CT.plants.per)[lang]}</span>
                      {!bulk ? (
                        <span className={styles.bulkHint} lang="en">
                          · {CHECKOUT.bulkFrom}+ {money(p.r)}
                        </span>
                      ) : null}
                    </p>
                  </div>
                  <div className={styles.qty}>
                    <QtyStepper value={qty[i]} onChange={(n) => onQty(i, n)} label={`${name} — ${CT.plants.qty[lang]}`} />
                  </div>
                  {on ? (
                    <p className={styles.line} lang="en">
                      {qty[i]} × {money(u)} = <b>{money(qty[i] * u)}</b>
                    </p>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
