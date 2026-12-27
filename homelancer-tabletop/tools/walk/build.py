# The board game's rooms as a 3D ship. The overhead card is the blueprint: its floor shape, doors, furniture and lights are used as they are, and the walls are pulled up from its edge.
# python3 build.py <dump.json> <floor> <out.glb>     needs bpy, the room card tools (tools/rooms with its tex folder) and Homelancer Digital
import bpy, sys, os, json, math, random, time
import numpy as np
from mathutils import Matrix, Vector
from shapely.geometry import box, Polygon, MultiPolygon, Point
from shapely.ops import unary_union, triangulate
from shapely.affinity import affine_transform
ROOMS = os.environ.get('HL_ROOMS', '/home/claude/tabletop/rooms'); sys.path.insert(0, ROOMS)
import render as K, layouts as L
from props import PROPS
G = K.G; WALLS = G + '../tools/art_src/imperial_walls_full/'
src, FL, OUT = json.load(open(sys.argv[1])), int(sys.argv[2]), sys.argv[3]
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
            n = len(q.data.polygons); lim = 5000 if 'fighter' in name else 1100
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
def wall(a, b, H, tex, u0, aspect, mech):                 # one straight panel wall, floor to ceiling, with its posts, skirting and top beam in relief
    a, b = Vector((*a, 0)), Vector((*b, 0)); D = b - a; n = D.length; t = D / n; N = Vector((-t.y, t.x, 0)); st = max(1, round(n / .9)); sv = 4 if mech else 3; V = []; F = []
    for i in range(st + 1):
        for j in range(sv + 1): V.append(a + t * (n * i / st) + Vector((0, 0, H * j / sv)))
    q = sv + 1
    for i in range(st):
        for j in range(sv): F.append((i * q + j, i * q + j + 1, (i + 1) * q + j + 1, (i + 1) * q + j))
    o = _mesh('w', V, F, tex); u = o.data.uv_layers.new(name='UVMap')
    for l in o.data.loops: v = o.data.vertices[l.vertex_index].co; u.data[l.index].uv = (((v - a).dot(t) + u0) / (H * aspect), v.z / H)
    if n < .5: return
    A = K.At(0, 0, 0, 1, 1); A.M = Matrix(((t.x, N.x, 0, a.x), (t.y, N.y, 0, a.y), (0, 0, 1, 0), (0, 0, 0, 1)))
    A.cut(0, 0, n, .07, 0, .16, 'black', .02); A.cut(0, 0, n, .16 if mech else .1, H - (.34 if mech else .16), H, 'dark', .03)
    k = max(1, round(n / (3.6 if mech else 2.6))); w = .13 if mech else .09
    if n > 1.6:
        for i in range(k + 1): x = min(max(n * i / k, w), n - w); A.prism([(x - w, 0), (x + w, 0), (x + w * .6, w * 1.3), (x - w * .6, w * 1.3)], .1, H - .1, 'post' if mech else 'gun')
def lights(P, H, card, mech):
    out = []
    for x, y, *q in card.get('lamps', []): out.append((x, 16 - y, q[0] if q else th['lamp'], q[1] if len(q) > 1 else 90))
    return out
def place(r):                                             # card (y up, 24 x 16) to the ship, by its quarter turns
    x, y = r['px'], -r['py']; k = r['r'] % 4; R = Matrix.Rotation(-math.pi / 2 * k, 4, 'Z')
    off = {0: (-8, -12), 1: (-4, 8), 2: (16, 4), 3: (12, -16)}[k] if r['t'] else {0: (0, -16), 1: (0, 0), 2: (24, 0), 3: (16, -24)}[k]
    return Matrix.Translation((x + off[0], y + off[1], 0)) @ R
CARD = {c['id']: c for c in L.CARDS}; flip = lambda P: affine_transform(P, [1, 0, 0, -1, 0, 16]); SIDEBOX = {'N': lambda d, w: box(12 - w, 16 - d, 12 + w, 16), 'S': lambda d, w: box(12 - w, 0, 12 + w, d), 'W': lambda d, w: box(0, 8 - w, d, 8 + w), 'E': lambda d, w: box(24 - d, 8 - w, 24, 8 + w)}
for n in set(WTEX.values()) | {'other', 'mech_hangar'}: flat('W_' + n, (255, 255, 255), tex=WALLS + f'imperial_{n}.jpg')
for n in ('imperial_floor', 'imperial_mech_floor', 'imperial_ceiling', 'imperial_mech_ceiling'): flat('T_' + n, (255, 255, 255), tex=WALLS + n + '.jpg')
TALL = {'S19': 4.4}                                         # the reactor is the big sight on the ship
ASP = {}
for n in list(K.mats):
    if n.startswith('W_'): i = K.mats[n].node_tree.nodes['Image Texture'].image; ASP[n] = i.size[0] / i.size[1]
mods = []; rnd = random.Random(3); LAMPS = []
for r in [r for r in src['rooms'] if r['floor'] == FL]:
    card = CARD[r['src']]; mech = r['mech']; tall = r['src'] in TALL; H = HT[0] = HIGH if mech else TALL.get(r['src'], LOW); M = place(r); was = set(bpy.data.objects); P = flip(L.floor(card)); tile = r['t']
    if tile: P = P.intersection(box(8, 4, 16, 12))
    edge = {}
    for d in r['doors']:                                  # a doorway nobody uses is walled up, hallway and all
        s = d['d']; e = 4 if tile else 0; B = SIDEBOX[s]; mv = {'N': (0, -e), 'S': (0, e), 'W': (8 if tile else 0, 0), 'E': (-8 if tile else 0, 0)}[s]; shift = lambda q: affine_transform(q, [1, 0, 0, 1, *mv])
        if d['seal'] is not None and d['seal']['d']: P = P.difference(shift(B(d['seal']['d'] + .01, d['seal']['e'] + .02)))
        elif d['seal'] is None: edge[s] = shift(B(.02, 1.02))
    if P.geom_type != 'Polygon': P = max(P.geoms, key=lambda g: g.area)
    P = Polygon(P.exterior).simplify(.01) if not P.interiors else P.simplify(.01); tn = WTEX.get(r['src'], 'mech_hangar' if mech else 'other'); tw = 'W_' + tn
    ft = 'T_' + card.get('floor', 'imperial_floor.png')[:-4]; plane(P, 0, ft if ft in K.mats else 'T_imperial_floor', True, .75, card.get('fscale', 8)); plane(P, H, 'T_imperial_mech_ceiling' if mech or tall else 'T_imperial_ceiling', False, 1.5, 10 if mech else 7)
    for ring in [P.exterior, *P.interiors]:
        c = list(ring.coords); ccw = ring.is_ccw; c = c if ccw else c[::-1]; u = 0
        for a, b in zip(c, c[1:]):
            mid = Point((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); op = any(g.contains(mid) for g in edge.values()); n = math.hypot(b[0] - a[0], b[1] - a[1])
            if op:                                        # a real door: only the wall over it
                if H > DOOR: t = ((b[0] - a[0]) / n, (b[1] - a[1]) / n); o = _mesh('h', [(a[0], a[1], DOOR), (b[0], b[1], DOOR), (b[0], b[1], H), (a[0], a[1], H)], [(3, 2, 1, 0)], tw); uv = o.data.uv_layers.new(name='UVMap'); [setattr(uv.data[k], 'uv', q) for k, q in enumerate(((0, 1), (n / (H * ASP[tw]), 1), (n / (H * ASP[tw]), DOOR / H), (0, DOOR / H)))]
            else: wall(a, b, H, tw, u, ASP[tw], mech or tall)
            u += n
    for d in r['doors']:                                  # frames: the light on them is the key card's color
        if d['seal'] is not None: continue
        s = d['d']; e = 4 if tile else 0; cx, cy, a = {'N': (12, 16 - e, 0), 'S': (12, e, 180), 'E': (24 - (8 if tile else 0), 8, -90), 'W': (8 if tile else 0, 8, 90)}[s]; A = K.At(cx, cy, a, 2, 1); lk = d['lock'] or (d['key'] if d['key'] in 'YORP' else None); col = {'Y': 'Lyel', 'O': 'Lorg', 'R': 'Lredk', 'P': 'Lpur'}.get(lk, 'Lstart' if d['start'] else 'Lplain')
        for q in (-1, 1): A.cut(min(q * .86, q * 1), -.5, max(q * .86, q * 1), 0, 0, DOOR, 'steel', .05); A.cut(min(q * .89, q * .97), -.54, max(q * .89, q * .97), -.5, .12, DOOR - .1, col, .01)
        A.cut(-1, -.5, 1, 0, DOOR - .1, DOOR + .06, 'steel', .05); A.cut(-.5, -.55, .5, -.5, DOOR - .03, DOOR + .03, col, .01); A.cut(-1, -.34, 1, 0, 0, .03, 'dark', .02)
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
        A = K.At(x, y, 0, 1, 1); big = 1.1 if mech else .62; warm = 'Lred2' if c[0] > 220 and c[2] < 80 else 'Lcyan' if c[2] > c[0] + 40 else 'Lwarm'; A.cut(-big - .1, -.3, big + .1, .3, H - .12, H, 'CLdark', .1); A.cut(-big, -.2, big, .2, H - .15, H - .12, 'CL' + warm, .05); LAMPS.append((M @ Vector((x, y, H - .35)), c, e * (2.6 if mech else 1.5 if tall else .62)))
    bpy.context.view_layer.update()
    for o in set(bpy.data.objects) - was: o.matrix_world = M @ o.matrix_world
print('built', len(bpy.data.objects), 'pieces', flush=True)
dg = bpy.context.evaluated_depsgraph_get(); by = {}                     # everything with one material becomes one mesh
import bmesh
for o in list(bpy.data.objects):
    if o.type != 'MESH': continue
    me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); me.transform(o.matrix_world); flipd = o.matrix_world.determinant() < 0
    if flipd: me.flip_normals()
    by.setdefault(me.materials[0].name if me.materials else 'steel', []).append(me)
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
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
    v = np.empty(len(a.data) * 4, np.float32); a.data.foreach_get('color', v); v = v.reshape(-1, 4); v[:, :3] = np.clip(1 - np.exp(-(v[:, :3] * 2.6 + .05)), 0, 1) ** .78; v[:, 3] = 1; a.data.foreach_set('color', v.ravel())
print('light baked', round(time.time() - t), 's', flush=True)
for o in list(bpy.data.objects):
    if o.type == 'LIGHT': bpy.data.objects.remove(o)
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_normals=False, export_tangents=False, export_vertex_color='ACTIVE', export_image_format='WEBP', export_image_quality=78, export_yup=True, export_apply=True)
print('wrote', OUT, os.path.getsize(OUT) // 1024, 'KB', flush=True)
