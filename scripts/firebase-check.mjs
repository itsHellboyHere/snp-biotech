// =========================================================
// npm run firebase:check — Firebase sahi juda hai? (.env.local padh ke)
//   1. Firestore: test doc likho → padho → transaction → mitao
//   2. Auth Admin: users list ho paate hain?
// Kuch bhi asli data nahi chhoota. Secret kabhi print nahi hota.
// =========================================================

import fs from "node:fs";
import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";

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
const missing = need.filter((k) => !env[k]);
if (missing.length) {
  console.log("✗ .env.local mein khaali:", missing.join(", "));
  process.exit(1);
}

const app = initializeApp({
  credential: cert({
    projectId: env.FIREBASE_PROJECT_ID,
    clientEmail: env.FIREBASE_CLIENT_EMAIL,
    privateKey: env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
  }),
});

let ok = true;
const db = getFirestore(app);
const ref = db.collection("_healthcheck").doc("ping");
try {
  await ref.set({ at: FieldValue.serverTimestamp(), from: "npm run firebase:check" });
  const snap = await ref.get();
  console.log("✓ Firestore likha + padha · server time:", snap.data().at.toDate().toISOString());
  await db.runTransaction(async (tx) => {
    await tx.get(ref);
    tx.update(ref, { checked: true });
  });
  console.log("✓ Transaction chala");
  await ref.delete();
  console.log("✓ Test doc mita diya");
} catch (e) {
  ok = false;
  console.log("✗ Firestore:", e.code ?? "", String(e.message).split("\n")[0]);
  if (String(e.message).includes("NOT_FOUND")) console.log("  → Firestore database bana hai? (Build → Firestore Database)");
  if (String(e.message).includes("PERMISSION_DENIED")) console.log("  → Service account ki key sahi project ki hai?");
}

try {
  const r = await getAuth(app).listUsers(1);
  console.log("✓ Auth Admin chala · abhi users:", r.users.length);
} catch (e) {
  ok = false;
  console.log("✗ Auth:", e.code ?? "", String(e.message).split("\n")[0]);
}

const admins = (env.ADMIN_EMAILS ?? "").split(",").map((s) => s.trim()).filter(Boolean);
console.log(admins.length ? `✓ ADMIN_EMAILS: ${admins.length} email` : "! ADMIN_EMAILS khaali — /admin koi nahi khol payega");
console.log(env.SESSION_SECRET?.length >= 32 ? "✓ SESSION_SECRET theek" : "✗ SESSION_SECRET 32+ akshar ka chahiye");

console.log(ok ? "\nSab juda hai 🌱" : "\nKuch toota hai — upar ✗ dekho");
process.exit(ok ? 0 : 1);
