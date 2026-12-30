# v0.89: the look-alikes are out. Of the 72 only three a faction are left in battle/: 1 = the old 1s, 2 = the old 2, 3 = the old 2g. Do not run this again without doing that cut after it.
# Dec 30, 2026: the new fighters (scout s, balanced, gunship g for Mark One, Two, Three) and the Coronae, cut out of the ChatGPT sheets into battle/, and their gun tips into battle/tips.js. Run from homelancer-tabletop
import json, re, numpy as np
from PIL import Image
from scipy import ndimage as nd
D = '/tmp/claude-tool-results/4fa03812-1828-52f4-85dd-e33f0222f043/mcp-remote-devices-blob-'
src = open('tools/battle_art.py').read(); ns = {}; exec(src[:src.index('def main(')], ns); key = ns['key']
A, B = '1s 1g 2 2s', '2g 3 3s 3g'
S = {'1798606309137-k69vzj-082ab6ef': ('g', 'imperium', A), '1798606476362-shiklk-6c307c85': ('m', 'orion', A), '1798606476362-vm8iet-0cc58a69': ('m', 'liberator', A), '1798606515853-9xmw63-43126d6a': ('g', 'unity', '1s 1g - 2s'),
 '1798606515853-l6jjxw-c6cd9a94': ('m', 'orion', '2g - 3s 3g'), '1798606515853-76vwio-2b5ef592': ('m', 'liberator', B), '1798606575834-lkhaso-c27ff575': ('g', 'unity', B), '1798606575834-05cxom-34e732dd': ('g', 'imperium', '2g - 3s -'), '1798606575834-fp3mby-d748ccee': ('g', 'savagers', A),
 '1798606620269-0arpgj-7ef6d6a2': ('g', 'savagers', B), '1798606680669-9wfkvn-b19d83f6': ('g', 'elyza', A), '1798606729449-29o1s4-df32ff2b': ('g', 'covenant', A), '1798606680670-tc2zzi-667dc88d': ('g', 'solarion', A), '1798606729448-edhxx9-e472e1fd': ('g', 'elyza', B),
 '1798606729449-4raamr-4715e147': ('g', 'solarion', B), '1798606826240-3wpt7d-3e8ecdb9': ('g', 'covenant', '- 3 3s 3g'), '1798606620268-o4r5v0-4cc18133': ('g', 'unity', '2', 1), '1798606620269-kc7877-cba692dd': ('g', 'imperium', '3 3g', 2), '1798606826240-wh5jqh-57c0249e': ('m', 'orion', '3', 1), '1798606860939-c8crtq-59b6125f': ('g', 'covenant', '2g', 1),
 '1798607080405-gkphbf-94c9a612': ('m', 'orion', '1', 1), '1798607088446-yvi6kh-f3660514': ('g', 'covenant', '1', 1), '1798607088446-plx5d6-ffd3a446': ('g', 'unity', '1', 1), '1798607216938-2foxmt-aeafedef': ('g', 'elyza', '1', 1), '1798607216938-y8fsl0-abd6765b': ('g', 'solarion', '1', 1),
 '1798607266577-cl8pdy-989ff008': ('g', 'imperium', '1', 1), '1798607266577-g8vzxg-9816e228': ('m', 'liberator', '1', 1), '1798607312327-ipqrpi-ee5d6c69': ('g', 'savagers', '1', 1)}
t = open('battle/tips.js').read(); tips = json.loads(t[t.index('{'):t.rindex('}') + 1])
def save(o, name, w=560):
    o[:, :2, 3] = 0; y, x = np.where(o[..., 3] > 20); im = Image.fromarray(o[y.min():y.max() + 1, x.min():x.max() + 1]); k = w / im.width; im = im.resize((w, round(im.height * k)), Image.LANCZOS); a = np.asarray(im)[..., 3] > 128; X = max(np.where(a.any(0))[0]); tips[name] = [round(100 * X / w, 1), round(100 * np.where(a[:, max(0, X - 6)])[0].mean() / a.shape[0], 1)]; im.save('battle/' + name + '.webp', quality=88, method=6)
for f, v in S.items():
    c = key(Image.open(D + f + '.jpg'), v[0] == 'm'); n = v[2].split()
    if v[0] == 'g' and v[1] != 'unity' and v[1] != 'elyza': c[..., 1] = np.minimum(c[..., 1], np.maximum(c[..., 0], c[..., 2]))      # no green left in the smoke
    n = v[2].split(); mode = v[3] if len(v) > 3 else 4; L, k = nd.label(nd.binary_dilation(c[..., 3] > 40, iterations=3)); C = nd.center_of_mass(np.ones_like(L), L, range(1, k + 1)); sz = nd.sum(np.ones_like(L), L, range(1, k + 1))
    for i, q in enumerate(n):
        if q == '-': continue
        ids = [j + 1 for j, (y, x) in enumerate(C) if sz[j] > 60 and (mode == 1 or mode == 2 and (x > 640) == i or mode == 4 and (y > 345) * 2 + (x > 610) == i)]; o = c.copy(); o[..., 3] = np.where(np.isin(L, ids), c[..., 3], 0); save(o, v[1] + q)
# the Coronae are light: how bright a spot is, is how solid it is
a = np.asarray(Image.open(D + '1798606860938-yvj1pq-1bafa6ce.jpg').convert('RGB')).astype(float); m = a.max(2); al = np.clip((m - 14) / 150, 0, 1); rgb = np.where(al[..., None] > .02, a / np.maximum(al[..., None], .02) , 0).clip(0, 255) * .0 + (a * np.where(m[..., None] > 0, np.minimum(255 / np.maximum(m[..., None], 1), 1 / np.maximum(al[..., None], .05)), 0)).clip(0, 255); c = np.dstack([rgb, al * 255]).astype('uint8')
for name, (x0, y0, x1, y1), w in [('corona-ray', (0, 0, 640, 300), 560), ('corona-swarm', (640, 0, 1280, 279), 600), ('corona-giant', (0, 320, 640, 720), 680), ('corona', (636, 280, 1280, 720), 680)]:
    o = c[y0:y1, x0:x1].copy(); L, k = nd.label(nd.binary_dilation(o[..., 3] > 40, iterations=4)); sz = nd.sum(np.ones_like(L), L, range(1, k + 1)); 
    if name != 'corona-swarm': o[..., 3] = np.where(L == int(np.argmax(sz)) + 1, o[..., 3], 0)
    save(o, name, w)
open('battle/tips.js', 'w').write('// made by tools/battle_art.py and tools/ships_art.py: where the shots leave, in percent\nwindow.BATTLE_TIPS = ' + json.dumps(tips) + ';\n')
