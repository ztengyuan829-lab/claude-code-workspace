#!/usr/bin/env python3
"""「My 2026」リールを書き出す（1080x1920 / 30fps / 音なし。曲は Instagram で付ける）

  pip install pillow numpy   （ほかに ffmpeg が必要）
  python3 tools/reel/make_reel.py 出力.mp4            動画
  python3 tools/reel/make_reel.py --still 3.2 絵.png   その秒の1コマだけ

写真の差し替えは下の PHOTOS / SHOW を直すだけ。子どもの顔は blur で必ずぼかす。
"""
import io, math, random, re, subprocess, sys, urllib.request
from functools import lru_cache
from pathlib import Path
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parents[2]
W, H, FPS = 1080, 1920, 30
BEAT = 60 / 126                      # 126BPM。写真は2拍ごとに切り替わる

OK, BT = "okaeri/media/", "media/"
# 使う範囲 crop=(左,上,右,下) と、ぼかす範囲 blur=[(左,上,右,下)...]。どちらも元写真のピクセル
PHOTOS = {
    "evening":  (OK + "table-evening.jpg", (0, 0, 1300, 1350), []),   # 右端の大人の顔は入れない
    "evekids":  (OK + "table-evening.jpg", (100, 780, 820, 1330), []),
    "lamp":     (OK + "table-evening.jpg", (760, 480, 1290, 800), []),
    "scarf":    (OK + "table-evening.jpg", (800, 760, 1290, 1340), []),
    "bento":    (OK + "bento.jpg", None, []),
    "bento2":   (OK + "bento.jpg", (520, 380, 1040, 860), []),
    "bento3":   (OK + "bento.jpg", (700, 480, 1500, 1160), []),
    "noon":     (OK + "table-afternoon.jpg", None, [(545, 995, 650, 1075)]),
    "noonserve":(OK + "table-afternoon.jpg", (0, 420, 460, 1000), []),
    "noonlight":(OK + "table-afternoon.jpg", (560, 60, 1100, 640), []),
    "toys":     (OK + "table-afternoon.jpg", (380, 960, 860, 1320), [(545, 995, 650, 1075)]),
    "curry":    (OK + "kitchen.mp4@6.2", None, []),
    "curry2":   (OK + "kitchen.mp4@2.6", (0, 380, 960, 1300), []),
    "curry3":   (OK + "kitchen.mp4@7.5", (0, 640, 960, 1300), []),
    "feet":     (BT + "foster-feet.jpg", None, []),
    "feet2":    (BT + "foster-feet.jpg", (250, 380, 1450, 1000), []),
    "play":     (BT + "play.jpg", None, []),
    "play2":    (BT + "play.jpg", (560, 340, 1340, 1040), []),
    "blocks":   (BT + "play.jpg", (420, 800, 1300, 1160), []),
    "naomi":    (OK + "hero-naomi.jpg", None, []),
    "naomi2":   (OK + "naomi.jpg", None, []),
}
# 全画面で見せる順。(写真, 横の中心 0-1, 縦の中心 0-1)。video は動画のまま流す
SHOW = [("evening", .36, .5), ("bento", .62, .5), ("video:" + OK + "kitchen.mp4@5.0", .5, .5),
        ("noon", .42, .5), ("feet", .64, .5), ("play", .54, .5), ("naomi", .5, .45)]
END = ("2026年も、", "ありがとうございました", "おかえりの食卓  ・  Bloom Terra", "藤原 直美")

T_FLY, T_ZOOM, T_SHOW = 6.4 * BEAT, 8 * BEAT, 9.5 * BEAT
T_END = T_SHOW + 2 * BEAT * len(SHOW)
DUR = T_END + 5.5 * BEAT

# ---------------------------------------------------------------- 素材
@lru_cache(None)
def font(spec, size):
    fam, text = spec
    c = Path.home() / ".cache/reel-fonts"; c.mkdir(parents=True, exist_ok=True)
    f = c / (re.sub(r"\W+", "_", fam) + ".ttf")
    if not f.exists():
        css = urllib.request.urlopen(urllib.request.Request(
            f"https://fonts.googleapis.com/css2?family={fam}", headers={"User-Agent": "curl"})).read().decode()
        f.write_bytes(urllib.request.urlopen(re.search(r"https://[^)]+", css)[0]).read())
    return ImageFont.truetype(str(f), size)

NUM, MY = ("Poppins:wght@900", ""), ("Poppins:wght@600", "")
SERIF, JP = ("Cinzel:wght@600", ""), ("Zen+Maru+Gothic:wght@700", "")

def grab(path, t):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(t), "-i", str(ROOT / path), "-frames:v", "1",
                          "-f", "image2pipe", "-c:v", "png", "-"], capture_output=True, check=True).stdout
    return Image.open(io.BytesIO(raw)).convert("RGB")

@lru_cache(None)
def photo(key):
    path, crop, blur = PHOTOS[key]
    if "@" in path:
        p, t = path.split("@"); im = grab(p, t)
    else:
        im = ImageOps.exif_transpose(Image.open(ROOT / path)).convert("RGB")
    for b in blur:                   # 縁をなじませた楕円でぼかす
        m = Image.new("L", im.size); ImageDraw.Draw(m).ellipse(b, fill=255)
        im = Image.composite(im.filter(ImageFilter.GaussianBlur(16)), im, m.filter(ImageFilter.GaussianBlur(5)))
    return im.crop(crop) if crop else im

@lru_cache(None)
def clip(path, t0):
    n = int(2 * BEAT * FPS) + 8
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(t0), "-i", str(ROOT / path), "-vf",
                          f"fps={FPS},scale=960:1706", "-frames:v", str(n), "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, 1706, 960, 3)

def clamp(x, a=0., b=1.): return max(a, min(b, x))
def ease_io(x): return x * x * (3 - 2 * x)
def ease_out(x): return 1 - (1 - x) ** 3

# ---------------------------------------------------------------- 数字とマス目
Q = 4                                # ズームに耐えるよう4倍で持つ
NX, NY, NW = 40, 640, 1000           # 数字の左・上・幅（画面座標）
def _digits():
    f = font(NUM, 1600)
    glyphs, x = [], 0
    for ch in "2026":
        b = f.getbbox(ch); glyphs.append((ch, x - b[0])); x += b[2] - b[0] + 36
    b = f.getbbox("2026")
    m = Image.new("L", (x - 36, b[3] - b[1])); d = ImageDraw.Draw(m)
    for ch, gx in glyphs: d.text((gx, -b[1]), ch, font=f, fill=255)
    return m.resize((NW * Q, round(m.height * NW * Q / m.width)), Image.LANCZOS)
_raw = _digits()
NH = _raw.height // Q
PAD = 12
MASK = Image.new("L", ((NW + 2 * PAD) * Q, (NH + 2 * PAD) * Q)); MASK.paste(_raw, (PAD * Q, PAD * Q))
def _grow(m, r):                     # 太らせて縁取りを作る（ぼかして閾値）
    a = np.asarray(m.filter(ImageFilter.GaussianBlur(r * .9)), float)
    return Image.fromarray(np.clip((a - 14) * 12, 0, 255).astype(np.uint8))
OUTLINE = ImageChops.subtract(ImageChops.lighter(_grow(MASK, 5 * Q), MASK), MASK)

COLS = 12; CELL = NW / COLS; ROWS = math.ceil(NH / CELL)
random.seed(2026)
def _cells():
    a = np.asarray(_raw) > 128; out = []
    for r in range(ROWS):
        for c in range(COLS):
            s = a[int(r*CELL*Q):int((r+1)*CELL*Q), int(c*CELL*Q):int((c+1)*CELL*Q)]
            cov = s.sum() / (CELL * Q) ** 2
            if cov > .015: out.append([c, r, cov, None])
    return out
CELLS = _cells()
TARGET = max(CELLS, key=lambda k: k[2] - .03 * math.hypot(k[0] - 5.5, k[1] - ROWS / 2 + .5))
for k in CELLS:                      # 隣と同じ写真にならないように配る
    src = lambda key: PHOTOS[key][0].split("@")[0]
    near = [n[3] for n in CELLS if n[3] and max(abs(n[0]-k[0]), abs(n[1]-k[1])) <= 1]
    used = lambda key: sum(n[3] == key for n in CELLS)
    k[3] = min(PHOTOS, key=lambda p: (p in near) * 9 + sum(src(p) == src(n) for n in near) * .8 + used(p) + random.random())
TARGET[3] = SHOW[0][0]

@lru_cache(None)
def tile(key, s):
    f = {"naomi": (.55, .12), "evening": (.3, .8), "noon": (.5, .7)}.get(key, (.5, .5))
    return ImageOps.fit(photo(key), (s, s), Image.LANCZOS, centering=f)

@lru_cache(None)
def card(key):
    im = photo(key).copy(); im.thumbnail((300, 300), Image.LANCZOS); return im.convert("RGBA")

# 飛ぶ順番と、最初に散らばっている場所（上と下の山）
FLY = []
order = CELLS[:]; random.shuffle(order)
for i, k in enumerate(order):
    top = i % 5 < 2
    x = ((i * .618) % 1) * 1120 - 20
    y = random.uniform(-40, 270) if top else random.uniform(1230, 1900)
    FLY.append(dict(cell=k, x=x, y=y, rot=random.uniform(-16, 16), t0=.12 + (T_FLY - .9) * (i / len(order)) ** .9))

@lru_cache(None)
def mosaic(landed):
    s = math.ceil(CELL * Q); im = Image.new("RGB", MASK.size)
    for i in landed:
        c, r, _, key = FLY[i]["cell"]
        im.paste(tile(key, s), (round((PAD + c * CELL) * Q), round((PAD + r * CELL) * Q)))
    out = Image.composite(im, Image.new("RGB", MASK.size), MASK)
    out.paste((255, 255, 255), (0, 0), OUTLINE)
    return out
ALL = tuple(range(len(FLY)))
@lru_cache(4)
def mosaic_small(landed):
    return mosaic.__wrapped__(landed).resize((NW + 2 * PAD, NH + 2 * PAD), Image.LANCZOS)

# ---------------------------------------------------------------- 場面（どれも時刻 t だけで絵が決まる）
def draw_my(im, dy=0, alpha=1.):
    ImageDraw.Draw(im).text((NX + 6, NY - 72 + dy), "My", font=font(MY, 150), fill=(int(255 * alpha),) * 3, anchor="ls")

FT = .62                             # 1枚が飛ぶ秒数
def scene_fly(t):
    im = Image.new("RGB", (W, H))
    landed = tuple(i for i, f in enumerate(FLY) if t >= f["t0"] + FT)
    im.paste(mosaic_small(landed), (NX - PAD, NY - PAD))
    draw_my(im)
    wait = [f for f in FLY if t < f["t0"]]
    air = sorted((f for f in FLY if f["t0"] <= t < f["t0"] + FT), key=lambda f: -f["t0"])
    for f in wait[::-1] + air:
        c, r, _, key = f["cell"]; p = ease_io(clamp((t - f["t0"]) / FT))
        base = card(key); bw, bh = base.size
        q = clamp((p - .55) / .45)   # 着く直前に正方形へ
        w, h = bw + (CELL - bw) * p, bh + (CELL - bh) * p
        src = base if q == 0 else Image.blend(base.resize((bw, bh)), tile(key, 300).convert("RGBA").resize((bw, bh)), q)
        e = src.resize((max(2, round(w)), max(2, round(h))), Image.LANCZOS)
        e = e.rotate(f["rot"] * (1 - p) + math.sin(t * 2.2 + f["x"]) * 1.6 * (1 - p), Image.BICUBIC, expand=True)
        cx = f["x"] + (NX + (c + .5) * CELL - f["x"]) * p
        cy = f["y"] + (NY + (r + .5) * CELL - f["y"]) * p - math.sin(p * math.pi) * 60
        im.paste(e, (round(cx - e.width / 2), round(cy - e.height / 2)), e)
    return im

def scene_hold(t):
    im = Image.new("RGB", (W, H)); p = (t - T_FLY) / (T_ZOOM - T_FLY)
    z = 1 + .05 * math.sin(clamp(p * 1.6) * math.pi)   # そろった瞬間に、ぽんと弾む
    m = mosaic_small(ALL)
    if abs(z - 1) > .001: m = mosaic(ALL).resize((round(m.width * z), round(m.height * z)), Image.LANCZOS)
    im.paste(m, (round(W / 2 - m.width / 2), round(NY + NH / 2 - m.height / 2)))
    draw_my(im)
    return im

def cover(src, fx, fy, z):
    w, h = src.size; s = max(W / w, H / h) * z; cw, ch = W / s, H / s
    x, y = clamp(fx * w - cw / 2, 0, w - cw), clamp(fy * h - ch / 2, 0, h - ch)
    return src.resize((W, H), Image.BICUBIC, box=(x, y, x + cw, y + ch))

def show_img(i, u):
    key, fx, fy = SHOW[i]; z = 1.02 + .07 * ease_out(u)
    if key.startswith("video:"):
        p, t0 = key[6:].split("@"); fr = clip(p, float(t0))
        src = Image.fromarray(fr[min(int(u * 2 * BEAT * FPS + 1e-6), len(fr) - 1)]); z = 1.0
    else: src = photo(key)
    return cover(src, fx, fy, z)

@lru_cache(None)
def label():
    l = Image.new("L", (W, H)); ImageDraw.Draw(l).text((W / 2, 860), "2026", font=font(SERIF, 200), fill=255, anchor="mm")
    return l, l.filter(ImageFilter.GaussianBlur(16)).point(lambda v: int(v * .6))

def scene_zoom(t):
    p = clamp((t - T_ZOOM) / (T_SHOW - T_ZOOM)); e = p ** 2.2
    z = math.exp(math.log(22) * e)
    tx, ty = NX + (TARGET[0] + .5) * CELL, NY + (TARGET[1] + .5) * CELL
    k = min(1, e * 2.2); sx, sy = tx + (W / 2 - tx) * k, ty + (H / 2 - ty) * k   # 目標のマスを画面中央へ
    M = mosaic(ALL)
    # 画面 → モザイクの逆変換
    im = M.transform((W, H), Image.AFFINE, (Q / z, 0, (tx - NX + PAD - sx / z) * Q, 0, Q / z, (ty - NY + PAD - sy / z) * Q), Image.BICUBIC)
    if z < 1.6: draw_my(im, alpha=clamp(1 - (z - 1) / .6), dy=-(z - 1) * 260)
    if p > .72: im = Image.blend(im, show_img(0, 0), ease_io((p - .72) / .28))
    return im

def scene_show(t):
    x = (t - T_SHOW) / (2 * BEAT); i = min(int(x + 1e-6), len(SHOW) - 1); u = clamp(x - i)
    im = show_img(i, u); l, sh = label()
    im.paste((25, 15, 8), (0, 0), sh); im.paste((255, 255, 255), (0, 0), l)
    return im

def scene_end(t):
    u = t - T_END
    im = Image.new("RGB", (W, H)); im.paste(mosaic_small(ALL), (NX - PAD, NY - PAD)); draw_my(im)
    y = NY + NH + 150
    for i, (txt, size, gap, col) in enumerate(((END[0], 68, 100, (255, 255, 255)), (END[1], 68, 150, (255, 255, 255)),
                                               (END[2], 40, 66, (243, 214, 174)), (END[3], 40, 0, (243, 214, 174)))):
        a = ease_out(clamp((u - .25 - (.5 if i > 1 else i * .12)) / .5))
        l = Image.new("L", (W, 120)); ImageDraw.Draw(l).text((W / 2, 60), txt, font=font(JP, size), fill=int(255 * a), anchor="mm")
        im.paste(col, (0, round(y - 60 + 24 * (1 - a))), l); y += gap
    if u < .2: im = Image.blend(show_img(len(SHOW) - 1, 1), im, ease_io(u / .2))
    return im

def render(t):
    for end, fn in ((T_FLY, scene_fly), (T_ZOOM, scene_hold), (T_SHOW, scene_zoom), (T_END, scene_show)):
        if t < end - 1e-6: return fn(t)
    return scene_end(t)

if __name__ == "__main__":
    if len(sys.argv) == 4 and sys.argv[1] == "--still":
        render(float(sys.argv[2])).save(sys.argv[3]); sys.exit()
    if len(sys.argv) != 2: sys.exit(__doc__)
    n = round(DUR * FPS)
    ff = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                           "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-shortest", "-vf", "scale=out_color_matrix=bt709:out_range=tv",
                           "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-pix_fmt", "yuv420p", "-colorspace", "bt709",
                           "-color_primaries", "bt709", "-color_trc", "bt709", "-c:a", "aac", "-movflags", "+faststart", sys.argv[1]], stdin=subprocess.PIPE)
    for i in range(n): ff.stdin.write(render(i / FPS).tobytes())
    ff.stdin.close()
    if ff.wait(): sys.exit("ffmpeg が失敗しました")
    print(f"{sys.argv[1]}  {n}コマ  {n / FPS:.1f}秒")
