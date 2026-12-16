import { Suspense } from "react";
import { lang as rootLang } from "next/root-params";
import CatalogView from "@/components/shop/CatalogView/CatalogView";
import ProductGrid from "@/components/shop/ProductGrid/ProductGrid";
import { PRODUCTS } from "@/lib/catalog/catalog";
import { PAGES } from "@/content/pages";
import { pageMetadata } from "@/i18n/seo";
import { localize, tr } from "@/i18n/config";
import { site } from "@/lib/site";
import JsonLd from "@/components/seo/JsonLd";
import { breadcrumbJsonLd, webPageJsonLd } from "@/components/seo/schema";
import s from "@/components/shop/page/shopPage.module.css";

const PAGE = PAGES.plants;

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return pageMetadata(lang, PAGE.path, PAGE.meta);
}

// /plants — saare paudhe: category chips + sort + grid (CatalogView, URL ?cat= &sort=)
export default async function PlantsPage() {
  const lang = await rootLang();
  const listUrl = `${site.url}${localize(lang, PAGE.path)}`;
  const jsonLd = [
    webPageJsonLd(lang, {
      path: PAGE.path,
      type: "CollectionPage",
      name: PAGE.meta.title,
      description: PAGE.meta.description,
      image: PRODUCTS[0]?.shot,
    }),
    breadcrumbJsonLd(lang, { path: PAGE.path, name: PAGE.title }),
    {
      "@type": "ItemList",
      "@id": `${listUrl}#plants`,
      name: tr(PAGE.meta.title, lang),
      url: listUrl,
      numberOfItems: PRODUCTS.length,
      itemListElement: PRODUCTS.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: `${p.name[lang] ?? p.name.hi} (${p.name[lang === "en" ? "hi" : "en"]})`,
        url: `${site.url}${localize(lang, p.href)}`,
        image: `${site.url}${p.shot}`,
      })),
    },
  ];
  return (
    <main id="main" className={s.page}>
      <JsonLd data={jsonLd} />
      <div className={s.container}>
        {/* fallback = saare paudhe (bina JS / Google bot ko bhi poori list) */}
        <Suspense fallback={<ProductGrid products={PRODUCTS} />}>
          <CatalogView />
        </Suspense>
      </div>
    </main>
  );
}
