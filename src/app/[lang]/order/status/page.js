import OrderStatus from "@/components/checkout/status/OrderStatus/OrderStatus";
import { CT } from "@/components/checkout/checkoutText";
import { pageMetadata } from "@/i18n/seo";

const PATH = "/order/status";

// Har customer ka apna order — Google pe dikhne ki zaroorat nahi
export async function generateMetadata({ params }) {
  const { lang } = await params;
  return { ...pageMetadata(lang, PATH, CT.meta.status), robots: { index: false, follow: false } };
}

// ऑर्डर स्टेटस: ?o=SNP-DDMM-XXXXXX → stage, कुरियर चार्ज का QR, ट्रैकिंग (partner ke status.html jaisa)
export default function OrderStatusPage() {
  return (
    <main id="main" data-theme="light" style={{ minHeight: "100svh" }}>
      <OrderStatus />
    </main>
  );
}
