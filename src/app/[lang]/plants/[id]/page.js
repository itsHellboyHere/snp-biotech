import { Suspense } from "react";
import { notFound } from "next/navigation";
import { lang as rootLang } from "next/root-params";
import ProductView from "@/components/shop/ProductView/ProductView";
import ProductRail from "@/components/shop/ProductRail/ProductRail";
import ProductSkeleton from "@/components/shop/ProductSkeleton/ProductSkeleton";
import JsonLd from "@/components/seo/JsonLd";
import { breadcrumbJsonLd } from "@/components/seo/schema";
import { PRODUCTS, getProduct, bulkFrom } from "@/lib/catalog/catalog";
import { getDisplayPricing } from "@/lib/server/displayPricing";
import { applyPricing } from "@/lib/shared/pricing";
import { plantOgImage } from "@/lib/seo/ogPlants";
import { pageMetadata } from "@/i18n/seo";
import { localize, tr } from "@/i18n/config";
import { site } from "@/lib/site";
import { ST } from "@/components/shop/shopText";
import s from "@/components/shop/page/shopPage.module.css";

// Har paudhe ka apna page (/plants/mango) — build time pe hi ban jaata hai (fast + Google)
export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ id: p.id }));
}

function describe(p, lang) {
  const name = tr(p.name, lang);
  const price = p.sellable
    ? lang === "en"
      ? `₹${p.retail} per plant, ₹${p.bulkRate} for ${bulkFrom()}+.`
      : `₹${p.retail} प्रति पौधा, ${bulkFrom()}+ पर ₹${p.bulkRate}।`
    : "";
  const line = p.line ? tr(p.line, lang) : "";
  return lang === "en"
    ? `${name} plants from SNP Biotech nursery, Moradabad. ${line} ${price}`.replace(/\s+/g, " ").trim()
    : `SNP Biotech नर्सरी, मुरादाबाद से ${name} के पौधे। ${line} ${price}`.replace(/\s+/g, " ").trim();
}

export async function generateMetadata({ params }) {
  const { lang, id } = await params;
  const p = getProduct(id);
  if (!p) return {};
  applyPricing(await getDisplayPricing()); // description mein DB wala rate
  const name = tr(p.name, lang);
  const other = p.name[lang === "en" ? "hi" : "en"];
  const meta = pageMetadata(lang, p.href, {
    title: { hi: `${name} (${other}) का पौधा`, en: `${name} (${other}) plant` },
    description: { hi: describe(p, "hi"), en: describe(p, "en") },
  });
  // Paudhe ki apni share photo (JPEG 1200×630) — OG aur X dono pe wahi
  const img = plantOgImage(p.id, lang === "en" ? `${name} plant — SNP Biotech nursery` : `${name} का पौधा — SNP Biotech नर्सरी`);
  return {
    ...meta,
    openGraph: { ...meta.openGraph, images: [img] },
    twitter: { ...meta.twitter, images: [{ url: img.url, alt: img.alt }] },
  };
}

// params ko yahan await NAHI karte — Next.js "instant navigation": page ka dhaancha har paudhe ke
// link ke liye ek hi (pehle se prefetch), aur paudhe wala hissa <Suspense> ke andar aata hai.
export default function ProductPage({ params }) {
  return (
    <main id="main" className={s.page}>
      <div className={s.container}>
        <Suspense fallback={<ProductSkeleton />}>
          <ProductBody params={params} />
        </Suspense>
      </div>
    </main>
  );
}

async function ProductBody({ params }) {
  const { id } = await params;
  const lang = await rootLang();
  const p = getProduct(id);
  if (!p) notFound();
  applyPricing(await getDisplayPricing()); // JSON-LD (Google) mein DB wala rate

  const url = `${site.url}${localize(lang, p.href)}`;
  const jsonLd = [
    breadcrumbJsonLd(lang, { path: p.href, name: p.name }),
    {
      "@type": "Product",
      "@id": `${url}#product`,
      name: `${p.name[lang] ?? p.name.hi} (${p.name[lang === "en" ? "hi" : "en"]})`,
      image: [p.shot, p.tree].filter(Boolean).map((src) => `${site.url}${src}`),
      description: describe(p, lang),
      brand: { "@type": "Brand", name: "SNP Biotech" },
      ...(p.sellable
        ? {
            offers: {
              "@type": "AggregateOffer",
              priceCurrency: "INR",
              lowPrice: p.bulkRate,
              highPrice: p.retail,
              url,
              seller: { "@id": `${site.url}/#business` },
            },
          }
        : {}),
    },
  ];
  const related = PRODUCTS.filter((x) => x.category === p.category && x.id !== p.id);

  return (
    <>
      <JsonLd data={jsonLd} />
      <ProductView id={p.id} />
      <ProductRail title={tr(ST.related, lang)} products={related} href={`/plants?cat=${p.category}`} />
    </>
  );
}
