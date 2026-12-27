# Homelancer tabletop: turns the digital game's layout of all systems into galaxy/data.js, with a spot for every name.
# python3 compile.py <all.json> <gk.json> <out data.js>
import json, sys, math, re, random, os
from PIL import ImageFont
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'bake.py')).read().split('TEX = {}')[0].replace("A = json.load(open(sys.argv[1])); DIG = sys.argv[2]; OUT = sys.argv[3]; ONLY = sys.argv[4:]", "A = json.load(open(sys.argv[1])); GK = json.load(open(sys.argv[2])); OUT = sys.argv[3]"))
MAIN = 'Unity Elyza Solarion Liberator Imperium Covenant Orion Savagers'.split()
FT = ImageFont.truetype('/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf', 100); FS = ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-SemiBold.otf', 100)
T, SB = .095, .066   # name and small-line height, in map squares
wid = lambda f, s, h: f.getlength(s) / 100 * h
HF = {'Kaijurai home': 'Kaijurai', 'Phenom home': 'Phenom', 'Cybermorph home': 'Cybermorph', 'Solrath home': 'Solrath'}
FILE = {"Arctides": "Arctides", "Celeste": "CelestineChoir", "Cybermorph": "Cybermorph", "Exile": "ExiledFleet", "Gadversee": "Gadversee", "Kaijurai": "Kaijurai", "Nether": "NetherCourt", "Nexus": "NexusCollective", "Unknown": "Unknown", "Voidborn": "Voidborn", "Yezer": "YezerDominion", "Zard": "ZardBrood", "CorsairPirates": "CorsairPirates", "Creators": "Creators", "DriftTamers": "DriftTamers", "EnforcerSyndicate": "EnforcerSyndicate", "HeartWardens": "HeartWardens", "HollowRequiem": "HollowRequiem", "Hollowfang": "Hollowfang", "IronHalo": "IronHalo", "RogueDrones": "RogueDrones", "Solrath": "Solrath", "Phenom": "Phenom"}
SQUISH = {k.lower(): k for k in FILE}; PRE = {'corsairpirates': 'CorsairPirates'}
def holder(a):
    if a['faction'] in MAIN: return a['faction']
    e = a['other'].get('enemy_faction') or ''
    if e in FILE: return e
    m = re.match(r'(?:held by )?([A-Z]\w+)', a['role'] or '')
    if a['faction'] == 'Enemy' and m and m[1] in FILE: return m[1]
    if a['faction'] == 'Enemy' and m and m[1] + 's' in FILE: return m[1] + 's'
    s = re.findall(r'"([a-z]+)_', a['other'].get('enemy_ships', ''))
    return SQUISH.get(s[0], '') if a['faction'] == 'Enemy' and s else ''
AIR = {'large': 'Large world', 'medium': 'Medium world', 'small': 'Small world', 'giant': 'Gas giant, no ground'}
CUTX = (10 / 3, 20 / 3); random.seed(5)
def rects(it, x, y):   # name box from its left top
    return (x, y, x + it['w'], y + it['h'])
def over(a, b, g=.02): return max(0, min(a[2], b[2]) - max(a[0], b[0]) + g) * max(0, min(a[3], b[3]) - max(a[1], b[1]) + g) if a[0] < b[2] + g and b[0] < a[2] + g and a[1] < b[3] + g and b[1] < a[3] + g else 0
def solve(items, obst, title):
    for it in items:
        c = []
        for d in (0, .1, .24, .42, .65):
            for k in range(24):
                t = k * math.tau / 24; ux, uy = math.cos(t), math.sin(t); R = it['r'] + .045 + d
                cx = it['x'] + ux * (R + it['w'] / 2 * abs(ux) ** .6); cy = it['y'] + uy * (R + it['h'] / 2 * abs(uy) ** .6); c.append((cx - it['w'] / 2, cy - it['h'] / 2, d + (.02 if k % 6 else 0)))
        if it.get('in'): c = [(it['x'] - it['w'] / 2, it['y'] - it['h'] / 2, 0)] + [(x, y, d + .1) for x, y, d in c]
        it['c'] = []
        for x, y, d in c:
            b = rects(it, x, y); s = d * 1.2
            if b[0] < .06 or b[1] < .1 or b[2] > 9.94 or b[3] > 9.94 or (b[3] > 9.62 and b[2] > 8.2): s += 60
            if any(b[0] - .03 < q < b[2] + .03 for q in CUTX) or b[1] - .03 < 5 < b[3] + .03: s += 40
            s += over(b, title) * 400 + sum((over(b, o[:4]) * (300 if o[4] is not it else 0)) for o in obst); it['c'].append((s, b))
        it['b'] = min(it['c'])[1]
    for sweep in range(40):
        ch = 0; random.shuffle(items)
        for it in items:
            s, b = min(((s + sum(over(b, o['b']) for o in items if o is not it) * 500 + (3 if any(over(b, o['b']) for o in items if o is not it) else 0), b) for s, b in it['c']), key=lambda q: q[0])
            if b != it['b']: it['b'] = b; ch += 1
            it['s'] = s
        if not ch: break
    return sum(1 for i in items if i['s'] > 3)
out = {}; bad = {}
for k, a in sorted(A.items(), key=lambda q: (q[1]['tile'][0], int(q[1]['tile'][1:]))):
    o = a['other']; c0 = lambda p: (round(p[0] - 1, 3), round(p[1] - 1, 3)); H = holder(a); items = []; obst = []
    def item(n, sub, x, y, r, kind, inside=False):
        it = {'n': n, 'sub': sub, 'x': x, 'y': y, 'r': r, 'k': kind, 'w': max(wid(FT, n.upper(), T), wid(FS, sub, SB)) + .02, 'h': T + (SB * 1.25 if sub else 0), 'in': inside}; items.append(it); return it
    sx, sy = c0(a['sun']); it = item(a['name'] + ' star', 'Heat shield to enter', sx, sy, .3, 'sun'); obst.append((sx - .27, sy - .27, sx + .27, sy + .27, it))
    P = []
    for p in a['planets']:
        x, y = c0(p['at']); r = SIZE.get(p['size'], .2); t = AIR.get(p['size'], '') + (' · ' + {'large': '9 cards', 'medium': '4 cards', 'small': '1 card'}[p['size']] if p['size'] in ('large', 'medium', 'small') else ''); it = item(p['name'], t, x, y, r + .02, 'planet'); obst.append((x - r * .9, y - r * .9, x + r * .9, y + r * .9, it))
    S = []
    for s in a['stations']:
        if s['hidden']: continue
        x, y = c0(s['at']); own = s['faction'] or (H if H in MAIN else H or a['faction']); hub = not S
        art = s['model'] or f"HL_Station_{own if own in MAIN else 'Kaijurai' if a['faction'] == 'Enemy' else 'Unclaimed'}_Military_retopo"
        z = .3 if hub else .22; label = {'Neutral': 'Neutral', 'Enemy': 'Hostile', 'Void': 'Void', 'Hidden': 'Unknown', 'Heart': 'The Heart'}.get(own, own if own in MAIN else 'Hostile'); it = item(s['name'], label + (' station, home' if hub else ' station'), x, y, z, 'station'); it['art'] = art; it['z'] = z; S.append(it); obst.append((x - z, y - z * .75, x + z, y + z * .75, it))
    for (to, gk, gn), g in zip(GK[k], a['gates']):
        x, y = c0(g['at']); it = item(('Warp' if gk == 'warp' else 'Jump') + ' gate', 'To ' + A[to]['name'], x, y, .2, 'gate'); it['to'] = to; it['warp'] = gk == 'warp'; obst.append((x - .19, y - .19, x + .19, y + .19, it))
    for n, p in godot(o.get('junctions', '{}')).items():
        x, y = c0(cells(p)); it = item(re.sub(r' Turnoff$', ' turnoff', n), '', x, y, .055, 'junction'); obst.append((x - .05, y - .05, x + .05, y + .05, it))
    seen = {}
    for c in godot(o.get('layout_clouds', '[]')):
        x, y = c0(cells(c['center'])); r = round(max(c['radius'] / 1e5, .38), 3); n = c['name']; seen[n] = seen.get(n, 0) + 1; n += ['', ' II', ' III', ' IV'][seen[n] - 1]
        it = item(n, 'Rock field, slow' if c.get('weather') == 'rocks' else 'Nebula, blocks sight', min(max(x, .1), 9.9), min(max(y, .1), 9.9), max(.05, min(r * .55, .5)), 'cloud', True); it['R'] = r; it['rocks'] = c.get('weather') == 'rocks'; it['col'] = '#%02x%02x%02x' % tuple(int(80 + v * 175) for v in c['color'][:3]); it['at'] = (x, y)
    b = godot(o['asteroids']); x, y = c0(cells(b['center'])); r = b['radius'] / 1e5; it = item(b['name'], 'Ice, mineable' if b.get('ice') else 'Asteroids, mineable', x, y, r * .9, 'belt')
    tw = wid(FT, a['name'].upper(), .24) / 2 + .1; f = solve(items, obst, (5 - tw, 0, 5 + tw, .62))
    if f: bad[k] = [(i['n'], round(i['s'], 1)) for i in items if i['s'] > 3]
    L = []
    for s in a['lanes']:
        v = vec(s); L.append([round(v[0] / 1e5 + 5, 2), round(v[2] / 1e5 + 5, 2), round(v[3] / 1e5 + 5, 2), round(v[5] / 1e5 + 5, 2)])
    J = []
    for i in items:
        q = {'k': i['k'][0] if i['k'] != 'sun' else 'u', 'n': i['n'], 's': i['sub'], 'x': round(i['at'][0] if 'at' in i else i['x'], 2), 'y': round(i['at'][1] if 'at' in i else i['y'], 2), 'b': [round(v, 3) for v in i['b'][:2]] + [round(i['w'], 3)]}
        for z in ('art', 'z', 'to', 'R', 'col'):
            if z in i: q[z] = i[z]
        if i.get('warp'): q['w'] = 1
        if i.get('rocks'): q['o'] = 1
        J.append(q)
    out[k] = {'n': a['name'], 't': a['tile'], 'f': a['faction'], 'h': H, 'r': a['role'], 'i': J, 'l': L}
open(OUT, 'w').write('// Made by tools/galaxy/compile.py from the digital game. Do not edit by hand.\nwindow.GALAXY=' + json.dumps(out, separators=(',', ':'), ensure_ascii=False) + ';\n')
print(len(out), 'systems, names that do not fit cleanly:', sum(map(len, bad.values())), bad); import collections; print(collections.Counter(v['h'] or v['f'] for v in out.values())); print(os.path.getsize(OUT) // 1024, 'KB')
