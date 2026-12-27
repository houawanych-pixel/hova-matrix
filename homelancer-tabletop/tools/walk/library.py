# The 3D room library: every room card as one 3D piece, built once (owner, Dec 27, 2026). The overhead card is the blueprint: its floor shape, doors, furniture and lights are used as they are, and the walls are pulled up from its edge.
# A ship, station or facility is the same pieces snapped together door to door, the way the cards lie on the table. Pieces share one folder of textures.
# No flicker: no two surfaces lie in the same place, walls run on past the floor and the ceiling so there are no hairline gaps, and check.py proves it.
# python3 library.py <out folder> <card,card,...>     needs bpy, the room card tools (tools/rooms with its tex folder) and Homelancer Digital
import bpy, bmesh, sys, os, json, math, random, time
import numpy as np
from mathutils import Matrix, Vector
from shapely.geometry import box, Polygon, MultiPolygon, Point
from shapely.ops import unary_union, triangulate
from shapely.affinity import affine_transform
ROOMS = os.environ.get('HL_ROOMS', '/home/claude/tabletop/rooms'); sys.path.insert(0, ROOMS)
import render as K, layouts as L
from props import PROPS
G = K.G; WALLS = G + '../tools/art_src/imperial_walls_full/'
OUT, ID = sys.argv[1], sys.argv[2]
if ',' in ID: import subprocess; sys.exit(max(subprocess.run([sys.executable, __file__, OUT, i]).returncode for i in ID.split(',')))
LOW, HIGH, DOOR = 2.3, 5.2, 1.55          # squares: a square is 1.5 m, so 3.5 m rooms for people, 7.8 m rooms for mechs, 2.3 m doors
WTEX = {'S07': 'engine', 'S14': 'engine', 'S19': 'mech_engine', 'S12': 'engine', 'S15': 'armory', 'S20': 'command', 'S16': 'quarters', 'S09': 'quarters', 'S10': 'medical', 'S13': 'other', 'S05': 'mech_cargo', 'S08': 'mech_hangar'}
bpy.ops.wm.read_factory_settings(use_empty=True); K.S = S = bpy.context.scene; K.mats = {}; K.cache = {}
def flat(n, col, metal=.5, rough=.5, emit=None, power=0, tex=None, **k):
    if n in K.mats: return K.mats[n]
    m = bpy.data.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*K.srgb(col), 1); b.inputs['Metallic'].default_value = 0; b.inputs['Roughness'].default_value = .7
    if emit: b.inputs['Emission Color'].default_value = (*K.srgb(emit), 1); b.inputs['Emission Strength'].default_value = power * 1.6
    if tex:
        i = m.node_tree.nodes.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(tex, check_existing=True); m.node_tree.links.new(i.outputs[0], b.inputs['Base Color'])
    K.mats[n] = m; return m
K.mat = lambda n, col=(90, 96, 106), metal=.7, rough=.45, emit=None, power=0, tex=None, *a, **k: flat(n, col, metal, rough, emit, power)
K.std(); th = L.THEME['ship']
for n, c in (('Lwarm', (255, 226, 186)), ('Lred2', (255, 60, 48)), ('Lstart', (30, 255, 90)), ('Lplain', (170, 205, 240)), ('Lyel', (255, 200, 0)), ('Lorg', (255, 96, 0)), ('Lredk', (255, 10, 10)), ('Lpur', (140, 20, 255))): flat(n, c, emit=c, power=2.2 if n != 'Lplain' else .9)
for n, c in (('CLLwarm', (255, 236, 208)), ('CLLred2', (255, 70, 56)), ('CLLcyan', (120, 215, 255))): flat(n, c, emit=c, power=2)
flat('CLdark', (46, 50, 58)); flat('post', (118, 108, 110))
_mesh = K.mesh
def mesh(name, V, F, m, bev=0, seg=1): return _mesh(name, V, F, m, bev if bev >= .05 else 0, 1)
K.mesh = mesh
def glb(name, x, y, r, w, h, z=.02):                      # the game's own model at its real height (the overhead pictures squash tall ones)
    if name not in K.cache:
        b = set(bpy.data.objects); f = next(f for f in (G + K.GLB[name] + '.glb', G + K.GLB[name].replace('weapons/', 'wing_guns/') + '.glb') if os.path.exists(f)); bpy.ops.import_scene.gltf(filepath=f); o = [q for q in bpy.data.objects if q not in b]; bpy.context.view_layer.update(); ms = [q for q in o if q.type == 'MESH']
        for q in ms:
            bm = bmesh.new(); bm.from_mesh(q.data); sz = max(max(v.co[k] for v in bm.verts) - min(v.co[k] for v in bm.verts) for k in range(3)); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=sz * 2e-4); torn = sum(e.is_boundary for e in bm.edges) > .1 * len(bm.edges)
            if torn: bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=sz * (6e-3 if 'fighter' in name else 1.2e-2))      # some models came to us in loose pieces with hairline gaps: closed first
            bm.to_mesh(q.data); bm.free(); q.data.validate()      # joined up first: the files are cut along every seam, and thinning loose pieces tore the models into shards
            n = len(q.data.polygons); lim = 6000 if 'fighter' in name else 5000 if torn else 2200
            if n > lim: d = q.modifiers.new('d', 'DECIMATE'); d.ratio = lim / n
        dg = bpy.context.evaluated_depsgraph_get(); keep = []
        for q in ms: me = bpy.data.meshes.new_from_object(q.evaluated_get(dg)); keep.append((me, q.matrix_world.copy()))
        P = [mw @ v.co for me, mw in keep for v in me.vertices]; lo = Vector([min(q[k] for q in P) for k in range(3)]); hi = Vector([max(q[k] for q in P) for k in range(3)]); K.cache[name] = (keep, lo, hi)
        for me, _ in keep:
            for mt in me.materials:
                for nd in list(mt.node_tree.nodes):
                    if nd.type == 'TEX_IMAGE' and nd.image and max(nd.image.size) > 512: s = 512 / max(nd.image.size); nd.image.scale(int(nd.image.size[0] * s), int(nd.image.size[1] * s))
                    if nd.type == 'NORMAL_MAP': mt.node_tree.nodes.remove(nd)
        for q in o: bpy.data.objects.remove(q)
    ms, lo, hi = K.cache[name]; d = hi - lo; s = min(w / d.x, h / d.y); c = (lo + hi) / 2; top = HT[0] - .5; M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(r), 4, 'Z') @ Matrix.Scale(s, 4)
    if d.z * s > top: M = M @ Matrix.Scale(top / (d.z * s), 4, (0, 0, 1))
    M = M @ Matrix.Translation((-c.x, -c.y, -lo.z))
    for me, mw in ms: q = K.link(bpy.data.objects.new(name, me)); q.matrix_world = M @ mw
K.glb = glb; HT = [LOW]; K.lamp = lambda *a, **k: None
def plane(P, z, m, up=True, step=.75, scale=8, off=(0, 0)):  # a floor or a ceiling, cut into small squares so the light can lie on it
    V = []; F = []; UV = []; x0, y0, x1, y1 = P.bounds
    for i in range(int((x1 - x0) / step) + 1):
        for j in range(int((y1 - y0) / step) + 1):
            c = P.intersection(box(x0 + i * step, y0 + j * step, x0 + (i + 1) * step, y0 + (j + 1) * step))
            for g in getattr(c, 'geoms', [c]):
                if g.is_empty or g.geom_type != 'Polygon' or g.area < 1e-4: continue
                p = list(g.exterior.coords)[:-1]; a = sum(p[k][0] * p[(k + 1) % len(p)][1] - p[(k + 1) % len(p)][0] * p[k][1] for k in range(len(p)))
                if (a > 0) != up: p = p[::-1]
                F.append(tuple(range(len(V), len(V) + len(p)))); V += [(q[0], q[1], z) for q in p]
    if not F: return
    o = _mesh('f', V, F, m); u = o.data.uv_layers.new(name='UVMap')
    for l in o.data.loops: v = o.data.vertices[l.vertex_index].co; u.data[l.index].uv = ((v.x + off[0]) / scale, (v.y + off[1]) / scale)
def wall(a, b, H, tex, u0, aspect, mech, hole=None, DH=DOOR):      # one straight panel wall, floor to ceiling, with its posts, skirting and top beam in relief. hole: where the door is, from and to along the wall
    a, b = Vector((*a, 0)), Vector((*b, 0)); D = b - a; n = D.length; t = D / n; N = Vector((-t.y, t.x, 0)); st = max(1, round(n / .9)); V = []; F = []
    X = [n * i / st for i in range(st + 1)]; Z = [-.05, 0, .75, DOOR] + ([3.7] if DH == 3.7 else []) + ([2.4, 3.3, 4.2] if H > 3 else []) + [H, H + .05]; Z = sorted(Z)
    if hole: X = sorted({0, n, *hole, (hole[0] + hole[1]) / 2, *[x for x in X if min(abs(x - h) for h in hole) > .3]})
    for x in X:
        for z in Z: V.append(a + t * x + Vector((0, 0, z)))
    q = len(Z)
    for i in range(len(X) - 1):
        for j in range(q - 1):
            if hole and hole[0] - .01 < (X[i] + X[i + 1]) / 2 < hole[1] + .01 and Z[j + 1] <= DH: continue
            F.append((i * q + j, i * q + j + 1, (i + 1) * q + j + 1, (i + 1) * q + j))
    o = _mesh('w', V, F, tex); u = o.data.uv_layers.new(name='UVMap')
    for l in o.data.loops: v = o.data.vertices[l.vertex_index].co; u.data[l.index].uv = (((v - a).dot(t) + u0) / (H * aspect), v.z / H)
    for x0, x1 in ([(0, hole[0] - .05), (hole[1] + .05, n)] if hole else [(0, n)]):
        m = x1 - x0
        if m < .5: continue
        A = K.At(0, 0, 0, 1, 1); A.M = Matrix(((t.x, N.x, 0, a.x + t.x * x0), (t.y, N.y, 0, a.y + t.y * x0), (0, 0, 1, 0), (0, 0, 0, 1)))
        A.cut(0, 0, m, .07, 0, .16, 'black', .02); k = max(1, round(m / (3.6 if mech else 2.6))); w = .13 if mech else .09
        if m > 1.6:
            for i in range(k + 1): x = min(max(m * i / k, w + .03), m - w - .03); A.prism([(x - w, 0), (x + w, 0), (x + w * .6, w * 1.3), (x - w * .6, w * 1.3)], .1, H - .1, 'post' if mech else 'gun')
    if n > .5: A = K.At(0, 0, 0, 1, 1); A.M = Matrix(((t.x, N.x, 0, a.x), (t.y, N.y, 0, a.y), (0, 0, 1, 0), (0, 0, 0, 1))); A.cut(0, 0, n, .16 if mech else .1, H - (.34 if mech else .16), H, 'dark', .03)
def lights(P, H, card, mech):
    out = []
    for x, y, *q in card.get('lamps', []): out.append((x, 16 - y, q[0] if q else th['lamp'], q[1] if len(q) > 1 else 90))
    return out
CARD = {c['id']: c for c in L.CARDS}; flip = lambda P: affine_transform(P, [1, 0, 0, -1, 0, 16])
for n in set(WTEX.values()) | {'other', 'mech_hangar'}: flat('W_' + n, (255, 255, 255), tex=WALLS + f'imperial_{n}.jpg')
for n in ('imperial_floor', 'imperial_mech_floor', 'imperial_ceiling', 'imperial_mech_ceiling'): flat('T_' + n, (255, 255, 255), tex=WALLS + n + '.jpg')
TALL = {'S19': 4.4}                                         # the reactor is the big sight on the ship
ASP = {}
for n in list(K.mats):
    if n.startswith('W_'): i = K.mats[n].node_tree.nodes['Image Texture'].image; ASP[n] = i.size[0] / i.size[1]
mods = []; rnd = random.Random(ID); LAMPS = []
# Pieces only Homelancer Digital needs (its handoff, Dec 27, 2026). BIG: the hangar and the launch lock with a mech-size door between them, because the mech stays in those two rooms.
# LIFT: the car behind a stairs or elevator doorway. On the table that's only a sign.
BIG = {'S01M': ('S01', 'N'), 'S04M': ('S04', 'S')}; WIDE, TALLDOOR = 2.1, 3.7; big = BIG[ID][1] if ID in BIG else ''
if big:
    CARD[ID] = dict(CARD[BIG[ID][0]], id=ID); q = []
    for t in CARD[ID]['props']:
        t = list(t); n, x, y, w, h = t[:5]
        if (y < 2.6 if big == 'N' else y + h > 13.4) and x + w > 9.4 and x < 14.6 and n not in L.FLAT: w = min(w, 2.45); x = 7.1 if x + w / 2 < 12 else 16.9 - w; t[1], t[3] = x, w
        q.append(tuple(t))
    CARD[ID]['props'] = q
CARD['LIFT'] = dict(id='LIFT', name='Lift', kind='room', deck='ship', doors={'S': 'plain'}, shape=[(9.5, 10.5, 14.5, 15.5, 0)], props=[('liftpad', 10.1, 11, 3.8, 3.8, 0, dict(g='Lcyan'))], lamps=[(12, 12.9, (200, 226, 255), 70)], wide=1)
half = lambda d: WIDE if d == big else 1; high = lambda d: TALLDOOR if d == big else DOOR
card = CARD[ID]; mech = bool(card.get('mech')); tall = ID in TALL; H = HT[0] = HIGH if mech else TALL.get(ID, LOW); M = Matrix.Identity(4); P = flip(L.floor(card)); tile = bool(card.get('tile'))
if not card.get('wide'): sys.exit(ID + ' still has the old skinny doorways: widen it in tools/rooms/layouts.py first')
x0, y0, x1, y1 = (8, 4, 16, 12) if tile else (0, 0, 24, 16); P = P.intersection(box(x0 + .5, y0 + .5, x1 - .5, y1 - .5)); P = max(getattr(P, 'geoms', [P]), key=lambda g: g.area)   # the walls stand half a square inside the card's edge, so two rooms share one wall a square thick
EDGE = {'N': (12, y1, 0), 'S': (12, y0, 180), 'E': (x1, 8, -90), 'W': (x0, 8, 90)}
if 1:
    P = Polygon(P.exterior).simplify(.01) if not P.interiors else P.simplify(.01); tn = WTEX.get(ID[:3], 'mech_hangar' if mech else 'other'); tw = 'W_' + tn
    ft = 'T_' + card.get('floor', 'imperial_floor.png')[:-4]; ft = ft if ft in K.mats else 'T_imperial_floor'; plane(P, 0, ft, True, .75, card.get('fscale', 8)); plane(P, H, 'T_imperial_mech_ceiling' if mech or tall else 'T_imperial_ceiling', False, 1.5, 10 if mech else 7)
    holes = 0
    for ring in [P.exterior, *P.interiors]:
        c = list(ring.coords); c = c if ring.is_ccw else c[::-1]; u = 0
        for a, b in zip(c, c[1:]):
            n = math.hypot(b[0] - a[0], b[1] - a[1]); t = ((b[0] - a[0]) / n, (b[1] - a[1]) / n); hole = None; dh = DOOR
            for d in card['doors']:                       # the doorway: the wall goes on over it and beside it
                ex, ey, q = EDGE[d]; k = (ex - a[0]) * t[0] + (ey - a[1]) * t[1]; off = abs((ex - a[0]) * t[1] - (ey - a[1]) * t[0])
                if abs(off - .5) < .02 and k - half(d) > -.01 and k + half(d) < n + .01: hole = (k - half(d), k + half(d)); dh = high(d); holes += 1
            wall(a, b, H, tw, u, ASP[tw], mech or tall, hole, dh); u += n
    if holes != len(card['doors']): sys.exit(f"{ID}: {holes} doorways found, the card has {len(card['doors'])}")
    for d in card['doors']:                               # the frames. The light on them is put in by the game: it's the key card's color
        cx, cy, a = EDGE[d]; A = K.At(cx, cy, a, 2, 1); W2 = half(d); DH = high(d); plane(affine_transform(box(-W2, -.5, W2, 0), [math.cos(math.radians(a)), -math.sin(math.radians(a)), math.sin(math.radians(a)), math.cos(math.radians(a)), cx, cy]), 0, ft, True, .75, card.get('fscale', 8))
        for q in (-1, 1): A.cut(min(q * (W2 - .14), q * (W2 + .08)), -.72, max(q * (W2 - .14), q * (W2 + .08)), 0, -.02, DH - .1, 'steel', .05)
        A.cut(-W2 - .08, -.72, W2 + .08, 0, DH - .1, DH + .1, 'steel', .05)
    if not tile or card['kind'] == 'hall':
        for p in card['props']:
            n, x, y, w, h = p[:5]; q = p[5] if len(p) > 5 else 0; o = p[6] if len(p) > 6 else {}; cx, cy = x + w / 2, 16 - (y + h / 2); a, b = (h, w) if q % 180 == 90 else (w, h)
            if tile and not (8 <= cx <= 16 and 4 <= cy <= 12): continue
            if n in K.GLB: glb(n, cx, cy, q, a * .94, b * .94)
            else:
                b4 = set(bpy.data.objects); PROPS[n](K.At(cx, cy, q, a, b), rnd, **o)
                if n in ('mechbay', 'arm', 'pillar', 'claw') and mech or n in ('engine', 'tank', 'vat', 'reactor', 'core'):
                    for ob in set(bpy.data.objects) - b4: ob.matrix_world = Matrix.Scale(3 if mech else 2.5 if tall else 1.35, 4, (0, 0, 1)) @ ob.matrix_world
    ls = lights(P, H, card, mech)
    if not ls: c = P.representative_point() if not tile else Point(12, 8); ls = [(c.x, c.y, th['lamp'], 70)]
    for x, y, c, e in ls:
        if not P.contains(Point(x, y)): continue
        A = K.At(x, y, 0, 1, 1); big = 1.1 if mech else .62; warm = 'Lred2' if c[0] > 220 and c[2] < 80 else 'Lcyan' if c[2] > c[0] + 40 else 'Lwarm'; A.cut(-big - .1, -.3, big + .1, .3, H - .12, H + .02, 'CLdark', .1); A.cut(-big, -.2, big, .2, H - .15, H - .12, 'CL' + warm, .05); LAMPS.append((M @ Vector((x, y, H - .35)), c, e * (2.6 if mech else 1.5 if tall else .95)))
print('built', len(bpy.data.objects), 'pieces', flush=True)
dg = bpy.context.evaluated_depsgraph_get(); by = {}                     # everything with one material becomes one mesh
import bmesh
for o in list(bpy.data.objects):
    if o.type != 'MESH': continue
    me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); me.transform(o.matrix_world); flipd = o.matrix_world.determinant() < 0
    if flipd: me.flip_normals()
    by.setdefault(me.materials[0].name if me.materials else 'steel', []).append(me)
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from coplane import clashes
ALL = []                                                   # no flicker: undersides on the floor go, and wherever two surfaces lie in the same place the smaller one comes forward one centimeter
for n, ms in by.items():
    for me in ms:
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.triangulate(bm, faces=bm.faces); bm.normal_update()
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.normal.z < -.99 and max(v.co.z for v in f.verts) < .06], context='FACES'); bm.to_mesh(me); bm.free(); ALL.append(me)
for go in range(8):
    V = []; TR = []; own = []; loc = []
    for k, me in enumerate(ALL):
        v = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', v); f = np.empty(len(me.polygons) * 3, np.int32); me.loops.foreach_get('vertex_index', f); v = v.reshape(-1, 3).astype(float); f = f.reshape(-1, 3); V.append(v); TR.append(v[f]); own += [k] * len(f); loc.append(f)
    X = np.concatenate(TR); own = np.array(own); loc = np.concatenate(loc); C = clashes(X, .0055); print('pass', go, 'clashes', len(C), flush=True)
    if not C: break
    c = np.cross(X[:, 1] - X[:, 0], X[:, 2] - X[:, 0]); L = np.linalg.norm(c, axis=1); nn = c / np.maximum(L, 1e-9)[:, None]; gid = {}; G = np.array([gid.setdefault((o, *np.round(u * 50).astype(int), round(float(u @ p) / .01)), len(gid)) for o, u, p in zip(own, nn, X[:, 0])]); size = np.bincount(G, L); mv = set()
    for a, b, _ in C: mv.add(int(min(G[a], G[b], key=lambda g: (size[g], g)) if G[a] != G[b] else -1))
    drop = {}                                              # a piece folded onto itself: one of the two goes
    for a, b, _ in C:
        if G[a] == G[b]: t = a if L[a] < L[b] else b; drop.setdefault(int(own[t]), set()).add(int(t - np.searchsorted(own, own[t])))
    for g in mv - {-1}:
        t = np.where(G == g)[0]; k = own[t[0]]; vs = np.unique(loc[t]); u = nn[t[0]] * .0072
        for q in vs: ALL[k].vertices[int(q)].co += Vector(u)
    for k, F in drop.items(): bm = bmesh.new(); bm.from_mesh(ALL[k]); bm.faces.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[bm.faces[f] for f in F], context='FACES_ONLY'); bm.to_mesh(ALL[k]); bm.free()
objs = []
for n, ms in by.items():
    bm = bmesh.new(); uvn = any(m.uv_layers for m in ms)
    for m in ms:
        if m.uv_layers: m.uv_layers[0].name = 'UVMap'
        elif uvn: m.uv_layers.new(name='UVMap')
        bm.from_mesh(m)
    bmesh.ops.triangulate(bm, faces=bm.faces); me = bpy.data.meshes.new(n); bm.to_mesh(me); bm.free(); me.materials.append(bpy.data.materials[n]); o = K.link(bpy.data.objects.new(n, me)); objs.append(o)
print('triangles', sum(len(o.data.polygons) for o in objs), 'materials', len(objs), flush=True)
for p, c, e in LAMPS: l = bpy.data.lights.new('l', 'AREA'); l.energy = e * 1.5; l.color = K.srgb(c); l.size = 1.6; q = K.link(bpy.data.objects.new('l', l)); q.location = p
W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; W.node_tree.nodes['Background'].inputs[0].default_value = (.62, .66, .74, 1); W.node_tree.nodes['Background'].inputs[1].default_value = .12
S.render.engine = 'CYCLES'; S.cycles.samples = int(os.environ.get('SAMPLES', 48)); S.cycles.use_denoising = False; S.cycles.max_bounces = 4; S.cycles.device = 'CPU'; t = time.time()
for o in objs:                                             # the light of the room, baked onto it
    a = o.data.color_attributes.new('Light', 'FLOAT_COLOR', 'POINT'); o.data.color_attributes.active_color = a
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    if o.name.startswith(('L', 'CLL')): a.data.foreach_set('color', np.ones(len(a.data) * 4, np.float32)); continue
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, target='VERTEX_COLORS')
    v = np.empty(len(a.data) * 4, np.float32); a.data.foreach_get('color', v); v = v.reshape(-1, 4); v[:, :3] = np.clip(1 - np.exp(-(v[:, :3] * 2.6 + .15)), 0, 1) ** .78; v[:, 3] = 1; a.data.foreach_set('color', v.ravel())
print('light baked', round(time.time() - t), 's', flush=True)
for o in list(bpy.data.objects):
    if o.type == 'LIGHT': bpy.data.objects.remove(o)
import hashlib
for i in list(bpy.data.images):                            # a texture is named after what's in it, so every room shares the same files
    if not i.size[0]: continue
    p = np.empty(len(i.pixels), np.float32); i.pixels.foreach_get(p); f = '/tmp/hl_tex/x' + hashlib.md5((p * 255).astype(np.uint8).tobytes()).hexdigest()[:10] + '.png'; os.makedirs('/tmp/hl_tex', exist_ok=True); i.file_format = 'PNG'; i.save(filepath=f); q = bpy.data.images.load(f, check_existing=True); q.name = os.path.basename(f)[:-4]
    if q != i: i.user_remap(q)
os.makedirs(OUT, exist_ok=True); OUT = os.path.join(OUT, ID + '.gltf')
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLTF_SEPARATE', export_texture_dir='tex', export_normals=False, export_tangents=False, export_vertex_color='ACTIVE', export_image_format='WEBP', export_image_quality=78, export_yup=True, export_apply=True)
print('DONE', ID, os.path.getsize(OUT[:-5] + '.bin') // 1024, 'KB', flush=True)
