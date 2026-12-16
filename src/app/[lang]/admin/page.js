import { Suspense } from "react";
import AdminApp from "@/components/admin/AdminApp/AdminApp";
import { pageMetadata } from "@/i18n/seo";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return {
    ...pageMetadata(lang, "/admin", { title: { hi: "एडमिन", en: "Admin" } }),
    robots: { index: false, follow: false }, // Google mein kabhi nahi
  };
}

// /admin — orders, status, payment, naya order, rate. Login + admin ki jaanch AdminApp aur har API mein.
export default function AdminPage() {
  return (
    <Suspense fallback={null}>
      <AdminApp />
    </Suspense>
  );
}
