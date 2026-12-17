import PayCheckout from "@/components/pay/PayCheckout/PayCheckout";
import { CT } from "@/components/checkout/checkoutText";
import { pageMetadata } from "@/i18n/seo";

const PATH = "/order";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return pageMetadata(lang, PATH, CT.meta.order);
}

// Checkout: पता → पौधे → बिल → Razorpay (पौधे + डिलीवरी = एक पेमेंट) → /order/status
// Saara logic: components/pay (purana UPI-QR wala Checkout ab is page pe nahi)
export default function OrderPage() {
  return (
    <main id="main" data-theme="light" style={{ minHeight: "100svh" }}>
      <PayCheckout />
    </main>
  );
}
