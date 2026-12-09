"""Đưa tranh lá bài vẽ bằng Gemini vào web (Tarot Hoa).

Cách dùng:  python tools/tarot-gemini.py
  · đọc mọi ảnh trong tarot-gemini/ (tên file: "la-05.png", "2 gậy.png", "the fool.png", "vua tiền.png"…)
  · xoá dấu ✦ của Gemini ở góc dưới bên phải (vá bằng phần đối xứng bên trái)
  · thay khung viền bằng khung sạch của lá The Fool (Gemini vẽ càng về sau khung càng mờ / vỡ / lệch cỡ):
    chỉ giữ tranh bên trong ô vòm của mỗi lá, ghép vào khung của The Fool → 78 lá cùng một khung
  · đo ô tên (và ô số trên đầu nếu có), thu về 600×1000 → tarot-la/la-NN.webp
  · ghi vị trí ô tên / ô số (khung 120×200) vào bảng ART trong tarot.js
  Sau đó: tăng số v= của zodiac.js trong index.html, rồi commit + push.
Cần: pip install pillow numpy
"""
import json, re, sys, unicodedata
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / "tarot-gemini", ROOT / "tarot-la"
W, H = 600, 1000

MAJOR_EN = ["the fool", "the magician", "the high priestess", "the empress", "the emperor", "the hierophant", "the lovers",
            "the chariot", "strength", "the hermit", "wheel of fortune", "justice", "the hanged man", "death", "temperance",
            "the devil", "the tower", "the star", "the moon", "the sun", "judgement", "the world"]
MAJOR_VN = ["ke kho", "nha ao thuat", "nu tu te", "hoang hau", "hoang de", "giao hoang", "tinh nhan", "co xe", "suc manh", "an si",
            "banh xe so phan", "cong ly", "nguoi treo nguoc", "su chuyen hoa", "tiet che", "ac quy", "toa thap", "ngoi sao",
            "mat trang", "mat troi", "phan xet", "the gioi"]
ALIAS = {"banh xe van menh": 10, "banh xe": 10, "wheel": 10, "the gian": 21, "chuyen hoa": 13, "temperance": 14}
SUITS = ["gay", "coc", "kiem", "tien"]
RANKS = {"at": 0, "1": 0, **{str(n): n - 1 for n in range(2, 11)}, "thi dong": 10, "tieu dong": 10, "hiep si": 11, "hoang hau": 12, "vua": 13, "hoang de": 13}


def plain(s):
    s = unicodedata.normalize("NFD", s.lower()).replace("đ", "d")
    return re.sub(r"\s+", " ", "".join(c for c in s if unicodedata.category(c) != "Mn")).strip()


def index_of(name):
    s = plain(Path(name).stem)
    if m := re.fullmatch(r"la[- _]?(\d{1,2})", s): return int(m.group(1))
    for suit_i, suit in enumerate(SUITS):                       # "2 gậy", "hoàng hậu cốc", "vua tiền"
        if s.endswith(" " + suit):
            rank = s[: -len(suit) - 1].strip()
            if rank in RANKS: return 22 + suit_i * 14 + RANKS[rank]
    if s in MAJOR_EN: return MAJOR_EN.index(s)
    if s in MAJOR_VN: return MAJOR_VN.index(s)
    if s in ALIAS: return ALIAS[s]
    t = s.replace(" ", "")                                              # "tietche", "matroi"…: compare without spaces too
    hits = [i for i, n in enumerate(MAJOR_VN + MAJOR_EN) if s in n or t in n.replace(" ", "")]   # short names: "tư tế", "fool"
    if len({i % 22 for i in hits}) == 1: return hits[0] % 22
    return None


SPARKLE_SPOTS = [(.845, .905), (.925, .955)]   # where Gemini puts its ✦ (fraction of width, height)


def remove_sparkle(im, spot):
    """If Gemini's ✦ (a small blob whiter than the paper around it) is at this spot, cover it with the mirrored left side."""
    from PIL import ImageFilter
    a = np.asarray(im).astype(int); h, w, _ = a.shape
    R = int(w * .045); cx, cy = int(w * spot[0]), int(h * spot[1])
    x0, y0, x1, y1 = cx - R, cy - R, min(w, cx + R), min(h, cy + R)
    reg = a[y0:y1, x0:x1]; lum = reg.mean(2)
    loc = np.asarray(Image.fromarray(lum.astype(np.uint8)).filter(ImageFilter.BoxBlur(max(6, R // 2)))).astype(int)
    mask = (lum > loc + 6) & (reg.min(2) > 200) & (reg.max(2) - reg.min(2) < 40)
    ys, xs = np.nonzero(mask)
    if len(xs) < R * R * .02: return im, None
    pad = max(4, w // 120)
    bx0, bx1 = x0 + xs.min() - pad, min(w, x0 + xs.max() + pad)
    by0, by1 = y0 + ys.min() - pad, min(h, y0 + ys.max() + pad)
    patch = im.crop((w - bx1, by0, w - bx0, by1)).transpose(Image.FLIP_LEFT_RIGHT)
    im = im.copy(); im.paste(patch, (bx0, by0))
    return im, (float(round(bx0 / w, 3)), float(round(by0 / h, 3)))


def remove_sparkles(im):
    spots = []
    for where in SPARKLE_SPOTS:
        im, spot = remove_sparkle(im, where)
        if spot: spots.append(spot)
    return im, spots


def to_3x5(im):
    """Gemini sometimes ignores 3:5 and gives 2:3 (832×1248). Stretching that straight to 3:5 makes flowers 11% taller,
    so: stretch the picture only half way, and make up the rest by widening the plain paper margin above and below."""
    w, h = im.size
    target = round(w * 5 / 3)
    if h >= target - 4: return im
    body = h + (target - h) // 2                                 # picture stretched half way
    pad = target - body; top = pad // 2; bot = pad - top
    im = im.resize((w, body), Image.LANCZOS)
    k = max(4, round(body * .012))                               # a thin strip of paper at the very edge, surely blank
    out = Image.new("RGB", (w, target))
    out.paste(im.crop((0, 0, w, k)).resize((w, k + top), Image.LANCZOS), (0, 0))
    out.paste(im, (0, top))
    out.paste(im.crop((0, body - k, w, body)).resize((w, k + bot), Image.LANCZOS), (0, top + body - k))
    out.paste(im.crop((0, k, w, body - k)), (0, top + k))         # keep the picture itself on top of the seams
    return out


FW, FH = 1200, 2000                                             # working size for the frame swap


def _lines(lum, axis, a, b):
    """share of positions along a band where the brightness jumps: ≈1 on a long straight line of the frame"""
    g = np.abs(np.diff(lum[a:b], axis=1)) if axis == "x" else np.abs(np.diff(lum[:, a:b], axis=0))
    return (g > 18).mean(0 if axis == "x" else 1)


def window(im):
    """the rounded-arch picture window of a FW×FH card → (left, right, arch top, bottom) of its gold line, and a fit score"""
    a = np.asarray(im).astype(float); lum = a.mean(2)
    px = _lines(lum, "x", 800, 1400)
    L = [x for x in range(130, 200) if px[x] > .55]; R = [x for x in range(FW - 200, FW - 130) if px[x] > .55]   # near where the
    py = _lines(lum, "y", 450, 750)                                                                                # line always is, so a
    B = [y for y in range(1570, 1720) if py[y] > .55]                                                              # stem in the picture can't win
    if not (L and R and B): return None
    x0, x1, yb = max(L), min(R), min(B)
    gy, gx = np.gradient(lum); g = np.hypot(gx, gy)               # the arch: best half circle of radius (x1-x0)/2
    cx, r = (x0 + x1) / 2, (x1 - x0) / 2; th = np.radians(np.linspace(25, 155, 240))
    best = (0, None)
    for yt in range(150, 360):
        xs = (cx + r * np.cos(th)).astype(int); ys = (yt + r - r * np.sin(th)).astype(int)
        s = (g[ys, xs] > 10).mean()
        if s > best[0]: best = (s, yt)
    return (x0, x1, best[1], yb), best[0]


def _warp(im, g, G):
    """move window g onto window G: the arch keeps its round shape, the straight part stretches to fit"""
    x0, x1, yt, yb = g; X0, X1, Yt, Yb = G
    r, R = (x1 - x0) / 2, (X1 - X0) / 2; s = R / r; pad = 30
    out = Image.new("RGB", (FW, FH)); w = round((x1 - x0 + 2 * pad) * s)
    arch = im.crop((x0 - pad, yt - pad, x1 + pad, round(yt + r)))
    out.paste(arch.resize((w, round((r + pad) * s)), Image.LANCZOS), (round(X0 - pad * s), round(Yt - pad * s)))
    body = im.crop((x0 - pad, round(yt + r), x1 + pad, yb + pad))
    out.paste(body.resize((w, round(Yb + pad * s - (Yt + R))), Image.LANCZOS), (round(X0 - pad * s), round(Yt + R)))
    return out


class Frame:
    """the clean frame of The Fool; every other card keeps only its own picture and gets this frame"""
    IN_SRC, IN_DST = 15, 7                                        # px inside the gold line: skip the card's own line / stop at the master's

    def __init__(self, im):
        self.im = im.resize((FW, FH), Image.LANCZOS)
        w = window(self.im)
        if not w: raise SystemExit("! không đo được ô vòm của lá The Fool")
        self.G = w[0]; X0, X1, Yt, Yb = self.G; d = self.IN_DST; R = (X1 - X0) / 2
        m = Image.new("L", (FW, FH), 0); dr = ImageDraw.Draw(m)
        dr.ellipse((X0 + d, Yt + d, X1 - d, Yt + 2 * R - d), fill=255); dr.rectangle((X0 + d, Yt + R, X1 - d, Yb - d), fill=255)
        self.mask = m.filter(ImageFilter.GaussianBlur(1.5))

    def apply(self, im):
        im = im.resize((FW, FH), Image.LANCZOS); w = window(im)
        if not w or w[1] < .5 or abs((w[0][1] - w[0][0]) - (self.G[1] - self.G[0])) > 40: return None, w
        e, d = self.IN_SRC, self.IN_DST; (x0, x1, yt, yb), (X0, X1, Yt, Yb) = w[0], self.G
        pic = _warp(im, (x0 + e, x1 - e, yt + e, yb - e), (X0 + d, X1 - d, Yt + d, Yb - d))
        out = self.im.copy(); out.paste(pic, (0, 0), self.mask); return out, w


def name_box(im):
    """The empty name box near the bottom: two gold lines above/below a plain paper band."""
    a = np.asarray(im.resize((W, H))).astype(int); lum = a.mean(2)
    mid = lum[:, int(W * .3):int(W * .7)]
    m, sd = mid.mean(1), mid.std(1)
    paper = (m > np.percentile(m[int(H * .7):], 60)) & (sd < 8)
    best = None; y = int(H * .72)
    while y < int(H * .98):                                      # the longest run of plain paper rows
        if paper[y]:
            s = y
            while y < H and paper[y]: y += 1
            if not best or y - s > best[1] - best[0]: best = (s, y)
        y += 1
    if not best: return None
    yt, yb = best
    row = lum[(yt + yb) // 2]; base = np.median(row[int(W * .3):int(W * .7)])
    dark = [x for x in range(W) if row[x] < base - 40]
    xl = max([x for x in dark if x < W * .3], default=int(W * .1)); xr = min([x for x in dark if x > W * .7], default=int(W * .9))
    f = lambda v, n: round(v / n * (120 if n == W else 200), 1)
    return [f(xl + 1, W), f(yt, H), round((xr - xl - 1) / W * 120, 1), round((yb - yt) / H * 200, 1)]


def plaque(im):
    """Majors: an empty oval/rounded plaque at the top centre → its centre (x, y) and width, in the 120×200 frame."""
    a = np.asarray(im.resize((W, H))).astype(int); lum = a.mean(2)
    best = None
    for y in range(int(H * .02), int(H * .12)):
        row = lum[y]; c = row[W // 2]
        if c < np.median(row) - 5 or a[y, W // 2].min() < 200: continue
        xl = W // 2
        while xl > W * .25 and abs(row[xl] - c) < 25: xl -= 1
        xr = W // 2
        while xr < W * .75 and abs(row[xr] - c) < 25: xr += 1
        if xr - xl > W * .3: continue                             # a wide plain band is the frame's paper, not a plaque
        if W * .25 < xl and xr < W * .75 and (not best or xr - xl > best[2] - best[1]): best = (y, xl, xr)
    if not best: return None
    y, xl, xr = best
    col = lum[:, W // 2]; c = col[y]
    yt = y
    while yt > 0 and abs(col[yt] - c) < 25: yt -= 1
    yb = y
    while yb < H * .15 and abs(col[yb] - c) < 25: yb += 1
    return [60.0, round((yt + yb) / 2 / H * 200, 1), round((xr - xl) / W * 120, 1)]


def main():
    files = sorted(p for p in SRC.glob("*") if p.suffix.lower() in (".png", ".jpg", ".jpeg", ".webp"))
    art = {}
    master = next((p for p in files if index_of(p.name) == 0), None)
    frame = None
    if master:
        fim, _ = remove_sparkles(Image.open(master).convert("RGB")); frame = Frame(to_3x5(fim))
    else: print("! không có ảnh The Fool trong tarot-gemini/ → giữ nguyên khung của từng lá")
    for p in files:
        i = index_of(p.name)
        if i is None: print(f"  ? bỏ qua {p.name}: không nhận ra là lá nào (đặt tên kiểu la-05.png)"); continue
        im = Image.open(p).convert("RGB")
        im, spot = remove_sparkles(im)
        im = to_3x5(im)
        note = ""
        if frame and i != 0:
            new, w = frame.apply(im)
            if new: im = new; note = "  khung chuẩn"
            else: note = f"  ! giữ khung cũ (không đo được ô vòm: {w})"
        box = name_box(im)
        entry = {"n": box}
        pl = plaque(im)                                          # majors always; minors only if Gemini drew one
        if pl: entry["p"] = pl
        im.resize((W, H), Image.LANCZOS).save(OUT / f"la-{i:02d}.webp", "WEBP", quality=80, method=6)
        art[i] = entry
        print(f"  ✓ {p.name} → la-{i:02d}.webp  ô tên {box}  {'ô số ' + str(entry.get('p')) if 'p' in entry else ''}  {'xoá ✦ ' + str(spot) if spot else '(không thấy ✦)'}{note}")
    js = ROOT / "tarot.js"; code = js.read_text(encoding="utf-8")
    m = re.search(r"^const ART=(\{.*\});$", code, re.M)
    if not m: print("! không tìm thấy dòng 'const ART=' trong tarot.js"); return
    merged = {int(k): v for k, v in json.loads(m.group(1)).items()}; merged.update(art)
    line = "const ART=" + json.dumps({str(k): merged[k] for k in sorted(merged)}, separators=(",", ":"), ensure_ascii=False) + ";"
    js.write_text(code[:m.start()] + line + code[m.end():], encoding="utf-8", newline="")
    print(f"\nĐã cập nhật bảng ART trong tarot.js ({len(merged)} lá vẽ riêng): " + ", ".join(f"la-{k:02d}" for k in sorted(merged)))


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main()
