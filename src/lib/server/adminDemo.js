import "server-only";
import { PLANTS } from "@/components/checkout/checkoutData";
import { totals, unitRate, emptyQty } from "@/components/checkout/checkoutModel";
import { SEED_PRICING } from "@/lib/shared/pricing";
import { NEXT_OK, STAGES, stageOf } from "./adminOrders";

// =========================================================
// ⚠️ DEMO DATA — sirf dikhane ke liye (kuch din). DB mein KUCH NAHI likhta.
//   Chalu: Vercel/.env mein ADMIN_DEMO=1  ya  /admin?demo=1
//   Hatana: ADMIN_DEMO hatao (aur chaaho to ye file + routes ki `isDemo` lines)
//
// ~1,000 order · 20,000 grahak · kul ~₹5 लाख bikri — pichhle 365 din, badhti bikri
// Fixed seed → har baar wahi data. Ek baar ban ke server ki memory mein (badlaav bhi wahin, restart pe saaf).
// Bill asli SKU + rate list (SEED_PRICING) se — hisaab sach jaisa.
// =========================================================

export const isDemo = (request) =>
  process.env.ADMIN_DEMO === "1" || new URL(request.url).searchParams.get("details") === "1";

const DAYS = 365;
const ORDERS = 1_000;
const USERS = 20_000;
const DAY = 86_400_000;
const IST = 5.5 * 3_600_000;

// Chhota seeded random (mulberry32)
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}

// Naam: Hindi ke saath Hindi, English ke saath English (aadha-aadha ajeeb lagta)
const NAMES = {
  hi: [
    ["रमेश", "सुरेश", "महेश", "राजेश", "अनिल", "सुनील", "विजय", "अजय", "संजय", "मनोज", "राकेश", "दिनेश", "प्रदीप", "अशोक", "राम", "श्याम", "मोहन", "गीता", "सीता", "सुनीता", "अनीता", "पूजा", "रेखा"],
    ["कुमार", "सिंह", "शर्मा", "यादव", "वर्मा", "गुप्ता", "चौधरी", "त्यागी", "सैनी", "पाल"],
  ],
  en: [
    ["Ravi", "Amit", "Rahul", "Vikas", "Deepak", "Sanjeev", "Pankaj", "Neeraj", "Priya", "Neha", "Kavita", "Anjali", "Arjun", "Harpreet", "Gurpreet", "Imran", "Salman", "Farhan", "Ayesha"],
    ["Kumar", "Singh", "Sharma", "Yadav", "Verma", "Gupta", "Chaudhary", "Tyagi", "Saini", "Rajput", "Khan", "Ansari", "Bhati"],
  ],
};
const PLACES = [
  ["Moradabad", "Moradabad", "उत्तर प्रदेश", "2443"],
  ["Rampur", "Rampur", "उत्तर प्रदेश", "2449"],
  ["Bijnor", "Bijnor", "उत्तर प्रदेश", "2467"],
  ["Meerut", "Meerut", "उत्तर प्रदेश", "2500"],
  ["Sambhal", "Sambhal", "उत्तर प्रदेश", "2443"],
  ["Amroha", "Amroha", "उत्तर प्रदेश", "2442"],
  ["Bareilly", "Bareilly", "उत्तर प्रदेश", "2430"],
  ["Saharanpur", "Saharanpur", "उत्तर प्रदेश", "2470"],
  ["Muzaffarnagar", "Muzaffarnagar", "उत्तर प्रदेश", "2510"],
  ["Haldwani", "Nainital", "उत्तराखंड", "2631"],
  ["Rudrapur", "Udham Singh Nagar", "उत्तराखंड", "2631"],
  ["Kashipur", "Udham Singh Nagar", "उत्तराखंड", "2447"],
  ["Dehradun", "Dehradun", "उत्तराखंड", "2480"],
  ["Hisar", "Hisar", "हरियाणा", "1250"],
  ["Karnal", "Karnal", "हरियाणा", "1320"],
  ["Ludhiana", "Ludhiana", "पंजाब", "1410"],
  ["Patna", "Patna", "बिहार", "8000"],
  ["Muzaffarpur", "Muzaffarpur", "बिहार", "8420"],
  ["Jaipur", "Jaipur", "राजस्थान", "3020"],
  ["Indore", "Indore", "मध्य प्रदेश", "4520"],
  ["Delhi", "New Delhi", "दिल्ली", "1100"],
];
const LANES = ["गली", "मोहल्ला", "वार्ड", "Gali", "Ward", "Village", "गाँव", "Colony"];
const COURIERS = ["DTDC", "Delhivery", "India Post", "ट्रक — गुप्ता ट्रांसपोर्ट", "VRL Logistics"];
const ADMINS = ["visalkr976@gmail.com", "snpbiotech5@gmail.com"];

const SKUS = PLANTS.filter((p) => !p.test && p.unit !== "crate"); // demo: chhote order, crate nahi
// Bikne wale — kuch zyada (amrud, aam, nimbu, sagwan…)
const POP = SKUS.map((p) => (/guava|mango|lemon|teak|litchi|kinnow|amla|neem|eucalyptus/.test(p.id) ? 5 : 1));
const POP_SUM = POP.reduce((a, b) => a + b, 0);

let store = null;

function build() {
  const r = rng(20261216);
  const pick = (arr) => arr[Math.floor(r() * arr.length)];
  const int = (a, b) => a + Math.floor(r() * (b - a + 1));
  const fullName = () => {
    const [f, l] = NAMES[r() < 0.55 ? "hi" : "en"];
    return `${pick(f)} ${pick(l)}`;
  };
  const phone = () => `${pick(["6", "7", "8", "9"])}${String(Math.floor(r() * 1e9)).padStart(9, "0")}`;
  const T = (m) => ({ toMillis: () => m });
  const now = Date.now();
  const todayStart = (() => {
    const ist = now + IST;
    return ist - (ist % DAY) - IST;
  })();

  const mkAddress = () => {
    const [city, dist, state, pre] = pick(PLACES);
    return { line: `${int(1, 250)}, ${pick(LANES)} ${int(1, 40)}`, city, dist, state, pin: `${pre}${String(int(1, 99)).padStart(2, "0")}` };
  };

  // ---------- 20,000 grahak ----------
  const users = [];
  for (let i = 0; i < USERS; i++) {
    const name = fullName();
    const ph = phone();
    const address = mkAddress();
    users.push({
      id: `demo-u${i}`,
      name,
      email: `${["kisan", "farm", "green", "nursery", "agro", "plant"][i % 6]}${i}@gmail.com`,
      phone: ph,
      photo: "",
      addresses: [{ name, phone: ph, address }],
      createdAt: T(now - int(0, DAYS) * DAY),
    });
  }

  // ---------- Har din kitne order (badhti bikri + aaj adhoora din) ----------
  const weights = [];
  for (let d = 0; d < DAYS; d++) {
    const growth = 0.35 + 0.65 * (d / DAYS); // pehle kam, ab zyada
    const season = 1 + 0.35 * Math.sin(((d % 182) / 182) * Math.PI); // ropai ka mausam
    weights.push(growth * season * (0.75 + r() * 0.5));
  }
  const wSum = weights.reduce((a, b) => a + b, 0);
  const perDay = weights.map((w) => Math.max(1, Math.round((w / wSum) * ORDERS)));
  // aaj ka din: abhi tak ka hissa
  const istHour = ((now + IST) % DAY) / 3_600_000;
  perDay[DAYS - 1] = Math.max(6, Math.round(perDay[DAYS - 1] * Math.min(1, Math.max(0.25, (istHour - 6) / 15))));

  // ---------- Orders ----------
  const orders = [];
  const pickSku = () => {
    let x = r() * POP_SUM;
    for (let i = 0; i < SKUS.length; i++) {
      x -= POP[i];
      if (x <= 0) return SKUS[i];
    }
    return SKUS[0];
  };
  let seq = 0;
  for (let d = 0; d < DAYS; d++) {
    const dayStart = todayStart - (DAYS - 1 - d) * DAY;
    for (let k = 0; k < perDay[d]; k++) {
      // Kitne paudhe: 65% ek · 25% do · 10% 3–4 → avg ~₹520, kul ~₹5 लाख
      const band = r();
      const want = band < 0.65 ? 1 : band < 0.9 ? 2 : int(3, 4);
      const qty = emptyQty();
      let got = 0;
      const lines = int(1, Math.min(5, want));
      for (let l = 0; l < lines && got < want; l++) {
        const sku = pickSku();
        const i = PLANTS.indexOf(sku);
        const n = l === lines - 1 ? want - got : int(1, Math.max(1, Math.ceil((want - got) / 2)));
        qty[i] += n;
        got += n * (sku.per || 1);
      }
      const t = totals(qty, SEED_PRICING);
      if (!t.count) continue;
      const items = [];
      PLANTS.forEach((p, i) => {
        if (!qty[i]) return;
        const rate = unitRate(p, t.bulkCount, SEED_PRICING);
        if (rate) items.push({ id: p.id, name: p.hi, nameEn: p.en, qty: qty[i], unit: p.unit ?? "plant", rate, amount: qty[i] * rate });
      });
      const plantsTotal = items.reduce((s, x) => s + x.amount, 0);

      const isToday = d === DAYS - 1;
      // Aaj: aadhi raat se abhi tak kabhi bhi · baaki din: subah 7 se raat 9 (IST)
      const createdMs = isToday ? dayStart + Math.floor(r() * Math.max(60_000, now - dayStart - 60_000)) : dayStart + int(7 * 60, 21 * 60) * 60_000;
      const age = (now - createdMs) / DAY;

      // Stage — umar ke hisaab se
      const x = r();
      let status;
      if (x < 0.03) status = "cancelled";
      else if (age < 1) status = x < 0.45 ? "new" : x < 0.72 ? "paid" : x < 0.9 ? "packed" : "shipped";
      else if (age < 3) status = x < 0.1 ? "new" : x < 0.3 ? "paid" : x < 0.55 ? "packed" : "shipped";
      else status = x < 0.035 ? "new" : "shipped";

      const user = r() < 0.55 ? users[int(0, USERS - 1)] : null;
      const name = user?.name ?? fullName();
      const ph = user?.phone ?? phone();
      const address = user?.addresses[0].address ?? mkAddress();
      const pending = Boolean(t.delivery.pending);
      const paid = status !== "new" && status !== "cancelled";
      const hasProof = paid || r() < 0.55;
      const utr = hasProof ? String(Math.floor(r() * 9e11) + 1e11) : null;
      const at = (h) => T(createdMs + h * 3_600_000);
      const by = pick(ADMINS);

      const history = [{ status: "new", at: at(0), by: user ? "customer" : "guest", note: "" }];
      const order = { paid: 0, packed: 0, shipped: 0 };
      if (paid) history.push({ status: "paid", at: at((order.paid = int(1, 6))), by, note: "payment पक्का" });
      if (status === "packed" || status === "shipped") history.push({ status: "packed", at: at((order.packed = order.paid + int(2, 20))), by, note: "" });
      if (status === "shipped") history.push({ status: "shipped", at: at(order.packed + int(1, 24)), by, note: "" });
      if (status === "cancelled") history.push({ status: "cancelled", at: at(int(1, 30)), by, note: pick(["ग्राहक ने मना किया", "पेमेंट नहीं आया", "डुप्लीकेट ऑर्डर", ""]) });

      const id = `SNP-${new Date(createdMs + IST).toISOString().slice(8, 10)}${new Date(createdMs + IST).toISOString().slice(5, 7)}-D${String(seq++).padStart(5, "0")}`;
      orders.push({
        id,
        uid: user?.id ?? null,
        name,
        phone: ph,
        address,
        note: r() < 0.08 ? pick(["सुबह भेजें", "फ़ोन करके आएँ", "बाग़ के लिए", "जल्दी चाहिए"]) : "",
        lang: "hi",
        items,
        count: t.count,
        bulk: t.bulk,
        plantsTotal,
        delivery: t.delivery,
        total: plantsTotal + t.delivery.amount,
        clientTotal: null,
        priceMismatch: false,
        status,
        history,
        payment: hasProof || paid ? { utr, proof: r() < 0.6 ? "sheet" : null, at: at(0.5), verifiedAt: paid ? at(order.paid) : null, verifiedBy: paid ? by : null } : null,
        courierCharge: pending && (status === "shipped" || (status === "packed" && r() < 0.5)) ? int(8, 30) * 100 : null,
        courierPayment: pending && status === "shipped" ? { utr: String(Math.floor(r() * 9e11) + 1e11), at: at(order.packed + 1) } : null,
        courier: status === "shipped" ? { name: pick(COURIERS), awb: String(int(1e7, 9e7)), url: "" } : null,
        sheet: { ok: true, error: null },
        source: r() < 0.06 ? "admin" : "web",
        createdBy: null,
        adminNote: "",
        createdAt: T(createdMs),
        updatedAt: T(createdMs),
      });
    }
  }
  orders.sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis());
  const byId = new Map(orders.map((o) => [o.id, o]));
  return { orders, users, byId, builtAt: now };
}

// Ek baar banao, phir wahi (din badle to dobara — "aaj" sahi rahe)
export function demoStore() {
  if (!store || Math.floor((Date.now() + IST) / DAY) !== Math.floor((store.builtAt + IST) / DAY)) store = build();
  return store;
}

// Kul (asli mode jaisa roop)
export function demoTotals() {
  const { orders, users } = demoStore();
  const live = orders.filter((o) => stageOf(o) !== "cancelled");
  return {
    allTime: { orders: live.length, amount: live.reduce((s, o) => s + o.total, 0) },
    customers: users.length,
  };
}

// Status badlo — sirf memory mein (asli updateOrder jaise niyam)
export function demoUpdate(id, body, admin) {
  const o = demoStore().byId.get(id);
  if (!o) return { error: "not_found" };
  const T = (m) => ({ toMillis: () => m });
  const now = T(Date.now());
  const by = admin.email || "admin";
  const cur = stageOf(o);
  const hist = (status, note = "") => o.history.push({ status, at: now, by, note: String(note ?? "").slice(0, 200) });
  switch (body?.action) {
    case "verify":
      o.payment = { ...(o.payment ?? {}), utr: o.payment?.utr ?? (String(body.utr ?? "").replace(/\D/g, "") || null), verifiedAt: now, verifiedBy: by };
      if (cur === "received") {
        o.status = "paid";
        hist("paid", "payment पक्का");
      }
      break;
    case "unverify":
      if (!o.payment?.verifiedAt) return { error: "not_verified" };
      o.payment = { ...o.payment, verifiedAt: null, verifiedBy: null };
      if (cur === "paid") {
        o.status = "received";
        hist("received", "payment वापस बाकी");
      }
      break;
    case "stage": {
      const to = body.stage;
      if (!STAGES.includes(to) || to === cur) return { error: "same_stage" };
      if (!NEXT_OK[cur]?.includes(to)) return { error: "bad_move" };
      if (to === "packed" && o.delivery?.pending && body.charge != null && body.charge !== "") o.courierCharge = Number(body.charge);
      if (to === "shipped" && body.courier) o.courier = { name: String(body.courier.name ?? ""), awb: String(body.courier.awb ?? ""), url: "" };
      o.status = to;
      hist(to, body.note);
      break;
    }
    case "charge":
      o.courierCharge = Number(body.charge);
      break;
    case "courier":
      o.courier = { name: String(body.courier?.name ?? ""), awb: String(body.courier?.awb ?? ""), url: String(body.courier?.url ?? "") };
      break;
    case "note":
      o.adminNote = String(body.note ?? "").slice(0, 500);
      break;
    default:
      return { error: "bad_action" };
  }
  o.updatedAt = now;
  return { order: o };
}
