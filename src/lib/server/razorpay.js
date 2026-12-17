import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

// =========================================================
// Razorpay — seedha REST API (npm package nahi chahiye), Basic auth: key_id : key_secret
// Env (sirf server pe, NEXT_PUBLIC_ kabhi nahi):
//   RAZORPAY_KEY_ID          rzp_test_… / rzp_live_…  (browser ko sirf ye jaata hai, /api/pay/create ke jawab mein)
//   RAZORPAY_KEY_SECRET      pay/verify ka signature + API calls
//   RAZORPAY_WEBHOOK_SECRET  /api/pay/webhook ka signature
//   RAZORPAY_API_BASE        (sirf test) — local mock server; production mein mat lagao
// =========================================================

export class RazorpayError extends Error {
  constructor(message, { status = 0, code = "rzp_error" } = {}) {
    super(message);
    this.name = "RazorpayError";
    this.status = status;
    this.code = code;
  }
}

const env = (k) => (process.env[k] ?? "").trim();
const BASE = () => env("RAZORPAY_API_BASE") || "https://api.razorpay.com/v1";

export const rzpKeyId = () => env("RAZORPAY_KEY_ID");
export const rzpConfigured = () => Boolean(env("RAZORPAY_KEY_ID") && env("RAZORPAY_KEY_SECRET"));
export const rzpTestMode = () => rzpKeyId().startsWith("rzp_test_");

async function rzp(path, { method = "GET", body } = {}) {
  if (!rzpConfigured()) throw new RazorpayError("Razorpay keys set nahi hain", { code: "pay_not_configured" });
  const auth = Buffer.from(`${env("RAZORPAY_KEY_ID")}:${env("RAZORPAY_KEY_SECRET")}`).toString("base64");
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15_000);
  let r;
  try {
    r = await fetch(BASE() + path, {
      method,
      headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
      signal: ctrl.signal,
    });
  } catch (e) {
    throw new RazorpayError(`Razorpay tak nahi pahunche: ${e.message}`, { code: "pay_unreachable" });
  } finally {
    clearTimeout(timer);
  }
  const data = await r.json().catch(() => ({}));
  if (!r.ok) {
    const msg = data?.error?.description || `HTTP ${r.status}`;
    throw new RazorpayError(`Razorpay: ${msg}`, { status: r.status, code: r.status === 401 ? "pay_bad_keys" : "pay_rejected" });
  }
  return data;
}

// Order = "itna paisa, is receipt ke liye" — amount PAISE mein. Payment isi order_id se judta hai.
export function createRzpOrder({ amountPaise, receipt, notes }) {
  return rzp("/orders", {
    method: "POST",
    body: {
      amount: amountPaise,
      currency: "INR",
      receipt,
      notes,
      // Pakka capture: authorize hote hi paisa capture (12 min mein nahi hua to Razorpay apne aap lautata hai)
      payment: {
        capture: "automatic",
        capture_options: { automatic_expiry_period: 12, manual_expiry_period: 7200, refund_speed: "normal" },
      },
    },
  });
}

// Reconcile: is order pe jitne payment hue (captured dhoondhne ke liye)
export async function rzpOrderPayments(rzpOrderId) {
  const d = await rzp(`/orders/${encodeURIComponent(rzpOrderId)}/payments`);
  return Array.isArray(d?.items) ? d.items : [];
}

function hmacOk(secret, payload, sig) {
  if (!secret || typeof sig !== "string" || !/^[a-f0-9]{64}$/i.test(sig)) return false;
  const want = createHmac("sha256", secret).update(payload).digest();
  const got = Buffer.from(sig, "hex");
  return got.length === want.length && timingSafeEqual(got, want);
}

// Checkout ke handler wala signature: HMAC_SHA256(order_id + "|" + payment_id, key_secret)
export const checkoutSignatureOk = (rzpOrderId, paymentId, sig) =>
  hmacOk(env("RAZORPAY_KEY_SECRET"), `${rzpOrderId}|${paymentId}`, sig);

// Webhook: X-Razorpay-Signature = HMAC_SHA256(raw body, webhook secret) — body ko parse karke dobara stringify MAT karo
export const webhookSignatureOk = (rawBody, sig) => hmacOk(env("RAZORPAY_WEBHOOK_SECRET"), rawBody, sig);
