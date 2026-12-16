import { Suspense } from "react";
import OrdersHome from "@/components/account/OrdersHome/OrdersHome";
import { pageMetadata } from "@/i18n/seo";
import s from "@/components/shop/page/shopPage.module.css";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return { ...pageMetadata(lang, "/account/orders", { title: { hi: "मेरे ऑर्डर", en: "My orders" } }), robots: { index: false, follow: false } };
}

// /account/orders — mere saare ऑर्डर · ?o=SNP-… = ek order ki poori jaankari
// Login nahi → /login?next=/account/orders. ?o= padhna hai (useSearchParams) — isliye Suspense
export default function OrdersPage() {
  return (
    <main id="main" className={s.page}>
      <div className={s.container}>
        <Suspense fallback={null}>
          <OrdersHome />
        </Suspense>
      </div>
    </main>
  );
}
