"""
Dark mode codemod — har CSS file ke seedhe likhe rang ko token se badlo.
Light mode: token = wahi purana rang (pixel same).  Dark mode: property ke hisaab se nikala gaya rang.
  text (color/fill/stroke…)  : halka rang → waisa hi (dark section ka text) · gehra → ulta (halka)
  background                 : halka/neutral → dark surface (page se jitna door tha, utna hi door)
                               tez accent (lime/mango) → waisa hi · gehra → thoda upar (ink)
  border                     : halka → dark line · gehra → halka
Chalao: python3 codemod.py <tokens.css out> <css files...>
"""
import re, sys, math, json

VARS = {
    "--forest-900": "#0a1a12", "--forest-800": "#10261a", "--forest-700": "#1b3a28", "--leaf-500": "#4f8a5b",
    "--ink-950": "#050d09", "--ivory-50": "#f5f1e8", "--ivory-100": "#ede7d9", "--ivory-200": "#ddd5c3",
    "--stone-500": "#8a877c", "--stone-700": "#4a4a42", "--shop-bg": "#f3f1ea",
    "--lime-400": "#c6f36b", "--mango-400": "#f6b941", "--gold-300": "#f3d79a",
}
# Ye var() sirf dark section ke liye hain / ya brand accent — chhedna nahi
SKIP_VARS = {"--lime-400", "--mango-400", "--gold-300", "--leaf-500", "--text-strong", "--text-muted", "--text-faint", "--line"}

PAGE_L = None  # neeche bharenge

# ---------- rang ka hisaab (OKLab) ----------
def s2l(c):
    c /= 255
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
def l2s(c):
    c = max(0.0, min(1.0, c))
    v = 12.92 * c if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055
    return round(max(0, min(1, v)) * 255)
def to_oklch(r, g, b):
    r, g, b = s2l(r), s2l(g), s2l(b)
    l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b
    m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b
    s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b
    l, m, s = l ** (1 / 3), m ** (1 / 3), s ** (1 / 3)
    L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s
    a = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s
    bb = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s
    return L, math.hypot(a, bb), math.degrees(math.atan2(bb, a)) % 360
def from_oklch(L, C, H):
    a, b = C * math.cos(math.radians(H)), C * math.sin(math.radians(H))
    l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
    m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
    s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3
    r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s
    g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s
    bl = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
    return l2s(r), l2s(g), l2s(bl)
def hx(rgb):
    return "#%02x%02x%02x" % rgb
def parse_hex(h):
    h = h.lstrip("#")
    if len(h) in (3, 4):
        h = "".join(c * 2 for c in h)
    r, g, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)
    a = int(h[6:8], 16) / 255 if len(h) == 8 else 1.0
    return (r, g, b), a

PAGE_L = to_oklch(*parse_hex("#f3f1ea")[0])[0]
GREEN_H = 152

# ---------- dark wale rang ----------
def dark_surface(rgb):
    """halka/neutral background → dark surface. Page se door = dark mein bhi utna door (upar)."""
    L, C, H = to_oklch(*rgb)
    if C >= 0.075:  # tez accent (lime, mango, pale-but-bright)… tint banao
        return from_oklch(0.30, min(C * 0.55, 0.07), H)
    d = abs(L - PAGE_L)
    Ld = 0.2 + d * 1.3
    if C < 0.02:
        return from_oklch(Ld, 0.012, GREEN_H)
    return from_oklch(Ld + 0.02, min(C * 0.9, 0.05), H)

def dark_text(rgb):
    """gehra text → halka (hue wahi, chroma thoda kam). Sabse gehra (forest-900) → saaf ivory"""
    if rgb in ((10, 26, 18), (5, 13, 9), (0, 0, 0)):
        return (236, 232, 222)
    L, C, H = to_oklch(*rgb)
    Ld = max(0.68, min(0.93, 1.13 - L))
    if C < 0.03:
        return from_oklch(Ld, min(C, 0.015), H if C > 0.005 else 95)
    return from_oklch(max(Ld, 0.78), min(C * 0.9, 0.13), H)

def dark_ink(rgb):
    """gehra background (button, badge, dark band) → dark mode mein bhi gehra, bas page se upar"""
    L, C, H = to_oklch(*rgb)
    return from_oklch(max(L + 0.035, 0.245), max(C, 0.03), H if C > 0.01 else GREEN_H)

def is_accent(rgb):
    L, C, H = to_oklch(*rgb)
    return C >= 0.09 and L >= 0.6

# ---------- token registry ----------
TOKENS = {}  # name -> (light, dark)
def token(kind, light_literal, dark_value, key):
    name = f"--{kind}-{key}"
    if name in TOKENS and TOKENS[name][1] != dark_value:
        raise SystemExit(f"token clash {name}")
    TOKENS[name] = (light_literal, dark_value)
    return f"var({name})"

COLOR_RE = re.compile(r"#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3,4}\b|rgba?\([^)]*\)|var\(--[a-z0-9-]+\)")

def parse_color(tok):
    """→ (rgb, alpha, light_literal, key) ya None"""
    if tok.startswith("var("):
        v = tok[4:-1]
        if v in SKIP_VARS or v not in VARS:
            return None
        rgb, a = parse_hex(VARS[v])
        return rgb, a, tok, v.lstrip("-")
    if tok.startswith("#"):
        rgb, a = parse_hex(tok)
        return rgb, a, tok, tok.lstrip("#").lower()
    nums = re.findall(r"[\d.]+%?", tok)
    if len(nums) < 3:
        return None
    try:
        r, g, b = (int(float(n)) for n in nums[:3])
        a = float(nums[3]) if len(nums) > 3 else 1.0
    except ValueError:
        return None
    key = "%02x%02x%02x" % (r, g, b) + ("a%03d" % round(a * 100) if len(nums) > 3 else "")
    return (r, g, b), a, tok, key

TEXT_PROPS = {"color", "fill", "stroke", "caret-color", "text-decoration-color", "outline-color", "accent-color", "-webkit-text-stroke-color", "column-rule-color"}
BG_PROPS = {"background", "background-color", "background-image"}
BORDER_PREFIX = ("border", "outline")

def lum(rgb):
    return to_oklch(*rgb)[0]

def convert(prop, tok, block_has_accent_bg, block_has_dark_bg):
    c = parse_color(tok)
    if not c:
        return tok
    rgb, a, light, key = c
    L = lum(rgb)
    is_fg_rgb = rgb in ((10, 26, 18), (5, 13, 9))
    is_white = rgb == (255, 255, 255)

    if prop in TEXT_PROPS:
        if L >= 0.6:
            return tok  # halka text = dark section / ink ke upar — dark mode mein bhi waisa hi
        if block_has_accent_bg or block_has_dark_bg:
            return tok  # lime/mango button ya dark band pe gehra text — waisa hi
        if a < 1:
            d = dark_text(rgb) if not is_fg_rgb else (245, 241, 232)
            return token("tx", light, f"rgba({d[0]}, {d[1]}, {d[2]}, {min(1, round(a * 1.08, 3))})", key)
        return token("tx", light, hx(dark_text(rgb)), key)

    if prop in BG_PROPS:
        if a < 1:
            if is_fg_rgb and a <= 0.22:
                return token("fl", light, f"rgba(245, 241, 232, {round(a * 1.1, 3)})", key)
            if min(rgb) >= 235 and a >= 0.4:  # safed/ivory shisha (sticky bar, chip)
                return token("gl", light, f"rgba(22, 30, 25, {a})", key)
            return tok  # scrim / photo overlay
        if L >= 0.5:
            if is_accent(rgb):
                return tok
            return token("sf", light, hx(dark_surface(rgb)), key)
        return token("ik", light, hx(dark_ink(rgb)), key)

    if prop.startswith(BORDER_PREFIX):
        if a < 1:
            if is_fg_rgb:
                return token("ln", light, f"rgba(245, 241, 232, {min(0.4, round(a * 1.25, 3))})", key)
            return tok
        if L >= 0.5:
            if is_accent(rgb):
                return tok
            d = dark_surface(rgb)
            Ld, C, H = to_oklch(*d)
            return token("bd", light, hx(from_oklch(Ld + 0.08, C, H)), key)
        return token("bt", light, hx(dark_text(rgb)), key)

    if prop == "box-shadow":
        # sirf 0-blur wali (asal mein border jaisi) badlo; asli parchhaai dark mein bhi gehri hi theek
        return tok
    return tok

def split_top(value, sep=","):
    out, depth, cur = [], 0, ""
    for ch in value:
        if ch == "(":
            depth += 1
        elif ch == ")":
            depth -= 1
        if ch == sep and depth == 0:
            out.append(cur); cur = ""
        else:
            cur += ch
    out.append(cur)
    return out

def convert_shadow(value):
    parts = split_top(value)
    res = []
    for p in parts:
        m = COLOR_RE.search(p)
        lens = re.findall(r"-?[\d.]+(?:px|rem|em)?", COLOR_RE.sub("", p))
        if m and len(lens) >= 3 and float(re.sub(r"[a-z]+", "", lens[2]) or 0) == 0:
            c = parse_color(m.group(0))
            if c and c[0] in ((10, 26, 18), (5, 13, 9)) and c[1] <= 0.2:
                rgb, a, light, key = c
                p = p.replace(m.group(0), token("ln", light, f"rgba(245, 241, 232, {min(0.4, round(a * 1.25, 3))})", key))
            elif c and c[1] == 1 and lum(c[0]) >= 0.5 and not is_accent(c[0]):
                rgb, a, light, key = c
                p = p.replace(m.group(0), token("sf", light, hx(dark_surface(rgb)), key))
            elif c and c[1] == 1 and lum(c[0]) < 0.5:
                rgb, a, light, key = c
                p = p.replace(m.group(0), token("bt", light, hx(dark_text(rgb)), key))
        res.append(p)
    return ",".join(res)

DECL_RE = re.compile(r"(^|;|\{|\x00)(\s*)([a-zA-Z-]+)(\s*:\s*)([^;{}]+)")

def accent_or_dark(block):
    acc, dark = False, False
    for m in re.finditer(r"(?:^|;|\s)(background(?:-color)?)\s*:\s*([^;]+)", block):
        for t in COLOR_RE.findall(m.group(2)):
            c = parse_color(t) if not t.startswith("var(--lime") else ((198, 243, 107), 1, t, "")
            if t.startswith("var(--mango"):
                c = ((246, 185, 65), 1, t, "")
            if t.startswith("var(--gold"):
                c = ((243, 215, 154), 1, t, "")
            if t.startswith("var(--leaf"):
                c = ((79, 138, 91), 1, t, "")
            if not c:
                continue
            rgb, a = c[0], c[1]
            if a < 0.5:
                continue
            if is_accent(rgb) or (to_oklch(*rgb)[1] >= 0.08 and lum(rgb) >= 0.45):
                acc = True
            elif lum(rgb) < 0.5:
                dark = True
    return acc, dark

def process_block(block):
    acc, dark = accent_or_dark(block)
    def rep(m):
        pre, ws, prop, colon, val = m.groups()
        p = prop.lower()
        if p == "box-shadow":
            nv = convert_shadow(val)
        elif p in TEXT_PROPS or p in BG_PROPS or p.startswith(BORDER_PREFIX):
            nv = COLOR_RE.sub(lambda mm: convert(p, mm.group(0), acc, dark), val)
        else:
            nv = val
        return f"{pre}{ws}{prop}{colon}{nv}"
    return DECL_RE.sub(rep, block)

def process(css):
    # sirf innermost {...} (asli rule body) — @media ke andar wale bhi
    out, i = [], 0
    pat = re.compile(r"\{([^{}]*)\}")
    def r(m):
        return "{" + process_block(m.group(1)) + "}"
    # comments ko placeholder se bachao (unke andar ke { } aur rang na chhede jaayein)
    saved = []
    def keep(m):
        saved.append(m.group(0))
        return f"\x00{len(saved) - 1}\x00"
    body = re.sub(r"/\*.*?\*/", keep, css, flags=re.S)
    body = pat.sub(r, body)
    return re.sub(r"\x00(\d+)\x00", lambda m: saved[int(m.group(1))], body)

if __name__ == "__main__":
    out_path, files = sys.argv[1], sys.argv[2:]
    changed = 0
    for f in files:
        src = open(f).read()
        new = process(src)
        if new != src:
            open(f, "w").write(new)
            changed += 1
    json.dump(TOKENS, open(out_path + ".json", "w"), indent=0)
    print("files changed", changed, "tokens", len(TOKENS))
