"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ChevronLeft, Share2, MapPin, Check, Tag } from "lucide-react";
import { toast } from "sonner";
import { useLang } from "@/i18n/LangProvider";
import { localize } from "@/i18n/config";
import LocaleLink from "@/i18n/LocaleLink";
import { getProduct, money, monthsText, cartSummary, priceOf, bulkFrom } from "@/lib/catalog/catalog";
import { pricingNow, isFruitDelivery } from "@/lib/shared/pricing";
import { useOrder, setQty, qtyOf } from "@/components/plants/orderStore";
import { copyText } from "@/components/checkout/checkoutModel";
import AddToCart from "../AddToCart/AddToCart";
import PincodeButton from "../PincodeButton/PincodeButton";
import { ST } from "../shopText";
import s from "./ProductView.module.css";

// Product page — photo gallery · naam · rate table (1–24 / 25+) · kism · ginti · delivery · jaankari
export default function ProductView({ id }) {
  const p = getProduct(id);
  const { lang, t } = useLang();
  const router = useRouter();
  const { items } = useOrder();
  const [variety, setVariety] = useState(p?.varieties[0]?.id ?? null);
  const v = p?.varieties.find((x) => x.id === variety) ?? null;

  const photos = [...new Set([v?.img, p?.shot, p?.tree, ...(p?.realPhotos ?? [])].filter(Boolean))];
  const [photo, setPhoto] = useState(0);
  if (!p) return null;
  const shown = photos[Math.min(photo, photos.length - 1)];

  const inCart = qtyOf(items, p.id, variety);
  // Is kism ka rate (amrud: har kism alag · aam: Miyazaki alag) — { w, r } | null
  const rt = p.sellable ? priceOf(p, variety) : null;
  const per = p.unit === "crate" ? t(ST.perCrate)(p.per) : t(ST.perPlant);
  const n25 = bulkFrom();
  const dl = pricingNow().delivery;
  const delLine =
    p.unit === "crate"
      ? t(ST.delCrateLine)(dl.crateUnit.perCrate, p.per)
      : isFruitDelivery(p.id)
    ? t(ST.delFruitLine)(dl.fruit.perPlant)
    : t(ST.delOtherLine)(
        Object.entries(dl.other.slab)
          .filter(([k]) => ["2", "3", "5", "10", "25", "50"].includes(k))
          .map(([k, a]) => `${k === "2" ? "1–2" : k}: ₹${a}`)
          .join(" · "),
        dl.other.perPlant,
        dl.other.autoMax,
      );
  const sum = cartSummary(items);
  const otherName = lang === "en" ? p.name.hi : p.name.en;

  const pickVariety = (id2) => {
    setVariety(id2);
    setPhoto(0);
  };
  const quick = (n) => {
    setQty(p.id, variety, n);
    toast.success(t(ST.added), { description: `${t(p.name)}${v ? ` · ${t(v.name)}` : ""} × ${n}` });
  };
  const buyNow = () => {
    if (!inCart) setQty(p.id, variety, p.step || 1);
    router.push(localize(lang, "/order"));
  };
  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) return await navigator.share({ title: t(p.name), url });
    } catch {
      return;
    }
    await copyText(url);
    toast.success(t(ST.linkCopied));
  };

  const facts = [
    p.months.length ? [ST.facts.plant, monthsText(p.months, lang)] : null,
    p.harvest.length ? [ST.facts.harvest, monthsText(p.harvest, lang)] : null,
    p.spacing ? [ST.facts.spacing, `${p.spacing[0]} × ${p.spacing[1]} ${lang === "en" ? "m" : "मीटर"}`] : null,
    p.perAcre ? [ST.facts.perAcre, t(ST.approx)(p.perAcre)] : null,
    p.grafted ? [ST.facts.type, t(ST.graftedYes)] : null,
    p.size ? [ST.size, t(p.size)] : null,
  ].filter(Boolean);

  return (
    <div className={s.wrap}>
      <nav className={s.crumbs} aria-label="Breadcrumb">
        <button type="button" className={s.back} onClick={() => router.back()} aria-label={t(ST.back)}>
          <ChevronLeft size={20} strokeWidth={2.4} aria-hidden="true" />
        </button>
        <LocaleLink href="/">{t(ST.home)}</LocaleLink>
        <span aria-hidden="true">›</span>
        <LocaleLink href="/plants">{t(ST.allPlants)}</LocaleLink>
        <span aria-hidden="true">›</span>
        <span aria-current="page">{t(p.name)}</span>
      </nav>

      <div className={s.layout}>
        {/* ---------- Photos ---------- */}
        <section className={s.gallery} aria-label={t(p.name)}>
          <div className={s.stage}>
            <Image
              key={shown}
              src={shown}
              alt={`${t(p.name)}${v ? ` — ${t(v.name)}` : ""}`}
              fill
              priority
              sizes="(min-width: 1024px) 560px, 100vw"
              className={s.photo}
            />
            <button type="button" className={s.share} onClick={share} aria-label={t(ST.share)}>
              <Share2 size={19} strokeWidth={2.2} aria-hidden="true" />
            </button>
          </div>
          {photos.length > 1 ? (
            <div className={s.thumbs}>
              {photos.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  className={s.thumb}
                  aria-pressed={i === photo}
                  aria-label={`${i + 1} / ${photos.length}`}
                  onClick={() => setPhoto(i)}
                >
                  <Image src={src} alt="" width={64} height={64} className={s.thumbImg} />
                </button>
              ))}
            </div>
          ) : null}
        </section>

        {/* ---------- Kharidne ka hissa ---------- */}
        <section className={s.buy}>
          <div className={s.card}>
            <span className={s.kicker}>
              {t(p.name)}
              {p.grafted ? ` · ${t(ST.grafted)}` : ""}
            </span>
            <h1 className={s.title}>
              {v ? `${t(v.name)} ` : ""}
              {t(p.name)}
            </h1>
            <p className={s.sub}>
              {v?.note ? `${t(v.note)} · ` : p.line ? `${t(p.line)} · ` : ""}
              <span lang={lang === "en" ? "hi" : "en"}>{v ? `${lang === "en" ? v.name.hi : v.name.en} ` : ""}{otherName}</span>
            </p>

            {rt ? (
              <>
                <p className={s.price}>
                  {money(rt.r)} <span className={s.per}>{per}</span>
                </p>
                {p.size ? (
                  <p className={s.mix}>
                    {t(ST.size)}: {t(p.size)}
                    {p.unit === "crate" ? ` · ${t(ST.crateOnly)(p.per)}` : ""}
                  </p>
                ) : null}
                <div className={s.rates}>
                  <div className={s.rate}>
                    <span>{t(ST.rateTable)(n25)[0]}</span>
                    <strong>
                      {money(rt.r)} {per}
                    </strong>
                  </div>
                  <div className={`${s.rate} ${s.rateBulk}`}>
                    <span>{t(ST.rateTable)(n25)[1]}</span>
                    <strong>
                      {money(rt.w)} {per}
                    </strong>
                  </div>
                </div>
                <p className={s.mix}>{p.unit === "crate" ? t(ST.crateOnly)(p.per) : t(ST.mixNote)(n25)}</p>
              </>
            ) : (
              <p className={s.askLine}>
                {t(p.special ? ST.specialLine : p.off ? ST.offlineLine : p.varietyOnly ? ST.chooseVarietyLine : ST.askRateLine)}
              </p>
            )}
          </div>

          {p.varieties.length ? (
            <div className={s.card}>
              <h2 className={s.h2}>{t(ST.varietyPick)}</h2>
              <div className={s.vars} role="radiogroup" aria-label={t(ST.varietyPick)}>
                {p.varieties.map((x) => (
                  <button
                    key={x.id}
                    type="button"
                    role="radio"
                    aria-checked={x.id === variety}
                    className={s.var}
                    onClick={() => pickVariety(x.id)}
                  >
                    <Image src={x.img || p.shot} alt="" width={88} height={88} className={s.varImg} />
                    <span className={s.varName}>{t(x.name)}</span>
                    {p.priceFrom && priceOf(p, x.id) ? (
                      <span className={s.varPrice} lang="en">
                        {money(priceOf(p, x.id).r)}
                      </span>
                    ) : null}
                    {x.id === variety ? <Check size={16} strokeWidth={3} aria-hidden="true" className={s.tick} /> : null}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div className={s.card}>
            {p.sellable ? (
              <>
                <div className={s.qtyRow}>
                  <h2 className={s.h2}>{t(ST.howMany)}</h2>
                  {inCart ? <span className={s.inCart}>{t(ST.inCart)(inCart)}</span> : null}
                </div>
                <div className={s.qtyTools}>
                  <AddToCart product={p} variety={variety} size="lg" className={s.addBig} />
                  <div className={s.quick}>
                    {(p.unit === "crate" ? [1, 2, 5] : [10, 25, 50]).map((n) => (
                      <button key={n} type="button" className={s.q} onClick={() => quick(n)}>
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
                {sum.bulk ? (
                  <p className={`${s.nudge} ${s.nudgeOn}`}>{t(ST.bulkOn)}</p>
                ) : sum.toBulk > 0 && sum.bulkSaving > 0 ? (
                  <p className={s.nudge}>
                    <Tag size={16} strokeWidth={2.2} aria-hidden="true" />
                    {t(ST.toBulk)(sum.toBulk, sum.bulkSaving)}
                  </p>
                ) : null}
                <button type="button" className={s.buyNow} onClick={buyNow}>
                  <span className={s.lbl}>{t(ST.buyNow)}</span>
                </button>
              </>
            ) : (
              <AddToCart product={p} size="lg" />
            )}
          </div>

          <div className={s.card}>
            <div className={s.delRow}>
              <MapPin size={20} strokeWidth={2.2} aria-hidden="true" className={s.delIcon} />
              <h2 className={s.h2}>{t(ST.delivery)}</h2>
              <span className={s.delPin}>
                <PincodeButton compact align="right" />
              </span>
            </div>
            <p className={s.mix}>{delLine}</p>
          </div>

          {facts.length ? (
            <div className={s.card}>
              <h2 className={s.h2}>{t(ST.about)}</h2>
              <dl className={s.facts}>
                {facts.map(([k, val]) => (
                  <div key={t(k)} className={s.fact}>
                    <dt>{t(k)}</dt>
                    <dd>{val}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}
