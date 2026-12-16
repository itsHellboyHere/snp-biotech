import json, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from codemod import dark_surface, dark_ink, parse_hex, hx
toks = json.load(open(sys.argv[1]))
out = sys.argv[2]
light = "\n".join(f"  {k}: {v[0]};" for k, v in sorted(toks.items()))
dark = "\n".join(f"  {k}: {v[1]};" for k, v in sorted(toks.items()))
css = f"""/* =========================================================
   Theme — light / dark (html[data-mode]). Ye file script ne banayi hai:
   scripts/theme/codemod.py (tokens.json = pichhli baar ke token; sirf semantic badle to: python3 scripts/theme/gentheme.py scripts/theme/tokens.json src/app/theme.css) har CSS module ke seedhe likhe rang ko token se badalta hai.
   Light = wahi purana rang (pixel same). Dark = property ke hisaab se nikala rang.
   Naya component: neeche ke "semantic" tokens use karo (--bg, --surface, --fg, --hair, --btn …), seedha #rang nahi.
   ========================================================= */

/* ---------- Semantic tokens (naye components ke liye) ---------- */
:root {{
  color-scheme: light;
  --bg: #f3f1ea;
  --surface: #ffffff;
  --surface-2: #faf8f3;
  --surface-3: #f0ece2;
  --fg: #0a1a12;
  --fg-2: #4a4a42;
  --fg-3: #6b6a62;
  --hair: rgba(10, 26, 18, 0.08);
  --hair-2: rgba(10, 26, 18, 0.16);
  --btn: #0a1a12; /* gehra button / badge */
  --btn-hover: #1b3a28;
  --on-btn: #f5f1e8;
  --lime: #c6f36b; /* lime — dono mode mein same */
  --on-lime: #0a1a12;
  --brand-fg: #1b3a28; /* hara text / link */
  --ok-bg: #e7f5df;
  --ok-fg: #2f6b1f;
  --warn-bg: #fdf1d6;
  --warn-fg: #6b4a00;
  --bad-bg: #fbeeea;
  --bad-fg: #a3301f;
  --info-bg: #e8eefc;
  --info-fg: #2c4a9e;
  --shadow-1: 0 1px 2px rgba(10, 26, 18, 0.06), 0 0 0 1px rgba(10, 26, 18, 0.06);
  --shadow-2: 0 12px 32px rgba(10, 26, 18, 0.1), 0 0 0 1px rgba(10, 26, 18, 0.06);
  --scrim: rgba(10, 26, 18, 0.45);
}}
:root[data-mode="dark"] {{
  color-scheme: dark;
  --bg: {hx(dark_surface(parse_hex("#f3f1ea")[0]))};
  --surface: {hx(dark_surface(parse_hex("#ffffff")[0]))};
  --surface-2: {hx(dark_surface(parse_hex("#faf8f3")[0]))};
  --surface-3: #232c26; /* neutral hara — ivory-200 se nikalne pe bhoora aata tha */
  --fg: #ece8de;
  --fg-2: #c2beb2;
  --fg-3: #9a978c;
  --hair: rgba(245, 241, 232, 0.09);
  --hair-2: rgba(245, 241, 232, 0.18);
  --btn: #e9f3d8;
  --btn-hover: #ffffff;
  --on-btn: #0a1a12;
  --brand-fg: #a9dc8b;
  --ok-bg: rgba(110, 190, 90, 0.16);
  --ok-fg: #a9dc8b;
  --warn-bg: rgba(246, 185, 65, 0.15);
  --warn-fg: #f3cf7c;
  --bad-bg: rgba(225, 95, 75, 0.16);
  --bad-fg: #f2a194;
  --info-bg: rgba(110, 145, 240, 0.16);
  --info-fg: #a9bdf5;
  --shadow-1: 0 0 0 1px rgba(245, 241, 232, 0.08);
  --shadow-2: 0 16px 40px rgba(0, 0, 0, 0.45), 0 0 0 1px rgba(245, 241, 232, 0.08);
  --scrim: rgba(0, 0, 0, 0.6);
}}

/* ---------- Purane CSS modules ke tokens (script se) ---------- */
:root {{
{light}
}}
:root[data-mode="dark"] {{
{dark}
}}

/* Theme badalte waqt sab ek saath badle — koi element der se na palte */
:root[data-mode-switching] *,
:root[data-mode-switching] *::before,
:root[data-mode-switching] *::after {{
  transition: none !important;
}}
"""
open(out, "w").write(css)
print("ok", len(toks))
