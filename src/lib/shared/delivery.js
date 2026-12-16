// =========================================================
// Delivery charge — EK hi payment (paudhe + delivery saath) ke liye
//
// Abhi Paji se courier + har paudhe ka packed weight nahi mila, isliye mode = "later":
//   delivery ₹0 + pending:true → UI "डिलीवरी चार्ज पैकिंग के बाद" dikhata hai (abhi wala flow).
// Data milte hi: mode = "slab", PER_PLANT aur MIN bharo — total apne aap ek payment ban jaayega.
// Asli courier bill thoda alag aaye to farak Paji jhelenge — isliye slab thoda upar rakhna.
// =========================================================

export const DELIVERY = {
  mode: "later", // "later" | "slab"
  // ₹ per paudha, zone ke hisaab se (Paji se confirm karke bharo)
  PER_PLANT: { up: null, near: null, far: null },
  // kam se kam itna (chhote order pe bhi courier ka kharcha)
  MIN: { up: null, near: null, far: null },
};

// Pincode ke pehle ank → zone. UP ke andar Uttarakhand ke pincode (246–249, 262–263) alag.
export function zoneOf(pin) {
  const p = String(pin ?? "");
  if (!/^[1-9]\d{5}$/.test(p)) return null;
  const p2 = Number(p.slice(0, 2));
  const p3 = Number(p.slice(0, 3));
  const uttarakhand = (p3 >= 246 && p3 <= 249) || p3 === 262 || p3 === 263;
  if (p2 >= 20 && p2 <= 28 && !uttarakhand) return "up";
  // Paas ke rajya: Delhi, Haryana, Punjab, HP, Uttarakhand, Rajasthan, MP, Bihar
  if (uttarakhand || (p2 >= 11 && p2 <= 17) || (p2 >= 30 && p2 <= 34) || (p2 >= 45 && p2 <= 48) || (p2 >= 80 && p2 <= 85))
    return "near";
  return "far";
}

// { amount, zone, pending } — pending=true matlab abhi charge nahi jod rahe (baad mein batayenge)
export function deliveryFor(pin, plantCount) {
  const zone = zoneOf(pin);
  const per = DELIVERY.PER_PLANT[zone];
  if (DELIVERY.mode !== "slab" || !zone || per == null) return { amount: 0, zone, pending: true };
  const amount = Math.max(DELIVERY.MIN[zone] ?? 0, Math.ceil(per * plantCount));
  return { amount, zone, pending: false };
}
