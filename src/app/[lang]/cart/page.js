import CartView from "@/components/shop/CartView/CartView";
import { pageMetadata } from "@/i18n/seo";
import s from "@/components/shop/page/shopPage.module.css";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return { ...pageMetadata(lang, "/cart", { title: { hi: "कार्ट", en: "Cart" } }), robots: { index: false, follow: true } };
}

// /cart — paudhe, ginti, bachat → "आगे बढ़ें" (login → checkout)
export default function CartPage() {
  return (
    <main id="main" className={s.page}>
      <div className={s.container}>
        <CartView />
      </div>
    </main>
  );
}
