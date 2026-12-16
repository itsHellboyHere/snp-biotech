// =========================================================
// npm run db:seed-pricing                 → sirf DIKHAO: code (checkoutData.js) vs DB (config/pricing) — kuch nahi likhta
// npm run db:seed-pricing -- --write      → DB mein daalo. Doc nahi hai to poora banao.
//                                           Doc hai to SIRF jo paudhe DB mein nahi hain wo jodo (DB ke badle rate nahi chhoota)
// npm run db:seed-pricing -- --write --force → DB ke SAARE rate code wale se badal do (soch ke!)
//
// DB = asli rate. Site har minute DB se padhti hai, order ka total DB ke rate se banta hai.
// Secret kabhi print nahi hota.
// =========================================================

import fs from "node:fs";
import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore, FieldValue } from "firebase-admin/firestore";

const WRITE = process.argv.includes("--write");
const FORCE = process.argv.includes("--force");

// ---- .env.local ----
const env = { ...process.env };
for (const file of [".env", ".env.local"]) {
  if (!fs.existsSync(file)) continue;
  for (const line of fs.readFileSync(file, "utf8").split("\n")) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (!m) continue;
    let v = m[2].trim();
    if (v.startsWith('"') && v.endsWith('"')) v = v.slice(1, -1);
    env[m[1]] = v;
  }
}
const need = ["FIREBASE_PROJECT_ID", "FIREBASE_CLIENT_EMAIL", "FIREBASE_PRIVATE_KEY"];
const missingEnv = need.filter((k) => !env[k]);
if (missingEnv.length) {
  console.log("✗ .env.local mein khaali:", missingEnv.join(", "));
  process.exit(1);
}

// ---- Code ke rate (checkoutData.js — sirf exports hain, koi import nahi) ----
const src = fs.readFileSync("src/components/checkout/checkoutData.js", "utf8");
const { CHECKOUT, PLANTS } = await import("data:text/javascript;base64," + Buffer.from(src).toString("base64"));
const SELL = PLANTS.filter((p) => !p.test && !p.fixed);
const codeRates = Object.fromEntries(SELL.map((p) => [p.id, p.r]));

// ---- DB ----
initializeApp({
  credential: cert({
    projectId: env.FIREBASE_PROJECT_ID,
    clientEmail: env.FIREBASE_CLIENT_EMAIL,
    privateKey: env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
  }),
});
const ref = getFirestore().collection("config").doc("pricing");

const snap = await ref.get();
const cur = snap.exists ? snap.data() : null;
const dbRates = cur?.rates ?? {};

const pad = (s, n) => String(s).padEnd(n);
console.log(`\nDB: ${snap.exists ? `config/pricing (version ${cur.version ?? 0})` : "config/pricing NAHI hai"}`);
console.log(
  `thok kitne se: code ${CHECKOUT.bulkFrom} · DB ${cur?.bulkFrom ?? "—"}   |   chhote order pe %: code ${CHECKOUT.smallPct} · DB ${cur?.smallPct ?? "—"}\n`,
);
console.log(pad("paudha", 14), pad("naam", 12), pad("code ₹", 9), pad("DB ₹", 9), "haal");
let toAdd = 0;
let differ = 0;
for (const p of SELL) {
  const d = dbRates[p.id];
  const state = d == null ? "DB mein nahi → judega" : d === p.r ? "same" : "ALAG (DB wala chalega)";
  if (d == null) toAdd++;
  else if (d !== p.r) differ++;
  console.log(pad(p.id, 14), pad(p.hi, 12), pad(p.r, 9), pad(d ?? "—", 9), state);
}
const extra = Object.keys(dbRates).filter((id) => !(id in codeRates));
if (extra.length)
  console.log("\nDB mein aise paudhe bhi hain jo code mein nahi (site pe nahi dikhenge):", extra.join(", "));

if (!WRITE) {
  console.log(
    `\n→ Kuch nahi likha. Daalne ke liye:  npm run db:seed-pricing -- --write${differ ? "   (DB ke alag rate badalne ho to --force bhi)" : ""}`,
  );
  process.exit(0);
}

let next;
if (!snap.exists) {
  next = { bulkFrom: CHECKOUT.bulkFrom, smallPct: CHECKOUT.smallPct, rates: codeRates };
} else if (FORCE) {
  next = { bulkFrom: CHECKOUT.bulkFrom, smallPct: CHECKOUT.smallPct, rates: { ...dbRates, ...codeRates } };
} else {
  const merged = { ...dbRates };
  for (const [id, r] of Object.entries(codeRates)) if (merged[id] == null) merged[id] = r;
  next = {
    bulkFrom: cur.bulkFrom ?? CHECKOUT.bulkFrom,
    smallPct: cur.smallPct ?? CHECKOUT.smallPct,
    rates: merged,
  };
}

const same =
  snap.exists &&
  next.bulkFrom === cur.bulkFrom &&
  next.smallPct === cur.smallPct &&
  JSON.stringify(Object.entries(next.rates).sort()) === JSON.stringify(Object.entries(dbRates).sort());
if (same) {
  console.log("\n✓ DB pehle se taaza hai — kuch nahi badla.");
  process.exit(0);
}

await ref.set({
  ...next,
  version: (cur?.version ?? 0) + 1,
  updatedAt: FieldValue.serverTimestamp(),
  updatedBy: "seed-pricing script",
});
const after = (await ref.get()).data();
console.log(
  `\n✓ Likh diya: config/pricing version ${after.version} · ${Object.keys(after.rates).length} paudhe` +
    (snap.exists
      ? FORCE
        ? " (saare rate code se badle)"
        : ` (${toAdd} naye jode, purane DB rate wahi)`
      : " (naya doc)"),
);
console.log("  Site pe 1–2 minute mein dikhega (cache). Orders turant naye rate se.");
process.exit(0);
