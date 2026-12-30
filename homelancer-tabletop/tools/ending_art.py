# Dec 30, 2026: the pictures of the new ending (Cybermorph robots, Omicron, the Prometheans). Sheets on green are cut into battle/ with their gun tips, wide pictures go to campaign/play/story/, portraits to faces/ and story/.
# ending_art.py sheet=<screenshot>:name,name,...   wide:<name>=<screenshot>   faces=<screenshot>   magenta=<screenshot>:name   two=<screenshot>:left,right
import sys, json, numpy as np
from PIL import Image
from scipy import ndimage as nd
src = open('tools/battle_art.py').read(); ns = {}; exec(src[:src.index('def main(')], ns); key = ns['key']
def save(o, name, w):
    o[:, :2, 3] = 0; y, x = np.where(o[..., 3] > 20); im = Image.fromarray(o[y.min():y.max() + 1, x.min():x.max() + 1].astype('uint8')); k = min(w / im.width, 640 / im.height); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS); im.save(f'battle/{name}.webp', quality=88, method=6, alpha_quality=92); a = np.array(im)[..., 3] > 60; ys, xs = np.where(a); r = xs >= xs.max() - 6; tip[name] = [round(100 * xs.max() / im.width, 1), round(100 * float(ys[r].mean()) / im.height, 1)]; print(name, im.size, tip[name])
t = open('battle/tips.js').read(); i, j = t.index('{'), t.rindex('}') + 1; tip = json.loads(t[i:j])
for a in sys.argv[1:]:
    if a.startswith(('sheet=', 'magenta=')):
        g = a.startswith('sheet='); f, n = a.split('=', 1)[1].rsplit(':', 1); n = n.split(','); c = key(Image.open(f), not g).astype(float); c[..., 1] = np.minimum(c[..., 1], np.maximum(c[..., 0], c[..., 2])) if g else c[..., 1]
        L, k = nd.label(nd.binary_dilation(c[..., 3] > 40, iterations=4)); sz = nd.sum(np.ones_like(L), L, range(1, k + 1)); C = nd.center_of_mass(np.ones_like(L), L, range(1, k + 1)); H, W = L.shape; own = np.zeros(k + 1, int)
        cols, rows = (2, 2) if len(n) == 4 else (len(n), 1)
        for q in range(k):
            if sz[q] > 60: own[q + 1] = 1 + int(C[q][0] * rows / H) * cols + int(C[q][1] * cols / W)
        for q, name in enumerate(n):
            if name != '-': o = c.copy(); o[..., 3] = np.where(own[L] == q + 1, o[..., 3], 0); save(o, name, 680)
    elif a.startswith('wide:'):
        n, f = a[5:].split('='); Image.open(f).convert('RGB').crop((2, 0, 1278, 718)).save(f'campaign/play/story/{n}.webp', quality=86, method=6); print(n)
    elif a.startswith('two='):
        f, n = a[4:].rsplit(':', 1); im = Image.open(f).convert('RGB')
        for q, m in enumerate(n.split(',')): im.crop((q * 640 + 6, 8, q * 640 + 634, 636)).resize((512, 512), Image.LANCZOS).save(f'campaign/play/story/{m}.webp', quality=88, method=6)
    elif a.startswith('faces='):
        im = Image.open(a[6:]).convert('RGB'); s = 344
        for q, (n, h) in enumerate((('omicron', ''), ('omicron', '-h'), ('promethean', ''), ('promethean', '-h'))):
            cx, cy = (q % 2) * 640 + (400 if q > 1 else 340), (q // 2) * 360 + 180; p = im.crop((cx - 168, cy - 168, cx + 168, cy + 168)); p.resize((240, 240), Image.LANCZOS).save(f'faces/{n}{h}.webp', quality=84, method=6)
            if not h: p.resize((512, 512), Image.LANCZOS).save(f'campaign/play/story/{n}.webp', quality=88, method=6)
tip.update({'kaiju-beast': [85, 42], 'omicron-mouth': [84, 60]})  # these two fire from the mouth
open('battle/tips.js', 'w').write(t[:i] + json.dumps(tip) + t[j:])
