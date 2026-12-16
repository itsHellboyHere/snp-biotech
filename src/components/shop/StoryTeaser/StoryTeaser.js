"use client";

import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { useLang } from "@/i18n/LangProvider";
import LocaleLink from "@/i18n/LocaleLink";
import { ST } from "../shopText";
import s from "./StoryTeaser.module.css";

// Nursery ki asli photo + chhoti kahani — poori kahani /our-story pe
export default function StoryTeaser() {
  const { t } = useLang();
  return (
    <section className={s.box}>
      <div className={s.media}>
        <Image src="/plants/real/guava-1.webp" alt={t({ hi: "SNP Biotech नर्सरी में अमरूद के पौधे", en: "Guava saplings at SNP Biotech nursery" })} fill sizes="(min-width: 768px) 50vw, 100vw" className={s.img} />
      </div>
      <div className={s.copy}>
        <span className={s.eyebrow}>{t(ST.storyEyebrow)}</span>
        <h2 className={s.title}>{t(ST.storyTitle)}</h2>
        <p className={s.line}>{t(ST.storyLine)}</p>
        <div className={s.links}>
          <LocaleLink href="/our-story" className={s.link}>
            {t(ST.storyLink)} <ArrowRight size={16} strokeWidth={2.4} aria-hidden="true" />
          </LocaleLink>
          <LocaleLink href="/how-we-grow" className={s.link}>
            {t(ST.growLink)} <ArrowRight size={16} strokeWidth={2.4} aria-hidden="true" />
          </LocaleLink>
        </div>
      </div>
    </section>
  );
}
