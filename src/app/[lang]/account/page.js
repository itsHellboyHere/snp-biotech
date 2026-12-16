import ProfileHome from "@/components/account/ProfileHome/ProfileHome";
import { pageMetadata } from "@/i18n/seo";
import s from "@/components/shop/page/shopPage.module.css";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return { ...pageMetadata(lang, "/account", { title: { hi: "मेरा खाता", en: "My account" } }), robots: { index: false, follow: false } };
}

// /account — profile + khate ki saari settings (naam, WhatsApp, pate, theme, bhasha, logout, khata hatana)
// Orders ka alag page: /account/orders. Login nahi → /login?next=/account
export default function AccountPage() {
  return (
    <main id="main" className={s.page}>
      <div className={s.container}>
        <ProfileHome />
      </div>
    </main>
  );
}
