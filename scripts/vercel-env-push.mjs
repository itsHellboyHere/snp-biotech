// =========================================================
// node scripts/vercel-env-push.mjs          → .env.local ke Firebase/admin keys Vercel PRODUCTION mein (purana hata ke naya)
// node scripts/vercel-env-push.mjs --dry    → sirf dikhao kya jaayega (naam, value nahi)
//
// Mac pe, project folder mein, `vercel login` + `vercel link` ke baad. Value kabhi print nahi hoti (stdin se jaati hai).
// SESSION_SECRET: Vercel pe pehle se ho to wahi rehta hai (warna sab logout); na ho to naya random banta hai.
// NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN hamesha snpbiotech.in (login apne domain se).
// Baad mein: Vercel → Deployments → latest → Redeploy (env naye build mein jaate hain).
// =========================================================

import fs from "node:fs";
import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";

const DRY = process.argv.includes("--dry");
const env = {};
for (const line of fs.readFileSync(".env.local", "utf8").split("\n")) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (!m) continue;
  let v = m[2].trim();
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
  env[m[1]] = v;
}

const vercel = (args, input) => spawnSync("vercel", args, { input, encoding: "utf8" });
if (vercel(["--version"]).status !== 0) {
  console.log("✗ vercel CLI nahi mili — npm i -g vercel, phir vercel login && vercel link");
  process.exit(1);
}
const listed = vercel(["env", "ls", "production"]);
if (listed.status !== 0) {
  console.log("✗ vercel env ls nahi chala — `vercel link` kiya hai is folder mein?\n", listed.stderr.slice(0, 300));
  process.exit(1);
}
const has = (k) => new RegExp(`\\b${k}\\b`).test(listed.stdout);

const want = {
  NEXT_PUBLIC_FIREBASE_API_KEY: env.NEXT_PUBLIC_FIREBASE_API_KEY,
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: "snpbiotech.in",
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  NEXT_PUBLIC_FIREBASE_APP_ID: env.NEXT_PUBLIC_FIREBASE_APP_ID,
  FIREBASE_PROJECT_ID: env.FIREBASE_PROJECT_ID,
  FIREBASE_CLIENT_EMAIL: env.FIREBASE_CLIENT_EMAIL,
  FIREBASE_PRIVATE_KEY: env.FIREBASE_PRIVATE_KEY,
  ADMIN_EMAILS: env.ADMIN_EMAILS,
};
if (!has("SESSION_SECRET")) want.SESSION_SECRET = randomBytes(32).toString("base64url");

let bad = 0;
for (const [k, v] of Object.entries(want)) {
  if (!v) {
    console.log(`✗ ${k}: .env.local mein khaali — chhoda`);
    bad++;
    continue;
  }
  if (DRY) {
    console.log(`• ${k} (${v.length} akshar)${has(k) ? " — Vercel pe hai, badlega" : " — naya"}`);
    continue;
  }
  if (has(k)) vercel(["env", "rm", k, "production", "-y"]);
  const r = vercel(["env", "add", k, "production"], v);
  if (r.status === 0) console.log(`✓ ${k}`);
  else {
    bad++;
    console.log(`✗ ${k}:`, (r.stderr || r.stdout).split("\n").slice(-3).join(" ").slice(0, 200));
  }
}
if (has("SESSION_SECRET")) console.log("• SESSION_SECRET pehle se hai — wahi rakha");
if (has("TURNSTILE_SECRET_KEY")) console.log("⚠️  TURNSTILE_SECRET_KEY Vercel pe hai — hatao, warna bina login orders ruk jaayenge");
console.log(
  DRY ? "\n(dry — kuch nahi bheja)" : bad ? `\n✗ ${bad} key nahi gayi — upar dekho` : "\n✓ Sab gaya. Ab Vercel → Deployments → latest → Redeploy",
);
