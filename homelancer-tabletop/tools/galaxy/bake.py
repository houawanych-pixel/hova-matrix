# Homelancer tabletop: every star system's board picture (sky, clouds, sun, worlds, belt), baked from the digital
# game's own layout. Names, grid, lanes, gates and stations are drawn on top by the page, so print stays sharp.
# python3 bake.py <all.json> <digital folder> <out folder> [system ...]
import sys, os, json, math, ast, re, zlib
import numpy as np, cv2
A = json.load(open(sys.argv[1])); DIG = sys.argv[2]; OUT = sys.argv[3]; ONLY = sys.argv[4:]
B = 2000; Q = B / 10
cv2.setNumThreads(1)
SIZE = {'giant': .42, 'large': .3, 'medium': .22, 'small': .15}
def vec(s): return [float(v) for v in re.findall(r'-?\d+\.?\d*(?:e-?\d+)?', s)]
def cells(p): return p[0] / 1e5 + 6, p[2] / 1e5 + 6
def px(c): return (c[0] - 1) * Q, (c[1] - 1) * Q
def godot(s): return json.loads(re.sub(r'\((-?[\d][^()]*)\)', r'[\1]', s).replace("\\'", "'"))
def noise(n, seed, base=3, oct=6, gain=.55):
    r = np.random.default_rng(seed); o = np.zeros((n, n), np.float32); a = 1; t = 0
    for k in range(oct):
        o += cv2.resize(r.random((base * 2 ** k,) * 2, dtype=np.float32), (n, n), interpolation=cv2.INTER_CUBIC) * a; t += a; a *= gain
    return o / t
def blend(img, lay, alpha, x, y, add=False):   # paste a small float layer (rgb 0-255) with alpha 0-1, top left at x,y
    h, w = lay.shape[:2]; x, y = int(round(x)), int(round(y)); x0, y0, x1, y1 = max(0, x), max(0, y), min(B, x + w), min(B, y + h)
    if x1 <= x0 or y1 <= y0: return
    s = (slice(y0 - y, y1 - y), slice(x0 - x, x1 - x)); r = img[y0:y1, x0:x1]
    if add: r[:] = 255 - (255 - r) * (1 - np.clip(lay[s] * alpha[s][..., None], 0, 255) / 255)
    else: r += (lay[s] - r) * alpha[s][..., None]
TEX = {}
def tex(n):
    if n not in TEX: TEX[n] = cv2.cvtColor(cv2.imread(f'{DIG}/assets/worlds/{n}.jpg'), cv2.COLOR_BGR2RGB)
    return TEX[n]
def planet(img, p, sun):
    m = ast.literal_eval(p['map'].replace('(', '[').replace(')', ']')); name, tint, sat = m[0], np.array(m[1][:3]), m[2]
    x, y = px(p['at']); R = SIZE.get(p['size'], .2) * Q; n = int(R * 2.9); c = n / 2
    yy, xx = np.mgrid[0:n, 0:n].astype(np.float32); u, v = (xx + .5 - c) / R, (yy + .5 - c) / R; rr = np.hypot(u, v)
    z = np.sqrt(np.clip(1 - u * u - v * v, 0, 1)); tl = .35; v2 = v * math.cos(tl) - z * math.sin(tl); z2 = v * math.sin(tl) + z * math.cos(tl)
    T = tex(name); h, w = T.shape[:2]; roll = zlib.crc32(p['id'].encode()) % 1000 / 1000
    lon = np.arctan2(u, z2) / math.tau + roll; lat = np.arcsin(np.clip(v2, -1, 1)) / math.pi + .5
    s = cv2.remap(T, ((lon % 1) * (w - 1)).astype(np.float32), (lat * (h - 1)).astype(np.float32), cv2.INTER_LINEAR).astype(np.float32)
    g = s.mean(2, keepdims=True); s = np.clip((g + (s - g) * sat) * tint, 0, 255)
    dx, dy = sun[0] - x, sun[1] - y; L = math.hypot(dx, dy) or 1; l = np.array([dx / L * .72, dy / L * .72, .69])
    lam = np.clip(u * l[0] + v * l[1] + z * l[2], 0, 1); lit = .10 + 1.15 * lam ** .8
    air = {'earth': (110, 180, 255), 'venus': (255, 200, 130), 'mars': (240, 160, 110), 'europa': (160, 215, 255), 'pluto': (190, 215, 255), 'neptune': (110, 160, 255), 'titan': (240, 190, 110)}.get(name, (150, 195, 240))
    rim = np.clip(1 - z, 0, 1) ** 2.4 * (.25 + .9 * lam)
    out = np.clip(s * lit[..., None] + np.array(air) * rim[..., None] * .75, 0, 255)
    halo = np.clip(1 - (rr - 1) / .42, 0, 1) ** 2.6 * (rr > .97) * .5
    blend(img, np.broadcast_to(np.array(air, np.float32), (n, n, 3)), halo, x - c, y - c, True)
    if name == 'saturn':
        pass
    a = np.clip((1 - rr) * R + .5, 0, 1); blend(img, out, a, x - c, y - c)
def bake(k):
    a = A[k]; o = a['other']; seed = zlib.crc32(k.encode()); r = np.random.default_rng(seed)
    f = f'{DIG}/assets/skies/{k}.jpg'
    if not os.path.exists(f): f = f'{DIG}/assets/sky/{k}.jpg'
    s = cv2.cvtColor(cv2.imread(f), cv2.COLOR_BGR2RGB); h, w = s.shape[:2]; m = min(h, w); s = s[(h - m) // 2:(h + m) // 2, (w - m) // 2:(w + m) // 2]
    img = cv2.GaussianBlur(cv2.resize(s, (B, B), interpolation=cv2.INTER_CUBIC), (0, 0), 1).astype(np.float32) * .78
    e = np.minimum(np.arange(B), np.arange(B)[::-1]); e = np.minimum(e[:, None], e[None, :]); fd = np.clip(1 - e / (Q * .85), 0, 1) ** 1.6
    img += (np.array([4, 8, 20]) - img) * fd[..., None]
    for i, c in enumerate(godot(o.get('layout_clouds', '[]'))):
        x, y = px(cells(c['center'])); R = max(c['radius'] / 1e5 * Q, Q * .38); n = int(R * 3.2); col = np.array(c['color'][:3], np.float32) * 255
        nz = noise(n, seed + i); yy, xx = np.mgrid[0:n, 0:n]; d = np.hypot(xx - n / 2, yy - n / 2) / R; fall = np.clip(1 - (d - .55) / .95, 0, 1) ** 1.5
        rk = c.get('weather') == 'rocks'
        dens = (.25 + .75 * np.clip((nz - .3) / .4, 0, 1) ** 1.2) * fall; hi = np.clip((nz - .54) / .22, 0, 1) * fall
        rgb = col * (.5 + .6 * dens[..., None]) + (255 - col) * .3 * hi[..., None]
        blend(img, np.clip(rgb, 0, 255), np.clip(dens * (.5 if rk else .72) + hi * .12, 0, 1), x - n / 2, y - n / 2)
        if rk: rocks(img, r, x, y, R, int(12 + R / Q * 26), 4, 13)
    b = godot(o['asteroids']); x, y = px(cells(b['center'])); rocks(img, r, x, y, b['radius'] / 1e5 * Q, 70, 2.2, 7.5, bool(b.get('ice')))
    sx, sy = px(a['sun']); col = np.array(vec(o['star'])[:3]) * 255; R = Q * (.2 if o.get('small_sun') == 'true' else .27); n = int(Q * 3.4)
    yy, xx = np.mgrid[0:n, 0:n]; d = np.hypot(xx - n / 2, yy - n / 2) / R
    g = np.clip(1.5 * np.exp(-(d / 1.05) ** 4) + .75 * np.exp(-d / 1.5) - .012, 0, 2); core = np.clip(1.15 - d, 0, 1)[..., None] ** .6
    blend(img, np.clip((col + (255 - col) * core) * np.minimum(g, 1)[..., None], 0, 255), np.ones((n, n)), sx - n / 2, sy - n / 2, True)
    for p in a['planets']: planet(img, p, (sx, sy))
    cv2.imwrite(f'{OUT}/{k}.webp', cv2.cvtColor(np.clip(img, 0, 255).astype(np.uint8), cv2.COLOR_RGB2BGR), [cv2.IMWRITE_WEBP_QUALITY, 80])
def rocks(img, r, x, y, R, n, lo, hi, ice=False):
    c = (150, 175, 195) if ice else (112, 102, 94)
    for _ in range(n):
        t = r.random() * math.tau; d = R * math.sqrt(r.random()) * .95; q = r.uniform(lo, hi); q *= r.uniform(.5, 1)
        cx, cy = x + math.cos(t) * d, y + math.sin(t) * d * .85; k = r.uniform(.6, 1.1, 9)
        pt = np.array([(cx + math.cos(j * math.tau / 9) * q * k[j], cy + math.sin(j * math.tau / 9) * q * k[j]) for j in range(9)])
        def poly(p, col): cv2.fillPoly(img, [np.round(p * 16).astype(np.int32)], col, cv2.LINE_AA, 4) if False else fill(img, p, col)
        f = r.uniform(.7, 1.1); poly(pt, tuple(v * .38 * f for v in c)); poly((pt - [cx, cy]) * .74 + [cx - q * .16, cy - q * .2], tuple(v * f for v in c)); poly((pt - [cx, cy]) * .4 + [cx - q * .28, cy - q * .32], tuple(min(255, v * 1.45 * f) for v in c))
def fill(img, p, col):
    x0, y0 = np.floor(p.min(0)).astype(int) - 1; x1, y1 = np.ceil(p.max(0)).astype(int) + 2
    if x0 < 0 or y0 < 0 or x1 > B or y1 > B: return
    m = np.zeros((y1 - y0, x1 - x0), np.uint8); cv2.fillPoly(m, [np.round((p - [x0, y0]) * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
    al = m.astype(np.float32)[..., None] / 255; rg = img[y0:y1, x0:x1]; rg += (np.array(col, np.float32) - rg) * al
for k in (ONLY or A):
    bake(k); print(k, flush=True)
