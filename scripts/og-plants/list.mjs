// Paudhon ki list (naam, photo, saiz) → stdout JSON — render.py isi se share photo banata hai
// Chalao (repo ki jad se): node scripts/og-plants/list.mjs > /tmp/plants.json
import fs from "node:fs";

const src = fs.readFileSync(new URL("../../src/components/plants/plantsData.js", import.meta.url), "utf8");
const { PLANTS } = await import("data:text/javascript;base64," + Buffer.from(src).toString("base64"));

const out = PLANTS.filter((p) => p.show !== false && p.shot).map((p) => ({
  id: p.id,
  hi: p.name.hi,
  en: p.name.en,
  shot: p.shot,
  size: p.size ?? null,
}));
process.stdout.write(JSON.stringify(out, null, 1));
