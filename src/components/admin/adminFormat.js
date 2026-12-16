// Chhote formatter — paisa, samay, stage ka rang
export const money = (n) => "₹" + Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 });

const LOC = { hi: "hi-IN", en: "en-IN" };

// ₹5.25 लाख / ₹2.1 करोड़ — bade aankde chhote mein
export function moneyShort(n, lang) {
  const v = Number(n || 0);
  const fix = (x) => (x >= 100 ? x.toFixed(0) : x >= 10 ? x.toFixed(1) : x.toFixed(2)).replace(/\.0+$/, "");
  if (v >= 1e7) return `₹${fix(v / 1e7)} ${lang === "en" ? "Cr" : "करोड़"}`;
  if (v >= 1e5) return `₹${fix(v / 1e5)} ${lang === "en" ? "L" : "लाख"}`;
  return money(v);
}

export const count = (n) => Number(n || 0).toLocaleString("en-IN");

export function when(ms, lang, now = Date.now()) {
  if (!ms) return "—";
  const d = Math.round((now - ms) / 1000);
  const hi = lang === "hi";
  if (d < 60) return hi ? "अभी" : "just now";
  if (d < 3600) return hi ? `${Math.floor(d / 60)} मिनट पहले` : `${Math.floor(d / 60)} min ago`;
  if (d < 86_400) return hi ? `${Math.floor(d / 3600)} घंटे पहले` : `${Math.floor(d / 3600)} h ago`;
  return new Date(ms).toLocaleDateString(LOC[lang] ?? "en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
}

export const dateTime = (ms, lang) =>
  ms
    ? new Date(ms).toLocaleString(LOC[lang] ?? "en-IN", {
        day: "numeric",
        month: "short",
        hour: "numeric",
        minute: "2-digit",
        timeZone: "Asia/Kolkata",
      })
    : "—";

export const dayLabel = (ms, lang) =>
  new Date(ms).toLocaleDateString(LOC[lang] ?? "en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });

// Kaam ka kram — status buttons isi se
export const STAGE_ORDER = ["received", "paid", "packed", "courierpaid", "shipped"];

// Har stage ka agla sahi kadam (server pe bhi yahi jaanch)
export function nextStages(o) {
  switch (o.stage) {
    case "received":
      return ["paid", "packed"];
    case "paid":
      return ["packed"];
    case "packed":
      return o.deliveryPending && o.courierCharge > 0 ? ["courierpaid", "shipped"] : ["shipped"];
    case "courierpaid":
      return ["shipped"];
    default:
      return [];
  }
}

export const backStage = { paid: "received", packed: "paid", courierpaid: "packed", shipped: "packed" };

export const digitsOnly = (s) => String(s ?? "").replace(/\D/g, "");
export const waUrl = (phone) => `https://wa.me/91${digitsOnly(phone).slice(-10)}`;

/* ---------- Date range (India ka din — browser kahin bhi ho) ---------- */
const DAY = 86_400_000;
const IST = 5.5 * 3_600_000;
export const istDayStart = (t = Date.now()) => {
  const x = t + IST;
  return x - (x % DAY) - IST;
};
// "2026-12-16" (IST) ↔ ms
export const ymd = (t) => new Date(t + IST).toISOString().slice(0, 10);
export const fromYmd = (s) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s ?? ""));
  return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) - IST : null;
};
const monthStart = (t) => {
  const d = new Date(t + IST);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1) - IST;
};

export const RANGE_KEYS = ["today", "yesterday", "7d", "30d", "month", "lastmonth", "all", "custom"];

// { from, to } ms (to shaamil nahi; null = khula)
export function rangeOf(key, custom = {}, now = Date.now()) {
  const today = istDayStart(now);
  switch (key) {
    case "today":
      return { from: today, to: null };
    case "yesterday":
      return { from: today - DAY, to: today };
    case "7d":
      return { from: today - 6 * DAY, to: null };
    case "month":
      return { from: monthStart(now), to: null };
    case "lastmonth": {
      const m = monthStart(now);
      return { from: monthStart(m - DAY), to: m };
    }
    case "all":
      return { from: null, to: null };
    case "custom": {
      const f = fromYmd(custom.from);
      const t = fromYmd(custom.to);
      return { from: f, to: t != null ? t + DAY : null };
    }
    default: // 30d
      return { from: today - 29 * DAY, to: null };
  }
}

// Din ki patti ke liye: "आज" / "कल" / "शनिवार, 12 दिसंबर"
export function dayHead(ms, lang, now = Date.now()) {
  const d = istDayStart(ms);
  const today = istDayStart(now);
  const full = new Date(ms).toLocaleDateString(lang === "en" ? "en-IN" : "hi-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "Asia/Kolkata",
  });
  if (d === today) return `${lang === "en" ? "Today" : "आज"} · ${full}`;
  if (d === today - DAY) return `${lang === "en" ? "Yesterday" : "कल"} · ${full}`;
  return full;
}

export const timeOnly = (ms, lang) =>
  ms ? new Date(ms).toLocaleTimeString(lang === "en" ? "en-IN" : "hi-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" }) : "—";

export const dateShort = (ms, lang) =>
  ms ? new Date(ms).toLocaleDateString(lang === "en" ? "en-IN" : "hi-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }) : "—";
