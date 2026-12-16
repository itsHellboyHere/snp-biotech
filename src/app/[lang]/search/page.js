import { Suspense } from "react";
import SearchView from "@/components/shop/SearchView/SearchView";
import PageSkeleton from "@/components/feedback/PageSkeleton/PageSkeleton";
import { pageMetadata } from "@/i18n/seo";
import s from "@/components/shop/page/shopPage.module.css";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return {
    ...pageMetadata(lang, "/search", { title: { hi: "पौधे खोजें", en: "Search plants" } }),
    robots: { index: false, follow: true }, // khoj ke nateeje Google mein nahi
  };
}

// /search?q= — header ka search Enter pe yahan aata hai
export default function SearchPage() {
  return (
    <main id="main" className={s.page}>
      <div className={s.container}>
        <Suspense fallback={<PageSkeleton />}>
          <SearchView />
        </Suspense>
      </div>
    </main>
  );
}
