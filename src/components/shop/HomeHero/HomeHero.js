"use client";

import Image from "next/image";
import { ArrowRight, MessageCircle } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import LocaleLink from "@/i18n/LocaleLink";
import { whatsappLink } from "@/lib/site";
import { ST } from "../shopText";
import s from "./HomeHero.module.css";

// Home ka upar wala hissa: bada thok-rate banner + 2 chhote tile (bagh ka WhatsApp, aam ki kismein)
export default function HomeHero() {
  const { t } = useLang();
  const [l1, l2] = t(ST.heroTitle);
  return (
    <section className={s.hero}>
      <div className={s.main}>
        <Image
          src="/plants/real/mango-2.webp"
          alt=""
          fill
          priority
          sizes="(min-width: 1024px) 860px, 100vw"
          className={s.bg}
        />
        <div className={s.shade} />
        <div className={s.copy}>
          <span className={s.tag}>{t(ST.heroTag)}</span>
          <h1 className={s.title}>
            {l1}
            <br />
            {l2}
          </h1>
          <p className={s.line}>{t(ST.heroLine)}</p>
          <LocaleLink href="/plants" className={s.cta}>
            <span className={s.lbl}>{t(ST.heroCta)}</span>
            <ArrowRight size={20} strokeWidth={2.6} aria-hidden="true" />
          </LocaleLink>
        </div>
      </div>
      <div className={s.side}>
        <a className={`${s.tile} ${s.dark}`} href={whatsappLink(t(ST.orchardMsg))} target="_blank" rel="noopener noreferrer">
          <span className={s.tileTitle}>{t(ST.orchardTitle)}</span>
          <span className={s.tileLine}>{t(ST.orchardLine)}</span>
          <span className={s.tileCta}>
            <MessageCircle size={17} strokeWidth={2.4} aria-hidden="true" />
            <span className={s.lbl}>{t(ST.orchardCta)}</span>
          </span>
        </a>
        <LocaleLink href="/plants/mango" className={`${s.tile} ${s.light}`}>
          <Image src="/plants/mango-chausa.webp" alt="" width={150} height={150} className={s.tileImg} />
          <span className={s.tileTitle}>{t(ST.mangoTile)}</span>
          <span className={s.tileLine}>{t(ST.mangoTileLine)}</span>
        </LocaleLink>
      </div>
    </section>
  );
}
