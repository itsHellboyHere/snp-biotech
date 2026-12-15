"use client";

import { useRef, useState } from "react";
import Image from "@/components/media/SmartImage";
import { CalendarDays } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import { scriptLang } from "@/i18n/config";
import AddControl from "../AddControl/AddControl";
import { useMonth } from "../hooks";
import { monthsText, seasonInfo } from "../plantsModel";
import { PT } from "../plantsText";
import { CHECKOUT, PLANTS as SHOP } from "@/components/checkout/checkoutData";
import { money, unitRate } from "@/components/checkout/checkoutModel";
import styles from "./PlantCard.module.css";

const SIZES = "(min-width: 1180px) 290px, (min-width: 760px) 31vw, 47vw";

// Checkout wala rate (chhota order) + bulk rate — card pe seedha daam dikhe
function priceOf(plantId) {
  const p = SHOP.find((x) => x.site === plantId);
  return p ? { small: unitRate(p, 0), bulk: p.r } : null;
}

/* Ek paudha — Apple Store jaisa saaf card
   - Ivory "product" photo; desktop pe hover → asli pedh ki photo dheere se ubharti hai
   - Card pe kahin bhi tap → detail panel (sirf + / − alag kaam karte hain) · tulna ab detail panel mein
   - Daam checkout ke rate se (checkoutData.js) — ek jagah badlo, dono jagah badle */
export default function PlantCard({ plant, onOpen, priority = false }) {
  const { lang, other, t } = useLang();
  const month = useMonth();
  const mediaRef = useRef(null);
  const [peek, setPeek] = useState(false); // pedh ki photo tabhi load ho jab mouse aaye
  const [treeReady, setTreeReady] = useState(false);

  const name = t(plant.name);
  const price = priceOf(plant.id);
  const now = seasonInfo(plant, month)?.now;
  const nVar = plant.varieties.length;

  return (
    <article
      className={styles.card}
      onPointerEnter={(e) => e.pointerType === "mouse" && setPeek(true)}
      data-tree={treeReady ? "ready" : "no"}
    >
      <div ref={mediaRef} className={styles.media}>
        <Image src={plant.shot} alt="" fill sizes={SIZES} className={styles.shot} priority={priority} />
        {peek && plant.tree !== plant.shot ? (
          <Image src={plant.tree} alt="" fill sizes={SIZES} className={styles.tree} onLoad={() => setTreeReady(true)} />
        ) : null}

        <div className={styles.tags}>
          {plant.grafted ? <span className={styles.tag}>{t(PT.grafted)}</span> : null}
          {now ? <span className={`${styles.tag} ${styles.now}`}>{t(PT.picks.now)}</span> : null}
        </div>

      </div>

      <div className={styles.body}>
        <h3 className={styles.name} lang={scriptLang(name)}>
          {/* ::after poore card ko clickable banata hai */}
          <button type="button" className={styles.open} onClick={() => onOpen(plant.id)} aria-label={PT.open[lang](name)}>
            {name}
          </button>
        </h3>
        <p className={styles.sub}>
          <span lang={other}>{plant.name[other]}</span>
          {nVar ? <span> · {PT.varietiesN[lang](nVar)}</span> : null}
        </p>
        {/* Daam — aam aadmi pehle yahi dekhta hai */}
        <p className={styles.price}>
          {price ? (
            <>
              <b lang="en">{money(price.small)}</b> <span>{t(PT.perPlant)}</span>
              <span className={styles.bulk}>{PT.bulkAt[lang](CHECKOUT.bulkFrom, money(price.bulk))}</span>
            </>
          ) : (
            <span className={styles.ask}>{t(PT.askRate)}</span>
          )}
        </p>
        {plant.months.length ? (
          <p className={styles.season}>
            <CalendarDays size={14} strokeWidth={2} aria-hidden="true" />
            <span>
              {t(PT.plantIn)}: {monthsText(plant.months, lang, { short: true })}
            </span>
          </p>
        ) : null}
        <div className={styles.action}>
          <AddControl plant={plant} flyFrom={mediaRef} onMulti={() => onOpen(plant.id)} />
        </div>
      </div>
    </article>
  );
}
