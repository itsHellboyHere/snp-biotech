import { lang as rootLang } from "next/root-params";
import JsonLd from "@/components/seo/JsonLd";
import { businessJsonLd, websiteJsonLd, webPageJsonLd } from "@/components/seo/schema";
import { PAGES } from "@/content/pages";
import { tr } from "@/i18n/config";
import { BESTSELLERS, PRODUCTS } from "@/lib/catalog/catalog";
import HomeHero from "@/components/shop/HomeHero/HomeHero";
import CategoryCircles from "@/components/shop/CategoryCircles/CategoryCircles";
import ProductRail from "@/components/shop/ProductRail/ProductRail";
import TrustStrip from "@/components/shop/TrustStrip/TrustStrip";
import StoryTeaser from "@/components/shop/StoryTeaser/StoryTeaser";
import { ST } from "@/components/shop/shopText";
import s from "@/components/shop/page/shopPage.module.css";

// Home (shop) — hero → categories → bestsellers → bharosa → lakdi/chhaya → aam ki kismein → nursery
// Purana immersive home (Hero, Bagh, TrustRings…) ke components abhi bhi repo mein hain.
export default async function HomePage() {
  const lang = await rootLang();
  const jsonLd = [
    websiteJsonLd(lang),
    businessJsonLd(lang),
    webPageJsonLd(lang, { path: "/", name: PAGES.home.meta.title, description: PAGES.home.meta.description }),
  ];
  const timber = PRODUCTS.filter((p) => p.category === "timber" || p.category === "shade" || p.category === "flower");
  const citrus = PRODUCTS.filter((p) => p.category === "citrus");
  return (
    <main id="main" className={s.page}>
      <JsonLd data={jsonLd} />
      <div className={s.container}>
        <HomeHero />
        <CategoryCircles />
        <ProductRail title={tr(ST.bestsellers, lang)} products={BESTSELLERS.slice(0, 12)} href="/plants" />
        <TrustStrip />
        <ProductRail title={tr({ hi: "नींबू वर्गीय", en: "Citrus" }, lang)} products={citrus} href="/plants?cat=citrus" />
        <ProductRail title={tr(ST.timberRail, lang)} products={timber} href="/plants?cat=timber" />
        <StoryTeaser />
      </div>
    </main>
  );
}
