import "server-only";
import { CHECKOUT } from "@/components/checkout/checkoutData";

// =========================================================
// Google Sheet = sirf COPY (owner ki aadat wali list). Asli order Firestore mein.
// Partner ka Code.gs wahi body samajhta hai jo purana checkout bhejta tha — usi roop mein.
// Server se bhejte hain (browser se nahi) → jawab padh paate hain, aur order doc mein `sheet` likhte hain.
// =========================================================

const money = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");

function deliveryLines(d) {
  if (!d) return [];
  const out = [];
  if (d.fruit?.n) out.push(`डिलीवरी — ${d.fruit.n} पौधे × ₹${d.fruit.per ?? 60} = ${money(d.fruit.amount)}`);
  if (d.other?.n)
    out.push(
      `डिलीवरी — अमरूद/नींबू ${d.other.n} × ₹${d.other.per ?? 40} = ${d.other.amount == null ? "क्रेट से, पैकिंग के बाद" : money(d.other.amount)}`,
    );
  if (d.crate?.n) out.push(`डिलीवरी — ${d.crate.n} क्रेट × ₹${d.crate.per} = ${money(d.crate.amount)}`);
  return out;
}

export function sheetBody(order, { utr = "", shot = "" } = {}) {
  return {
    type: "order",
    id: order.id,
    name: order.name,
    phone: order.phone,
    address: order.address.line,
    city: order.address.city,
    district: order.address.dist,
    state: order.address.state,
    pin: order.address.pin,
    items: [
      ...order.items.map((l) => `${l.name} (${l.nameEn}) × ${l.qty} = ${money(l.amount)}`),
      ...deliveryLines(order.delivery),
    ].join("\n"),
    total: order.total,
    rateType: order.bulk ? "बल्क" : "छोटा",
    utr,
    note: order.note ?? "",
    shot,
    fax_ref: "",
  };
}

// { ok, error? } — kabhi throw nahi
export async function postOrderToSheet(order, extra) {
  if (!CHECKOUT.sheetUrl) return { ok: false, error: "no_sheet_url" };
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 20_000);
  try {
    const r = await fetch(CHECKOUT.sheetUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(sheetBody(order, extra)),
      redirect: "follow",
      cache: "no-store",
      signal: ctrl.signal,
    });
    return r.ok ? { ok: true } : { ok: false, error: `http_${r.status}` };
  } catch (e) {
    return { ok: false, error: e?.name === "AbortError" ? "timeout" : String(e?.message ?? e).slice(0, 120) };
  } finally {
    clearTimeout(timer);
  }
}
