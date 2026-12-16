import { lang as rootLang } from "next/root-params";
import PrivacyPolicy from "@/components/privacy/PrivacyPolicy/PrivacyPolicy";
import { PAGES } from "@/content/pages";
import { pageMetadata } from "@/i18n/seo";

const PAGE = PAGES.privacy;

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return pageMetadata(lang, PAGE.path, PAGE.meta);
}

// गोपनीयता नीति — text: components/privacy/privacyData.js
// Google login (OAuth branding) isi URL ko padhta hai: https://snpbiotech.in/privacy
export default async function PrivacyPage() {
  const lang = await rootLang();
  return (
    <main
      id="main"
      data-theme="light"
      style={{ minHeight: "100svh", paddingBlock: "calc(96px + var(--space-8)) var(--space-section)" }}
    >
      <div className="container">
        <PrivacyPolicy lang={lang} />
      </div>
    </main>
  );
}
