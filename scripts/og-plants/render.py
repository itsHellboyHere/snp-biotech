"""
Har paudhe ki share photo (OG) banao → public/og/plants/<id>.jpg (1200×630 JPEG)

Kab chalana: naya paudha jode ya photo badle. Phir id ko src/lib/seo/ogPlants.js ki HAS list mein jodo.

Ek baar (Mac):
  pip install playwright && python -m playwright install chromium
  npm i --no-save @fontsource/mukta @fontsource/tiro-devanagari-hindi
Chalao (repo ki jad se):
  node scripts/og-plants/list.mjs > /tmp/plants.json      # naam + photo data se
  python scripts/og-plants/render.py /tmp/plants.json      # sab
  python scripts/og-plants/render.py /tmp/plants.json mango guava   # sirf ye
Keemat photo mein NAHI — rate DB se badalte hain, keemat link ke description mein (live).
"""
import json, os, sys, pathlib
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]
PUB = ROOT / "public"
FONTS = (ROOT / "node_modules" / "@fontsource").as_uri()
TREES = {"teak", "neem", "gulmohar", "eucalyptus", "poplar", "mahogany", "sandalwood", "toon", "shisham", "papaya", "banana"}

plants = json.load(open(sys.argv[1]))
only = set(sys.argv[2:])
html = (ROOT / "scripts/og-plants/template.html").read_text().replace("FONTS", FONTS).replace("LOGO", (PUB / "brand/snp-logo.svg").as_uri())
tmp = pathlib.Path("/tmp/snp-og-template.html")
tmp.write_text(html)
(PUB / "og/plants").mkdir(parents=True, exist_ok=True)

with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width": 1200, "height": 630})
    pg.goto(tmp.as_uri())
    for pl in plants:
        if only and pl["id"] not in only:
            continue
        hi = pl["hi"]
        cls = "hi" + (" xs" if len(hi) > 7 else " s" if len(hi) > 4 else "")
        chips = ['<span class="chip">' + ("नर्सरी का पौधा" if pl["id"] in TREES else "कलमी पौधा") + "</span>"]
        if pl.get("size"):
            chips.append(f'<span class="chip l">{pl["size"]["hi"]}</span>')
        pg.evaluate(
            """([src,hi,cls,en,chips])=>{const i=document.getElementById('img');i.src=src;const h=document.getElementById('hi');h.textContent=hi;h.className=cls;document.getElementById('en').textContent=en;document.getElementById('chips').innerHTML=chips;return new Promise(r=>{if(i.complete&&i.naturalWidth)r();else i.onload=()=>r()})}""",
            [(PUB / pl["shot"].lstrip("/")).as_uri(), hi, cls, pl["en"], "".join(chips)],
        )
        pg.evaluate("document.fonts.ready")
        pg.wait_for_timeout(60)
        pg.screenshot(path=str(PUB / "og/plants" / f"{pl['id']}.jpg"), type="jpeg", quality=84)
        print(pl["id"], end=" ", flush=True)
    b.close()
print()
