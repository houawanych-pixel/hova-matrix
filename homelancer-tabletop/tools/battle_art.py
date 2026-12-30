# Cuts the battle ships and mechs out of the ChatGPT sheets (flat green or magenta behind them). Everything faces right. Writes battle/*.webp and battle/tips.js (where the shots leave)
import json, sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
D = '/tmp/claude-tool-results/4fa03812-1828-52f4-85dd-e33f0222f043/mcp-remote-devices-blob-'
def key(im, mag):
    a = np.asarray(im.convert('RGB')).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    if mag: d = np.minimum(r, b) - g; k = np.clip((d - 90) / 110, 0, 1) * (np.abs(r - b) < 70)
    else: d = g - np.maximum(r, b); k = np.clip((d - 45) / 110, 0, 1)
    al = 1 - k; edge = nd.binary_dilation(k > .5, iterations=3); o = a.copy()
    if mag: m = np.minimum(r, b); s = (m > g) & edge; e = (m - g) * .85; o[..., 0] = np.where(s, r - e, r); o[..., 2] = np.where(s, b - e, b)
    else: s = edge & (g > np.maximum(r, b)); o[..., 1] = np.where(s, np.maximum(r, b), g)
    return np.dstack([o.clip(0, 255), al * 255]).astype('uint8')
def main(c, near=None):
    """the big blob, plus anything close to it; near = keep only the blob in the middle"""
    L, n = nd.label(c[..., 3] > 40); s = nd.sum(np.ones_like(L), L, range(1, n + 1)); big = near(L, s) if near else int(np.argmax(s)) + 1
    m = nd.binary_dilation(L == big, iterations=22); keep = np.unique(L[m]); M = np.isin(L, keep[keep > 0]); M = nd.binary_dilation(M, iterations=2); c = c.copy(); c[..., 3] = np.where(M, c[..., 3], 0)
    y, x = np.where(c[..., 3] > 20); return c[y.min():y.max() + 1, x.min():x.max() + 1]
tips = {}
def save(c, name, h=None, w=None, mech=False):
    im = Image.fromarray(c); k = (h / im.height) if h else w / im.width; im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS); a = np.asarray(im)[..., 3] > 128; H = a.shape[0]
    b = a[int(H * .1):int(H * .5)] if mech else a; x = max(np.where(b.any(0))[0]); y = np.where(b[:, max(0, x - 6)])[0].mean() + (int(H * .1) if mech else 0); tips[name] = [round(100 * x / a.shape[1], 1), round(100 * y / H, 1)]
    im.save('battle/' + name + '.webp', quality=86, method=6)
S = {'1798589059768-v7ycfg-1e2c20c9': 'unity1 unity2 unity3 Phenom', '1798589087762-jjs58o-64d14b3e': 'imperium1 imperium2 imperium3 CorsairPirates', '1798589173493-zqou1k-a7d95de7': 'orion1 orion2 orion3 Solrath', '1798589210586-tcqv3j-b09bdbf9': 'elyza1 elyza2 elyza3 Cybermorph', '1798589246696-1a5pq9-7ce49372': 'covenant1 covenant2 covenant3 Kaijurai', '1798589285234-x554c6-b12dd4ae': 'solarion1 solarion2 solarion3 Arctides', '1798589318962-tbult3-9b52d2bb': 'savagers1 savagers2 savagers3 ExiledFleet', '1798589352719-uynq9j-1051bf3e': '-liberator1 liberator2 liberator3 Gadversee', '1798589413453-chgnge-09a0d9ad': '-NetherCourt ZardBrood NexusCollective EnforcerSyndicate', '1798589413453-4ybggo-fb723073': 'YezerDominion CelestineChoir Voidborn Hollowfang'}
for f, n in S.items():
    im = Image.open(D + f + '.jpg'); mag = n[0] == '-'; c = key(im, mag); c[:, :3, 3] = 0; c[:, -3:, 3] = 0
    L, _ = nd.label(nd.binary_dilation(c[..., 3] > 40, iterations=4)); 
    for i, q in enumerate(n.lstrip('-').split()):
        Y, X = (i // 2) * 360, (i % 2) * 640; z = L[Y + 40:Y + 320, X + 80:X + 560]; v, k = np.unique(z[z > 0], return_counts=True); lab = v[np.argmax(k)]; own = c.copy(); own[..., 3] = np.where(L == lab, c[..., 3], 0)
        ys, xs = np.where(L == lab); fl = np.zeros(L.shape, bool)
        for u in np.unique(L[Y:Y + 360, X:X + 640]):   # loose flames in the same quarter
            if u and u != lab:
                yy, xx = np.where(L == u)
                if X - 5 <= xx.mean() < X + 640 and Y <= yy.mean() < Y + 360: fl |= L == u
        own[..., 3] = np.where((L == lab) | fl, c[..., 3], 0); y, x = np.where(own[..., 3] > 20); save(own[y.min():y.max() + 1, x.min():x.max() + 1], q, w=560)
M = {'mech1': '1798589498886-77r46k-c7db4b68 200', 'mech2': '1798589498887-dcirs3-c5b47ef7 580', 'mech3': '1798589498887-p7qryl-00917d17 860', 'mech4': '1798589540658-9c1q69-e26569fb 330', 'mech5': '1798589540658-wbgfzk-7e388eb3 600', 'mech6': '1798589540658-tosrql-0205fbfc 900', 'mech7': '1798589582132-d2xb1t-425b0d56 330', 'mech9': '1798589582132-l07ruz-10da3efd 600', 'mech10': '1798589582132-wpm29q-6bac8da5 890', 'mech11': '1798589622711-7pe26y-f7ac8ae5 330', 'mech12': '1798589622711-8j9s8q-ce41cf34 600', 'mech13': '1798589622712-d7xuez-8dc32ca6 890', 'mech14': '1798589663912-sbl651-c07ed6e2 360', 'mech15': '1798589663913-rsyktt-938f63ee 600', 'mech-cybermorph2': '1798589663913-26o8hl-dee94ba4 890', 'mech-imperium1': '1798589697485-pipu0t-72f21ddf 330', 'mech-imperium2': '1798589697485-7ycdhq-12d15b83 610', 'mech-imperium3': '1798589697485-1rd2p0-18a4db6f 890', 'mech-unity1': '1798589739294-azfkzk-3d3a27ec 330', 'mech-unity2': '1798589739294-b6u9ns-b4eea521 620', 'mech-unity3': '1798589739294-rxirs0-bfd8f729 890', 'mech8': '-1798589767842-fi62j3-1aba458f 260', 'mech-orion1': '-1798589767842-fi62j3-1aba458f 750', 'mech-orion2': '-1798589767843-rh26uc-9fc61c31 870', 'mech-orion3': '-1798589767843-jan1q1-6f66f0f2 990'}
for n, v in M.items():
    f, x = v.lstrip('-').split(); c = key(Image.open(D + f + '.jpg'), v[0] == '-')
    if n == 'mech1': c = c[150:570, :420]
    L, _ = nd.label(nd.binary_dilation(c[..., 3] > 40, iterations=3)); x = int(x); z = L[:, max(0, x - 120):x + 120]; u, k = np.unique(z[z > 0], return_counts=True); c = c.copy(); c[..., 3] = np.where(L == u[np.argmax(k)], c[..., 3], 0); y, xs = np.where(c[..., 3] > 20); save(c[y.min():y.max() + 1, xs.min():xs.max() + 1], n, h=600, mech=True)
open('battle/tips.js', 'w').write('// made by tools/battle_art.py: where the shots leave, in percent\nwindow.BATTLE_TIPS = ' + json.dumps(tips) + ';\n')
