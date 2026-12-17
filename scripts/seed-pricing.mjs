// =========================================================
// npm run db:seed-pricing                     → sirf DIKHAO: rate list (rateList.js) vs DB (config/pricing). Kuch nahi likhta.
// npm run db:seed-pricing -- --write          → DB mein daalo. Doc nahi hai → poora banao.
//                                               Doc hai → SIRF jo DB mein nahi hai wo jodo (DB ke badle rate wahi rehte)
// npm run db:seed-pricing -- --write --force  → DB ke SAARE rate + delivery list wale se badal do (soch ke!)
//
// DB = asli rate. Site har minute DB padhti hai, order ka total DB ke rate se banta hai.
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

// ---- Rate list (rateList.js — koi import nahi) ----
const src = fs.readFileSync("src/components/checkout/rateList.js", "utf8");
const { RATE_LIST } = await import("data:text/javascript;base64," + Buffer.from(src).toString("base64"));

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
const curPlants = cur?.plants ?? {};

// ---- Tulna: har (paudha, kism) ka W / R ----
const pad = (s, n) => String(s ?? "—").padEnd(n);
const rows = [];
for (const [id, p] of Object.entries(RATE_LIST.plants)) {
  const d = curPlants[id];
  const tag = p.off ? "online band" : p.special ? "special order" : p.unit === "crate" ? `crate (${p.per})` : "";
  if (p.w != null || p.r != null || tag) rows.push([id, "", p.w, p.r, d?.w, d?.r, tag]);
  for (const [vid, v] of Object.entries(p.varieties ?? {})) {
    const dv = d?.varieties?.[vid];
    rows.push([id, vid, v.w, v.r, dv?.w, dv?.r, ""]);
  }
}
console.log(`\nDB: ${snap.exists ? `config/pricing (version ${cur.version ?? 0})` : "config/pricing NAHI hai"}`);
console.log(
  `thok kitne paudhon se: list ${RATE_LIST.bulkFrom} · DB ${cur?.bulkFrom ?? "—"}   |   R na ho to W + ${RATE_LIST.retailAdd} (DB ${cur?.retailAdd ?? "—"})\n`,
);
console.log(
  pad("paudha", 13),
  pad("kism", 15),
  pad("list W", 8),
  pad("list R", 8),
  pad("DB W", 8),
  pad("DB R", 8),
  "haal",
);
let toAdd = 0;
let differ = 0;
for (const [id, vid, w, r, dw, dr, tag] of rows) {
  let state;
  if (dw == null && w != null) {
    state = "DB mein nahi → judega";
    toAdd++;
  } else if ((w != null && dw !== w) || (r != null && dr !== r)) {
    state = "ALAG (DB wala chalega)";
    differ++;
  } else state = "same";
  console.log(pad(id, 13), pad(vid || "", 15), pad(w, 8), pad(r, 8), pad(dw, 8), pad(dr, 8), tag || state);
}
const dl = RATE_LIST.delivery;
console.log(
  `\nDelivery (list, v${dl.v}): 2–4 ft ₹${dl.fruit.perPlant}/paudha · amrud/nimbu ₹${dl.other.perPlant}/paudha · eucalyptus ₹${dl.crateUnit.perCrate}/crate`,
);
console.log(`Delivery (DB):   ${cur?.delivery ? JSON.stringify(cur.delivery) : "—"}`);

if (!WRITE) {
  console.log(
    `\n→ Kuch nahi likha. Daalne ke liye:  npm run db:seed-pricing -- --write${differ ? "   (DB ke alag rate badalne ho to --force bhi)" : ""}`,
  );
  process.exit(0);
}

// ---- Naya doc ----
// list ka saaf roop (sirf ank + dhaancha jo DB padhta hai)
const listPlants = {};
for (const [id, p] of Object.entries(RATE_LIST.plants)) {
  const o = {};
  if (p.w != null) o.w = p.w;
  if (p.r != null) o.r = p.r;
  if (p.varieties) o.varieties = Object.fromEntries(Object.entries(p.varieties).map(([k, v]) => [k, { ...v }]));
  listPlants[id] = o;
}
let plants;
let delivery;
let bulkFrom;
let retailAdd;
if (!snap.exists || FORCE || !cur.plants) {
  plants = listPlants;
  delivery = dl;
  bulkFrom = RATE_LIST.bulkFrom;
  retailAdd = RATE_LIST.retailAdd;
} else {
  // sirf kami bharo
  plants = JSON.parse(JSON.stringify(curPlants));
  for (const [id, p] of Object.entries(listPlants)) {
    const d = (plants[id] ??= {});
    if (d.w == null && p.w != null) d.w = p.w;
    if (d.r == null && p.r != null) d.r = p.r;
    for (const [vid, v] of Object.entries(p.varieties ?? {})) {
      d.varieties ??= {};
      d.varieties[vid] ??= { ...v };
    }
  }
  delivery = cur.delivery?.v === dl.v ? cur.delivery : dl; // purana (v1 table/crate) roop → naya niyam
  bulkFrom = cur.bulkFrom ?? RATE_LIST.bulkFrom;
  retailAdd = cur.retailAdd ?? RATE_LIST.retailAdd;
}

const same =
  snap.exists &&
  JSON.stringify(cur.plants ?? null) === JSON.stringify(plants) &&
  JSON.stringify(cur.delivery ?? null) === JSON.stringify(delivery) &&
  cur.bulkFrom === bulkFrom &&
  cur.retailAdd === retailAdd;
if (same) {
  console.log("\n✓ DB pehle se taaza hai — kuch nahi badla.");
  process.exit(0);
}

await ref.set({
  bulkFrom,
  retailAdd,
  plants,
  delivery,
  version: (cur?.version ?? 0) + 1,
  updatedAt: FieldValue.serverTimestamp(),
  updatedBy: "seed-pricing script",
});
const after = (await ref.get()).data();
console.log(
  `\n✓ Likh diya: config/pricing version ${after.version} · ${Object.keys(after.plants).length} paudhe` +
    (!snap.exists || !cur.plants
      ? " (naya)"
      : FORCE
        ? " (sab list se badla)"
        : ` (${toAdd} naye jode, purane DB rate wahi)`),
);
console.log("  Site pe 1–2 minute mein dikhega (cache). Orders turant naye rate se.");
process.exit(0);
