import { Suspense } from "react";
import LoginScreen from "@/components/auth/LoginScreen/LoginScreen";
import { pageMetadata } from "@/i18n/seo";
import s from "@/components/shop/page/shopPage.module.css";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return {
    ...pageMetadata(lang, "/login", { title: { hi: "लॉगिन", en: "Log in" } }),
    robots: { index: false, follow: false },
  };
}

// /login?next=/order — Google se login, phir wapas
export default function LoginPage() {
  return (
    <main id="main" className={s.page}>
      <div className={s.container}>
        <Suspense fallback={null}>
          <LoginScreen />
        </Suspense>
      </div>
    </main>
  );
}
