// =========================================================
// Checkout ka hisaab-kitaab — sirf pure functions (React nahi), partner ke order.html ke logic jaisa
// =========================================================

import { CHECKOUT, PLANTS, STATES } from "./checkoutData";
import { rateFor, deliveryFor, isFruitDelivery, pricingNow } from "@/lib/shared/pricing";
import { CT } from "./checkoutText";

export const ID_RE = /^SNP-\d{4}-[A-Z0-9]{6}$/;
export const UTR_RE = /^\d{12}$/;
export const MAX_QTY = 9999;

const pick = (v, lang) => (v && typeof v === "object" && "hi" in v ? v[lang] ?? v.hi : v);

/* ---------- Ankde ---------- */
// Hindi ank (०-९) → 0-9 (customer Hindi keyboard se bhi likh sake)
export function dg(s) {
  return String(s == null ? "" : s).replace(/[०-९]/g, (c) => String(c.charCodeAt(0) - 0x0966));
}
export const digits = (s) => dg(s).replace(/\D/g, "");
export const clampQty = (n) => Math.min(MAX_QTY, Math.max(0, Math.floor(Number(n) || 0)));
export const money = (n) => "₹" + Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });

// +91 / 0 hata ke 10 ank
export function cleanPhone(v) {
  let d = digits(v);
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  return d;
}

/* ---------- Rate ---------- */
// Rate list (Dec 2026): har SKU ka apna thok (w) aur retail (r). Poore order mein bulkFrom (25)+ paudhe → sab pe thok.
// p = pricing (server DB wala bhejta hai) · na do to abhi ka (browser: DB se aaya hua)
export const emptyQty = () => PLANTS.map(() => 0);
export const countOf = (qty) => qty.reduce((s, q) => s + q, 0);
export const isBulk = (count, p = pricingNow()) => count >= p.bulkFrom;

const skuRate = (plant, p) => (plant.fixed ? { w: plant.r, r: plant.r } : rateFor(plant.plant, plant.variety, p));

export function unitRate(plant, bulkCount, p = pricingNow()) {
  const rt = skuRate(plant, p);
  if (!rt) return 0;
  return isBulk(bulkCount, p) ? rt.w : rt.r;
}

// { count (kul paudhe), units (+/- ki ginti), bulkCount, bulk, sum (paudhe), delivery{…}, grand (paudhe + delivery) }
export function totals(qty, p = pricingNow()) {
  let count = 0;
  let units = 0;
  let bulkCount = 0;
  let fruitN = 0;
  let otherN = 0;
  let crateN = 0; // crate wale SKU (eucalyptus) — delivery har crate, paudhon ki ginti se alag
  PLANTS.forEach((pl, i) => {
    const q = qty[i] || 0;
    if (!q) return;
    const plants = q * (pl.per || 1);
    units += q;
    count += plants;
    if (pl.test) return; // test paudha: na thok mein, na delivery mein
    if (pl.countsForBulk !== false) bulkCount += plants;
    if (pl.unit === "crate") crateN += q;
    else if (isFruitDelivery(pl.plant, p)) fruitN += plants;
    else otherN += plants;
  });
  let sum = 0;
  PLANTS.forEach((pl, i) => {
    sum += (qty[i] || 0) * unitRate(pl, bulkCount, p);
  });
  const delivery = deliveryFor(fruitN, otherN, p, crateN);
  return { count, units, bulkCount, sum, bulk: isBulk(bulkCount, p), delivery, grand: sum + delivery.amount };
}

/* ---------- Order ---------- */
// SNP-DDMM-XXXXXX — milte-julte akshar (O/0, I/1) nahi
export function newOrderId() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let r = "";
  try {
    const u = new Uint8Array(6);
    crypto.getRandomValues(u);
    for (let i = 0; i < 6; i++) r += A[u[i] % A.length];
  } catch {
    for (let j = 0; j < 6; j++) r += A[Math.floor(Math.random() * A.length)];
  }
  return `SNP-${p(d.getDate())}${p(d.getMonth() + 1)}-${r}`;
}

// Order banate waqt ki "photo" — baad mein form badle to bhi rate/list wahi rahe
export function buildOrder(qty, lang, id) {
  const t = totals(qty);
  const lines = []; // screen ke liye
  const linesTxt = []; // WhatsApp ke liye
  const items = []; // Sheet ke liye — "अमरूद (Guava) × 30 = ₹3,600" (status page isi format pe chalta hai)
  PLANTS.forEach((p, i) => {
    const q = qty[i];
    if (!q) return;
    const u = unitRate(p, t.bulkCount);
    const name = lang === "en" ? p.en : p.hi;
    lines.push({ id: p.id, name, qty: q, unit: u, amount: q * u });
    linesTxt.push(`- ${name} × ${q} × ${money(u)} = ${money(q * u)}`);
    items.push(`${p.hi} (${p.en}) × ${q} = ${money(q * u)}`);
  });
  // Delivery bhi Sheet / WhatsApp mein (paudhon se alag line)
  const d = t.delivery;
  if (d.fruit.n) {
    linesTxt.push(`- ${pick(CT.wa.delFruit, lang)(d.fruit.n)} = ${money(d.fruit.amount)}`);
    items.push(`डिलीवरी — फल वाले ${d.fruit.n} पौधे = ${money(d.fruit.amount)}`);
  }
  if (d.crate?.n) {
    linesTxt.push(`- ${pick(CT.wa.delCrate, lang)(d.crate.n, d.crate.per)} = ${money(d.crate.amount)}`);
    items.push(`डिलीवरी — ${d.crate.n} क्रेट × ₹${d.crate.per} = ${money(d.crate.amount)}`);
  }
  if (d.other.n) {
    const amt = d.other.amount == null ? pick(CT.summary.deliveryCrate, lang) : money(d.other.amount);
    linesTxt.push(`- ${pick(CT.wa.delOther, lang)(d.other.n)} = ${amt}`);
    items.push(`डिलीवरी — अन्य ${d.other.n} पौधे = ${d.other.amount == null ? "क्रेट से, पैकिंग के बाद" : money(d.other.amount)}`);
  }
  return {
    id,
    total: t.grand, // paudhe + delivery = ek hi payment
    plantsTotal: t.sum,
    delivery: t.delivery,
    count: t.count,
    bulk: t.bulk,
    rateType: t.bulk ? "बल्क" : "छोटा",
    lines,
    linesTxt,
    items,
  };
}

/* ---------- Form ---------- */
export const EMPTY_FORM = { name: "", phone: "", addr: "", city: "", dist: "", state: "", pin: "", note: "" };

export function validateForm(f) {
  const e = {};
  if (f.name.trim().length < 2) e.name = true;
  if (!/^[6-9]\d{9}$/.test(cleanPhone(f.phone))) e.phone = true;
  if (f.addr.trim().length < 8) e.addr = true;
  if (f.city.trim().length < 2) e.city = true;
  if (f.dist.trim().length < 2) e.dist = true;
  if (!f.state) e.state = true;
  if (!/^\d{6}$/.test(digits(f.pin))) e.pin = true;
  return e;
}
export const FIELD_ORDER = ["name", "phone", "addr", "city", "dist", "state", "pin"];

export const stateName = (hi, lang) => {
  const s = STATES.find((x) => x.hi === hi);
  return s ? s[lang] ?? s.hi : hi;
};

/* ---------- WhatsApp message (partner wala hi kram) ---------- */
export function composeMessage({ order, form, utr, lang, statusUrl }) {
  const W = CT.wa;
  const L = (k) => pick(W[k], lang);
  const rateLabel = pick(order.bulk ? CT.plants.bulkLabel : CT.plants.smallLabel, lang).toLowerCase();
  const lines = [
    L("hello"),
    L("orderNo") + order.id,
    L("name") + form.name.trim(),
    "WhatsApp: " + cleanPhone(form.phone),
    L("address") +
      `${form.addr.trim()}, ${form.city.trim()}, ${form.dist.trim()}, ${stateName(form.state, lang)} - ${digits(form.pin)}`,
    L("plants") + rateLabel + "):",
    ...order.linesTxt,
    L("total") + money(order.total) + (order.delivery?.pending ? L("extraCrate") : L("extra")),
  ];
  const note = form.note.trim();
  if (note) lines.push(L("note") + note);
  lines.push(L("paid") + money(order.total) + " (UPI)");
  if (utr) lines.push(L("utr") + utr); // UTR ab zaroori nahi — na ho to line hi nahi
  lines.push(L("shot"));
  if (statusUrl) lines.splice(2, 0, L("statusLink") + statusUrl);
  return lines.join("\n");
}

export const waLink = (text) => `https://wa.me/${CHECKOUT.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

/* ---------- UPI ---------- */
export function upiLink(amount, note) {
  return (
    `upi://pay?pa=${CHECKOUT.upiId}` +
    `&pn=${encodeURIComponent(CHECKOUT.payeeName || "SNP Biotech")}` +
    `&am=${Number(amount).toFixed(2)}&cu=INR&tn=${encodeURIComponent(note)}`
  );
}

/* ---------- Screenshot → chhota JPEG (base64) — Sheet ~1.3M base64 tak hi leta hai ---------- */
const SHOT_MAX = 1200000;
export function readShot(file) {
  return new Promise((resolve) => {
    if (!file || !/^image\//.test(file.type)) return resolve(null);
    const r = new FileReader();
    r.onerror = () => resolve(null);
    r.onload = () => {
      const im = new Image();
      im.onerror = () => resolve(null);
      im.onload = () => {
        // Sheet (Code.gs) 1.3M base64 se badi photo chupchaap chhod deta hai — isliye 1.2M ke andar laao:
        // pehle quality ghatao, phir bhi badi ho to size chhota karo
        const draw = (max, q) => {
          const k = Math.min(1, max / Math.max(im.width, im.height));
          const c = document.createElement("canvas");
          c.width = Math.max(1, Math.round(im.width * k));
          c.height = Math.max(1, Math.round(im.height * k));
          c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
          return c.toDataURL("image/jpeg", q);
        };
        const tries = [
          [1600, 0.72],
          [1600, 0.6],
          [1600, 0.5],
          [1280, 0.5],
          [1024, 0.5],
          [800, 0.5],
        ];
        let url = "";
        for (const [max, q] of tries) {
          url = draw(max, q);
          if (url.length - url.indexOf(",") - 1 <= SHOT_MAX) break;
        }
        resolve({ b64: url.split(",")[1], url });
      };
      im.src = r.result;
    };
    r.readAsDataURL(file);
  });
}

/* ---------- Clipboard ---------- */
export function copyText(s) {
  const fallback = () => {
    try {
      const ta = document.createElement("textarea");
      ta.value = s;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;top:0;opacity:0";
      document.body.appendChild(ta);
      ta.select();
      try {
        ta.setSelectionRange(0, 99999);
      } catch {}
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  };
  try {
    if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(s).then(() => true, fallback);
  } catch {}
  return Promise.resolve(fallback());
}

/* ---------- Adhoora order (phone mein yaad, 24 ghante) ----------
   localStorage: refresh, tab band, naya tab, browser band — kuch bhi ho, order number wahi rahe.
   Purana sessionStorage wala data bhi ek baar padh lete hain (pehle ke customers ke liye). */
const KEEP_MS = 24 * 3600 * 1000;
function store() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
export function loadSession(key) {
  const read = (st) => {
    try {
      const raw = st?.getItem(key);
      if (!raw) return null;
      const d = JSON.parse(raw);
      if (!d || !Array.isArray(d.q) || Date.now() - (d.t || 0) > KEEP_MS) return null;
      return d;
    } catch {
      return null;
    }
  };
  let old = null;
  try {
    old = window.sessionStorage;
  } catch {}
  return read(store()) || read(old);
}
export function saveSession(key, data) {
  const st = store();
  if (!st) return;
  try {
    st.setItem(key, JSON.stringify({ ...data, t: Date.now() }));
  } catch {
    // Screenshot bada ho to storage bhar jaata hai — uske bina bachao (order number zaroor bache)
    try {
      st.setItem(key, JSON.stringify({ ...data, shot: null, t: Date.now() }));
    } catch {}
  }
}
export function clearSession(key) {
  try {
    window.localStorage.removeItem(key);
  } catch {}
  try {
    window.sessionStorage.removeItem(key);
  } catch {}
}

/* ---------- Scroll — site pe Lenis (smooth wheel) chalta hai.
   Phone (touch) pe Lenis kuch smooth nahi karta aur uski position purani reh sakti hai → browser ka apna scroll.
   Desktop pe Lenis ko seedha pixel do (element dene pe purani position se galat hisaab lagata hai). ---------- */
export function scrollToEl(el, offset = -88) {
  if (!el || typeof window === "undefined") return;
  const y = Math.max(0, el.getBoundingClientRect().top + window.scrollY + offset);
  const lenis = window.__lenis;
  const fine = window.matchMedia?.("(hover: hover) and (pointer: fine)").matches;
  if (lenis && fine) lenis.scrollTo(y, { duration: 0.9, force: true });
  else window.scrollTo({ top: y, behavior: "smooth" });
}

/* ---------- Is phone pe kiye orders (status page pe ek tap mein khulein) ----------
   Sirf order number + samay — naam/pata kuch nahi. Aakhri 5. */
const MY_KEY = "snp:myorders";
export function recentOrders() {
  try {
    const a = JSON.parse(window.localStorage.getItem(MY_KEY) || "[]");
    return Array.isArray(a) ? a.filter((x) => x && ID_RE.test(x.id)).slice(0, 5) : [];
  } catch {
    return [];
  }
}
export function rememberOrder(id) {
  if (!ID_RE.test(id)) return;
  try {
    const rest = recentOrders().filter((x) => x.id !== id);
    window.localStorage.setItem(MY_KEY, JSON.stringify([{ id, t: Date.now() }, ...rest].slice(0, 5)));
  } catch {
    /* storage band — koi baat nahi */
  }
}
