import { notFound } from "next/navigation";
import { Sora, Plus_Jakarta_Sans, Tiro_Devanagari_Hindi, Mukta } from "next/font/google";
import "lenis/dist/lenis.css";
import "../globals.css";
import "../theme.css";
import SmoothScroll from "@/components/providers/SmoothScroll";
import ShopHeader from "@/components/shop/ShopHeader/ShopHeader";
import ShopFooter from "@/components/shop/ShopFooter/ShopFooter";
import TabBar from "@/components/shop/TabBar/TabBar";
import CartBar from "@/components/shop/CartBar/CartBar";
import CartSync from "@/components/auth/CartSync/CartSync";
import ThemeSync from "@/components/theme/ThemeSync/ThemeSync";
import { THEME_BOOT } from "@/components/theme/themeConfig";
import AppToaster from "@/components/providers/AppToaster/AppToaster";
import RatesProvider from "@/components/providers/RatesProvider/RatesProvider";
import { getDisplayPricing } from "@/lib/server/displayPricing";
import { applyPricing } from "@/lib/shared/pricing";
import { LangProvider } from "@/i18n/LangProvider";
import { LOCALES, hasLocale } from "@/i18n/config";
import { pageMetadata } from "@/i18n/seo";
import { PAGES } from "@/content/pages";
import { site } from "@/lib/site";

/* ---------- Fonts ----------
   English: Sora (headings, logo, bade links) + Plus Jakarta Sans (normal text, buttons)
   Hindi:   Tiro Devanagari Hindi (headings) + Mukta (text)
   <html lang> se globals.css sahi font chunta hai */

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-sora",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const tiroHindi = Tiro_Devanagari_Hindi({
  subsets: ["devanagari", "latin"],
  weight: "400",
  variable: "--font-tiro",
  display: "swap",
});

const mukta = Mukta({
  subsets: ["devanagari", "latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-mukta",
  display: "swap",
});

const fontVariables = [sora, jakarta, tiroHindi, mukta].map((f) => f.variable).join(" ");

/* ---------- Dono languages build time pe hi ban jaati hain (fast + SEO) ---------- */
export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

/* ---------- SEO (har language ka apna) ----------
   Home ka title/description: content/pages.js (PAGES.home). Baaki pages apna-apna dete hain,
   aur template se peeche " · SNP Biotech" lag jaata hai. */
export async function generateMetadata({ params }) {
  const { lang } = await params;
  const base = pageMetadata(lang, "/", PAGES.home.meta);
  return {
    ...base,
    metadataBase: new URL(site.url),
    title: { default: base.title, template: "%s · SNP Biotech" },
    applicationName: "SNP Biotech",
    authors: [{ name: "SNP Biotech", url: site.url }],
    creator: "CreatorMonk",
    publisher: "SNP Biotech",
    category: "agriculture",
    // Google: poori photo preview + lamba snippet dikhane ki ijaazat
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    // iPhone khud numbers / pate ko link na banaye (hum khud sahi links dete hain)
    formatDetection: { telephone: false, email: false, address: false },
    // Google Search Console: Vercel → Environment Variables mein GOOGLE_SITE_VERIFICATION
    ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } } : {}),
    // Local SEO — jagah ka sanket
    other: {
      "geo.region": "IN-UP",
      "geo.placename": "Agwanpur, Moradabad",
    },
  };
}

/* ---------- Mobile viewport ----------
   viewportFit: "cover" → iPhone notch / home bar tak design jaaye
   themeColor → phone browser ki top bar ka rang (dark mode mein ThemeSync badalta hai) */
export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#1f2520" },
  ],
};

export default async function RootLayout({ children, params }) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  // Rate DB (Firestore config/pricing) se — har minute taaza. Server ke data mein bhi, browser ke bhi.
  const pricing = await getDisplayPricing();
  applyPricing(pricing);

  return (
    // suppressHydrationWarning: data-mode head ki script React se pehle lagati hai (light/dark)
    <html lang={lang} id="top" className={fontVariables} suppressHydrationWarning>
      <head>
        {/* Theme sabse pehle — page dark/light sahi rang mein hi khule, safed chamak nahi */}
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} />
      </head>
      <body>
        <LangProvider lang={lang}>
          <RatesProvider pricing={pricing}>
            <SmoothScroll />
            {/* Loader hata diya (Dec 2026): Google ka checker / dheema net — page ka asli text turant dikhe */}
            {/* Naya shop (Dec 2026): header (search · pincode · cart) + categories, footer mein baaki pages */}
            <ShopHeader />
            {children}
            <ShopFooter />
            <CartBar />
            <TabBar />
            <CartSync />
            <ThemeSync />
            {/* Customer ko chhote message (order save hua, galti, internet band…) */}
            <AppToaster />
          </RatesProvider>
        </LangProvider>
      </body>
    </html>
  );
}
