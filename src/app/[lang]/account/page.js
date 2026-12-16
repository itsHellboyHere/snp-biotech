import { Suspense } from "react";
import AccountApp from "@/components/account/AccountApp/AccountApp";
import { pageMetadata } from "@/i18n/seo";
import s from "@/components/shop/page/shopPage.module.css";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return { ...pageMetadata(lang, "/account", { title: { hi: "मेरा खाता", en: "My account" } }), robots: { index: false, follow: false } };
}

// /account — profile, mere ऑर्डर, mere पते, settings (theme, bhasha, logout, khata hatana)
// Login nahi → /login?next=/account. Tab URL mein (?tab=addresses) — isliye Suspense (useSearchParams)
export default function AccountPage() {
  return (
    <main id="main" className={s.page}>
      <div className={s.container}>
        <Suspense fallback={null}>
          <AccountApp />
        </Suspense>
      </div>
    </main>
  );
}
