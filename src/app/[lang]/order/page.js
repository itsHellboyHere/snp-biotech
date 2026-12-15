import Checkout from "@/components/checkout/Checkout/Checkout";
import { CT } from "@/components/checkout/checkoutText";
import { pageMetadata } from "@/i18n/seo";

const PATH = "/order";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return pageMetadata(lang, PATH, CT.meta.order);
}

// ऑर्डर + UPI पेमेंट: पौधे → पता → कुल → QR → UTR + स्क्रीनशॉट → WhatsApp + Google Sheet
// Saara logic/data: components/checkout (partner ke order.html ka flow, naya design)
export default function OrderPage() {
  return (
    <main id="main" data-theme="light" style={{ minHeight: "100svh" }}>
      <Checkout />
    </main>
  );
}
