# Co Realm Whisperwood forest stage - full build + render (run: blender -b --python build_forest.py -- 50)
# Co Realm - Whisperwood forest stage. Part 1: scene, terrain, water, camera.
import bpy, bmesh, math, random
import numpy as np
from mathutils import Vector, noise
GRID = open(r'C:\Users\houawan\Downloads\CoRealm3D\forest\grid.txt').read().strip()
K, H = GRID.split('@'); K = K.split('|'); H = [[int(c) for c in r] for r in H.split('|')]
N = 24
TH = math.radians(35.0)                    # camera tilt from straight down
D = 1 / math.cos(TH)                       # world depth of one row (so a row is one square on screen)
LV = 0.4 / math.sin(TH)                    # world height of one level (a level shows 0.4 square higher)
M = 4                                      # tiles of extra forest around the grid
S = 8                                      # samples per tile
def kind(x, y):
    if 0 <= x < N and 0 <= y < N: return K[y][x]
    return 'X'
def lev(x, y):
    if 0 <= x < N and 0 <= y < N: return H[y][x]
    # outside: rising wooded hills so the stage looks like it carries on
    d = max(-x, -y, x - N + 1, y - N + 1)
    return min(3, 1 + d)
def living(x, y):  # living forest below the diagonal (bottom-left), dead forest above it
    return y > x
scn = bpy.data.scenes.get('FOREST') or bpy.data.scenes.new('FOREST')
bpy.context.window.scene = scn
for o in list(scn.collection.all_objects): bpy.data.objects.remove(o, do_unlink=True)
# ---------- height field
W = (N + 2 * M) * S + 1
u = np.arange(W) / S - M                   # tile coordinates of samples
TX = np.floor(np.clip(u, -M, N + M - 1e-6)).astype(int)
base = np.zeros((W, W)); lvl = np.zeros((W, W), int); kk = np.empty((W, W), dtype='<U1')
for j in range(W):
    for i in range(W):
        x, y = TX[i], TX[j]; lvl[j, i] = lev(x, y); kk[j, i] = kind(x, y)
base = lvl * LV
# river beds sit lower; fords a little lower
base = base - np.where(kk == '~', 0.32, 0) - np.where(kk == '=', 0.12, 0) - np.where(kk == 'o', 0.0, 0)
h = base.copy()
# cliff-keeping smoothing: average only with neighbours whose tile level differs by 1 or less
for it in range(45):
    acc = h.copy(); cnt = np.ones_like(h)
    for dj, di in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        nb = np.roll(np.roll(h, dj, 0), di, 1); nl = np.roll(np.roll(lvl, dj, 0), di, 1)
        ok = np.abs(nl - lvl) <= 1
        acc += np.where(ok, nb, 0); cnt += ok
    h = acc / cnt
# pin tile centres back to their exact level (so pieces stand on the ground)
for j in range(W):
    for i in range(W):
        fu = (u[i] - TX[i]); fv = (u[j] - TX[j])
        w = max(0.0, 1 - 3.2 * max(abs(fu - 0.5), abs(fv - 0.5)))
        h[j, i] = h[j, i] * (1 - w) + base[j, i] * w
# small ground noise; rougher on cliffs
random.seed(7)
for j in range(W):
    for i in range(W):
        p = Vector((u[i] * 0.7, u[j] * 0.7, 0))
        h[j, i] += 0.04 * noise.noise(p)
# ---------- mesh
me = bpy.data.meshes.new('terrain'); bm = bmesh.new()
verts = []
for j in range(W):
    row = []
    for i in range(W):
        row.append(bm.verts.new((u[i], -u[j] * D, h[j, i])))
    verts.append(row)
bm.verts.ensure_lookup_table()
col = bm.loops.layers.color.new('col')
def tint(ui, vj):
    x, y = math.floor(ui), math.floor(vj)
    t = (vj - ui) / 3.0                     # >0 living side
    t = max(-1, min(1, t))
    n = noise.noise(Vector((ui * 0.35, vj * 0.35, 3.0)))
    live = (0.20 + 0.05 * n, 0.42 + 0.08 * n, 0.12, 1)
    dead = (0.36 + 0.05 * n, 0.31 + 0.04 * n, 0.22, 1)
    a = (t + 1) / 2
    c = [dead[k] * (1 - a) + live[k] * a for k in range(4)]
    kd = kind(x, y)
    if kd in '~=': c = [c[0] * 0.6 + 0.20, c[1] * 0.6 + 0.17, c[2] * 0.6 + 0.12, 1]   # wet sand / pebbles
    if kd == 'o': c = [c[0] * 0.75 + 0.06, c[1] * 0.75 + 0.07, c[2] * 0.75 + 0.03, 1]
    return c
for j in range(W - 1):
    for i in range(W - 1):
        f = bm.faces.new((verts[j][i], verts[j][i + 1], verts[j + 1][i + 1], verts[j + 1][i]))
        for l in f.loops:
            co = l.vert.co; c = tint(co.x, -co.y / D)
            l[col] = c
bm.to_mesh(me); bm.free()
terr = bpy.data.objects.new('terrain', me); scn.collection.objects.link(terr)
for p in me.polygons: p.use_smooth = True
# ---------- terrain material: vertex colour grass/dead grass, rock on steep faces
mat = bpy.data.materials.get('forest_ground') or bpy.data.materials.new('forest_ground'); mat.use_nodes = True
nt = mat.node_tree; nt.nodes.clear()
out = nt.nodes.new('ShaderNodeOutputMaterial'); bsdf = nt.nodes.new('ShaderNodeBsdfPrincipled')
vc = nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'col'
geo = nt.nodes.new('ShaderNodeNewGeometry'); sep = nt.nodes.new('ShaderNodeSeparateXYZ')
ramp = nt.nodes.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].position = 0.30; ramp.color_ramp.elements[1].position = 0.45
tex = nt.nodes.new('ShaderNodeTexNoise'); tex.inputs['Scale'].default_value = 6.0
rockc = nt.nodes.new('ShaderNodeMixRGB'); rockc.blend_type = 'MULTIPLY'
rockc.inputs[1].default_value = (0.26, 0.23, 0.20, 1); rockc.inputs['Fac'].default_value = 0.5
grain = nt.nodes.new('ShaderNodeTexNoise'); grain.inputs['Scale'].default_value = 40.0
gmul = nt.nodes.new('ShaderNodeMixRGB'); gmul.blend_type = 'OVERLAY'; gmul.inputs['Fac'].default_value = 0.35
mix = nt.nodes.new('ShaderNodeMixRGB')
L = nt.links
L.new(geo.outputs['Normal'], sep.inputs[0]); L.new(sep.outputs['Z'], ramp.inputs[0])
L.new(tex.outputs['Color'], rockc.inputs[2])
L.new(vc.outputs['Color'], gmul.inputs[1]); L.new(grain.outputs['Color'], gmul.inputs[2])
L.new(ramp.outputs['Color'], mix.inputs['Fac']); L.new(rockc.outputs['Color'], mix.inputs[1]); L.new(gmul.outputs['Color'], mix.inputs[2])
L.new(mix.outputs['Color'], bsdf.inputs['Base Color']); bsdf.inputs['Roughness'].default_value = 0.95
L.new(bsdf.outputs['BSDF'], out.inputs['Surface'])
me.materials.append(mat)
# ---------- water: river and the shallow pool around the duel stone
wm = bpy.data.meshes.new('water'); bm = bmesh.new()
vs = [bm.verts.new((x, -y * D, -0.07)) for x, y in ((-1, -1), (25, -1), (25, 25), (-1, 25))]
bm.faces.new(vs); bm.to_mesh(wm); bm.free()
water = bpy.data.objects.new('water', wm); scn.collection.objects.link(water)
wmat = bpy.data.materials.get('forest_water') or bpy.data.materials.new('forest_water'); wmat.use_nodes = True
b = wmat.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (0.10, 0.34, 0.40, 1)
b.inputs['Roughness'].default_value = 0.08; b.inputs['Alpha'].default_value = 0.72
try: wmat.surface_render_method = 'BLENDED'
except Exception: pass
wm.materials.append(wmat)
# ---------- camera and light
cam_d = bpy.data.cameras.new('cam'); cam_d.type = 'ORTHO'
WT, HT = 27.0, 28.0                       # image size in squares: 1.5 margin left/right, 2.5 top, 1.5 bottom
cam_d.ortho_scale = max(WT, HT)
cam = bpy.data.objects.new('cam', cam_d); scn.collection.objects.link(cam); scn.camera = cam
dirv = Vector((0, math.sin(TH), -math.cos(TH)))
vc_ = -11.5                                 # screen height of the image centre (row 0 top edge = 0)
p0 = Vector((12.0, vc_ / math.cos(TH), 0))
cam.location = p0 - dirv * 60
cam.rotation_euler = (TH, 0, 0)
scn.render.resolution_x = int(WT * 64); scn.render.resolution_y = int(HT * 64); scn.render.resolution_percentage = 100
sun_d = bpy.data.lights.new('sun', 'SUN'); sun_d.energy = 3.2; sun_d.angle = math.radians(8)
sun = bpy.data.objects.new('sun', sun_d); scn.collection.objects.link(sun); sun.rotation_euler = (math.radians(40), math.radians(-25), math.radians(-30))
wd = bpy.data.worlds.get('forest_sky') or bpy.data.worlds.new('forest_sky'); wd.use_nodes = True
wd.node_tree.nodes['Background'].inputs[0].default_value = (0.55, 0.65, 0.75, 1); wd.node_tree.nodes['Background'].inputs[1].default_value = 0.9
scn.world = wd
scn.render.engine = 'BLENDER_EEVEE'
try:
    scn.eevee.use_shadows = True
except Exception: pass
scn.view_settings.view_transform = 'Standard'


# Co Realm - Whisperwood forest stage. Part 2: hand-shaped trees, bushes, rocks, grass, duel stones; then placement.
from mathutils import Matrix
GRID = open(r'C:\Users\houawan\Downloads\CoRealm3D\forest\grid.txt').read().strip()
K, H = GRID.split('@'); K = K.split('|'); H = [[int(c) for c in r] for r in H.split('|')]
N = 24; TH = math.radians(35.0); D = 1 / math.cos(TH); LV = 0.4 / math.sin(TH)
scn = bpy.data.scenes['FOREST']
for o in list(scn.collection.all_objects):
    if o.name.startswith(('veg_', 'lib_')): bpy.data.objects.remove(o, do_unlink=True)
for m in list(bpy.data.meshes):
    if m.name.startswith('lib_') and m.users == 0: bpy.data.meshes.remove(m)
def vmat():
    m = bpy.data.materials.get('forest_veg') or bpy.data.materials.new('forest_veg'); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    o = nt.nodes.new('ShaderNodeOutputMaterial'); b = nt.nodes.new('ShaderNodeBsdfPrincipled')
    a = nt.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'col'
    nt.links.new(a.outputs['Color'], b.inputs['Base Color']); b.inputs['Roughness'].default_value = 0.9
    nt.links.new(b.outputs['BSDF'], o.inputs['Surface']); return m
VMAT = vmat()
class Mk:
    """collects geometry for one asset, every face gets a vertex colour"""
    def __init__(s): s.bm = bmesh.new(); s.col = s.bm.loops.layers.color.new('col')
    def face(s, vs, c):
        f = s.bm.faces.new(vs)
        for l in f.loops: l[s.col] = c
        return f
    def tube(s, pts, radii, c, sides=6, jitter=0.0, rnd=None):
        rings = []
        for i, p in enumerate(pts):
            t = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
            a = t.orthogonal().normalized(); b = t.cross(a)
            ring = []
            for k in range(sides):
                ang = 2 * math.pi * k / sides + i * 0.4
                r = radii[i] * (1 + (rnd.uniform(-jitter, jitter) if rnd else 0))
                ring.append(s.bm.verts.new(p + (a * math.cos(ang) + b * math.sin(ang)) * r))
            rings.append(ring)
        for i in range(len(rings) - 1):
            for k in range(sides):
                cc = [c[0] * (0.85 + 0.15 * i / len(rings)), c[1] * (0.85 + 0.15 * i / len(rings)), c[2], 1]
                s.face((rings[i][k], rings[i][(k + 1) % sides], rings[i + 1][(k + 1) % sides], rings[i + 1][k]), cc)
        s.face(list(reversed(rings[0])), c)
        tip = s.bm.verts.new(pts[-1] + (pts[-1] - pts[-2]).normalized() * radii[-1])
        for k in range(sides): s.face((rings[-1][k], rings[-1][(k + 1) % sides], tip), c)
    def blob(s, center, rad, squash, c_top, c_bot, rnd, detail=2, bump=0.28):
        tmp = bmesh.new(); bmesh.ops.create_icosphere(tmp, subdivisions=detail, radius=1.0)
        seed = Vector((rnd.uniform(0, 99), rnd.uniform(0, 99), rnd.uniform(0, 99)))
        vmap = {}
        for v in tmp.verts:
            d = v.co.normalized(); n = noise.noise(d * 1.7 + seed)
            co = Vector((d.x * rad.x, d.y * rad.y, d.z * rad.z * squash)) * (1 + bump * n)
            vmap[v] = s.bm.verts.new(center + co)
        for f in tmp.faces:
            vs = [vmap[v] for v in f.verts]
            z = sum(v.co.z for v in f.verts) / 3
            t = max(0, min(1, (z + 0.6) / 1.4)); rr = rnd.uniform(-0.03, 0.03)
            c = [c_bot[k] * (1 - t) + c_top[k] * t + rr for k in range(3)] + [1]
            s.face(vs, c)
        tmp.free()
    def done(s, name):
        me = bpy.data.meshes.new('lib_' + name); s.bm.to_mesh(me); s.bm.free()
        for p in me.polygons: p.use_smooth = False
        me.materials.append(VMAT); return me
BARK = (0.30, 0.20, 0.12, 1); DBARK = (0.30, 0.27, 0.24, 1)
def spine(rnd, base, height, lean, segs):
    pts = []; d = Vector((rnd.uniform(-lean, lean), rnd.uniform(-lean, lean), 1)).normalized()
    p = base.copy()
    for i in range(segs + 1):
        pts.append(p.copy()); d = (d + Vector((rnd.uniform(-.25, .25), rnd.uniform(-.25, .25), 0.15))).normalized()
        p = p + d * (height / segs)
    return pts
def leafy_tree(seed, size=1.0):
    rnd = random.Random(seed); m = Mk()
    pts = spine(rnd, Vector((0, 0, -0.1)), 0.9 * size, 0.15, 5)
    m.tube(pts, [0.16 * size * (1 - i / 7) + 0.03 for i in range(len(pts))], BARK, 7, 0.12, rnd)
    for r in range(3):  # roots flaring out
        a = rnd.uniform(0, 6.28); q = [Vector((0, 0, 0.12 * size)), Vector((math.cos(a) * .18 * size, math.sin(a) * .18 * size, 0.02)), Vector((math.cos(a) * .3 * size, math.sin(a) * .3 * size, -0.05))]
        m.tube(q, [0.06 * size, 0.04 * size, 0.02 * size], BARK, 5)
    top = pts[-1]; g1 = (0.16 + rnd.uniform(-.03, .03), 0.42 + rnd.uniform(-.05, .05), 0.12, 1); g0 = (0.06, 0.20, 0.07, 1)
    for k in range(rnd.randint(5, 7)):
        off = Vector((rnd.uniform(-.38, .38), rnd.uniform(-.38, .38), rnd.uniform(-.1, .35))) * size
        r = rnd.uniform(0.32, 0.46) * size
        m.blob(top + off, Vector((r, r, r)), 0.8, g1, g0, rnd)
    return m.done('leafy%d' % seed)
def dead_tree(seed, size=1.0):
    rnd = random.Random(seed); m = Mk()
    pts = spine(rnd, Vector((0, 0, -0.1)), 1.1 * size, 0.2, 6)
    m.tube(pts, [0.15 * size * (1 - i / 8) + 0.02 for i in range(len(pts))], DBARK, 6, 0.15, rnd)
    def branch(p, d, l, r, depth):
        q = [p]; dd = d.copy()
        for i in range(3):
            dd = (dd + Vector((rnd.uniform(-.5, .5), rnd.uniform(-.5, .5), rnd.uniform(-.1, .3)))).normalized(); q.append(q[-1] + dd * l / 3)
        m.tube(q, [r, r * .7, r * .45, r * .25], DBARK, 5)
        if depth > 0:
            for k in range(2): branch(q[-1], dd, l * .62, r * .5, depth - 1)
    for k in range(rnd.randint(3, 5)):
        i = rnd.randint(2, len(pts) - 1); a = rnd.uniform(0, 6.28)
        branch(pts[i], Vector((math.cos(a), math.sin(a), rnd.uniform(.2, .9))).normalized(), rnd.uniform(.4, .65) * size, .05 * size, 2)
    for k in range(rnd.randint(1, 3)):   # a few clumps of dry orange leaves
        off = Vector((rnd.uniform(-.4, .4), rnd.uniform(-.4, .4), rnd.uniform(.0, .3))) * size
        r = rnd.uniform(.12, .2) * size
        m.blob(pts[-1] + off, Vector((r, r, r)), .7, (0.55, 0.30, 0.10, 1), (0.30, 0.15, 0.06, 1), rnd, 1, .4)
    return m.done('dead%d' % seed)
def pine(seed, size=1.0, dead=False):
    rnd = random.Random(seed); m = Mk(); hgt = 1.9 * size
    m.tube([Vector((0, 0, -.1)), Vector((0, 0, hgt * .5)), Vector((0, 0, hgt))], [.1 * size, .07 * size, .02], DBARK if dead else BARK, 6)
    tiers = 5
    for t in range(tiers):
        z = hgt * (.22 + .72 * t / tiers); R = .62 * size * (1 - t / (tiers + .6))
        ring = []; sides = 9
        for k in range(sides):
            a = 6.283 * k / sides + rnd.uniform(-.15, .15); rr = R * (1 if k % 2 == 0 else .72) * rnd.uniform(.85, 1.1)
            ring.append(m.bm.verts.new((math.cos(a) * rr, math.sin(a) * rr, z - .16 * size)))
        apex = m.bm.verts.new((rnd.uniform(-.03, .03), rnd.uniform(-.03, .03), z + .32 * size))
        cg = (0.30, 0.26, 0.20, 1) if dead else (0.08 + rnd.uniform(0, .04), 0.27 + rnd.uniform(-.04, .04), 0.13, 1)
        for k in range(sides):
            m.face((ring[k], ring[(k + 1) % sides], apex), cg)
        m.face(list(reversed(ring)), (cg[0] * .6, cg[1] * .6, cg[2] * .6, 1))
    return m.done(('dpine' if dead else 'pine') + str(seed))
def bush(seed, dead=False, size=1.0):
    rnd = random.Random(seed); m = Mk()
    if not dead:
        for k in range(rnd.randint(3, 5)):
            off = Vector((rnd.uniform(-.25, .25), rnd.uniform(-.25, .25), .12)) * size; r = rnd.uniform(.14, .22) * size
            m.blob(off, Vector((r, r, r)), .8, (0.22, 0.50, 0.16, 1), (0.08, 0.24, 0.08, 1), rnd, 2, .3)
        for k in range(rnd.randint(0, 4)):   # berries
            p = Vector((rnd.uniform(-.25, .25), rnd.uniform(-.25, .25), rnd.uniform(.2, .32))) * size
            m.blob(p, Vector((.03, .03, .03)) * size, 1, (0.75, 0.08, 0.10, 1), (0.5, 0.05, 0.05, 1), rnd, 1, 0)
    else:
        for k in range(rnd.randint(6, 9)):   # thorny bramble loops
            a = rnd.uniform(0, 6.28); r0 = rnd.uniform(.05, .3) * size
            q = [Vector((math.cos(a) * r0, math.sin(a) * r0, 0))]
            for i in range(4):
                a += rnd.uniform(.4, 1.1); q.append(Vector((math.cos(a) * r0 * 1.1, math.sin(a) * r0 * 1.1, (.1 + .1 * i) * size * rnd.uniform(.6, 1.2))))
            m.tube(q, [.025 * size] * 5, (0.25, 0.18, 0.15, 1), 4)
            for p in q[1:]:   # thorns
                d = Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(0, 1))).normalized()
                m.tube([p, p + d * .07 * size], [.012 * size, .002], (0.35, 0.28, 0.22, 1), 3)
    return m.done(('bramble' if dead else 'bush') + str(seed))
def rock(seed, size=1.0, moss=True):
    rnd = random.Random(seed); m = Mk()
    r = Vector((rnd.uniform(.35, .5), rnd.uniform(.3, .45), rnd.uniform(.25, .38))) * size
    m.blob(Vector((0, 0, r.z * .4)), r, 1, (0.32, 0.40, 0.22, 1) if moss else (0.52, 0.50, 0.47, 1), (0.36, 0.34, 0.32, 1), rnd, 1, .35)
    return m.done('rock%d' % seed)
def tuft(seed, dead=False):
    rnd = random.Random(seed); m = Mk()
    for k in range(rnd.randint(5, 8)):
        a = rnd.uniform(0, 6.28); l = rnd.uniform(.08, .16); lean = rnd.uniform(.02, .07)
        b0 = Vector((math.cos(a) * .02, math.sin(a) * .02, 0)); w = Vector((-math.sin(a), math.cos(a), 0)) * .012
        tip = Vector((math.cos(a) * lean, math.sin(a) * lean, l))
        c = (0.55 + rnd.uniform(-.05, .05), 0.47, 0.25, 1) if dead else (0.25 + rnd.uniform(-.04, .04), 0.55 + rnd.uniform(-.05, .05), 0.16, 1)
        m.face([m.bm.verts.new(b0 - w), m.bm.verts.new(b0 + w), m.bm.verts.new(tip)], c)
    if not dead and rnd.random() < .35:  # a little flower
        m.blob(Vector((0, 0, .15)), Vector((.025, .025, .02)), 1, rnd.choice([(0.95, 0.9, 0.3, 1), (0.95, 0.6, 0.8, 1), (0.7, 0.75, 1, 1)]), (0.9, 0.9, 0.9, 1), rnd, 1, 0)
    return m.done(('dtuft' if dead else 'tuft') + str(seed))
def standing_stone(seed):
    rnd = random.Random(seed); m = Mk(); sides = 7; hgt = rnd.uniform(.55, .75)
    prof = [rnd.uniform(.85, 1.15) for k in range(sides)]
    rings = []
    for z, sc in ((0, 1.0), (hgt * .6, .85), (hgt, .55)):
        rings.append([m.bm.verts.new((math.cos(6.283 * k / sides) * .13 * prof[k] * sc, math.sin(6.283 * k / sides) * .09 * prof[k] * sc, z)) for k in range(sides)])
    c = (0.50, 0.52, 0.55, 1)
    for i in range(2):
        for k in range(sides): m.face((rings[i][k], rings[i][(k + 1) % sides], rings[i + 1][(k + 1) % sides], rings[i + 1][k]), c)
    m.face(rings[2], (0.55, 0.58, 0.6, 1)); return m.done('stone%d' % seed)
LIB = {}
def lib(kind, n, fn):
    LIB[kind] = [fn(i) for i in range(n)]
lib('leafy', 6, lambda i: leafy_tree(100 + i))
lib('bigleafy', 4, lambda i: leafy_tree(200 + i, 1.5))
lib('dead', 6, lambda i: dead_tree(300 + i))
lib('bigdead', 4, lambda i: dead_tree(400 + i, 1.4))
lib('pine', 4, lambda i: pine(500 + i, 1.2))
lib('dpine', 4, lambda i: pine(600 + i, 1.2, True))
lib('bush', 5, lambda i: bush(700 + i))
lib('bramble', 5, lambda i: bush(800 + i, True))
lib('rock', 5, lambda i: rock(900 + i))
lib('drock', 5, lambda i: rock(950 + i, 1.0, False))
lib('tuft', 6, lambda i: tuft(1000 + i))
lib('dtuft', 6, lambda i: tuft(1100 + i, True))
lib('stone', 6, lambda i: standing_stone(1200 + i))
result = {k: len(v) for k, v in LIB.items()}

# Part 3: place everything on the terrain (needs part 2's LIB in the same run)
terr = bpy.data.objects['terrain']; inv = terr.matrix_world.inverted()
def gz(wx, wy):
    hit, loc, nor, idx = terr.ray_cast(inv @ Vector((wx, wy, 50)), Vector((0, 0, -1)))
    return (terr.matrix_world @ loc).z if hit else 0.0
coll = bpy.data.collections.get('forest_veg') or bpy.data.collections.new('forest_veg')
if coll.name not in scn.collection.children: scn.collection.children.link(coll)
for o in list(coll.objects): bpy.data.objects.remove(o, do_unlink=True)
CNT = {'n': 0}
# everything goes into a few merged meshes (thousands of separate objects crashed Blender on the first try)
BUCKET = {}
def put(kind, tx, ty, rnd, s=1.0, sz=None):
    me = rnd.choice(LIB[kind]); wx, wy = tx, -ty * D; CNT['n'] += 1
    sc = s * rnd.uniform(.85, 1.15)
    mat = Matrix.Translation((wx, wy, gz(wx, wy))) @ Matrix.Rotation(rnd.uniform(0, 6.283), 4, 'Z') @ Matrix.Diagonal((sc, sc, sc if sz is None else sz * sc, 1))
    grp = 'big' if kind in ('pine', 'dpine', 'bigleafy', 'bigdead', 'leafy', 'dead') else ('small' if kind in ('tuft', 'dtuft') else 'mid')
    BUCKET.setdefault(grp, []).append((me, mat))
def kind(x, y): return K[y][x] if 0 <= x < N and 0 <= y < N else 'X'
def canon(x, y):
    for a, b in ((x, y), (N - 1 - x, N - 1 - y), (y, x), (N - 1 - y, N - 1 - x)):
        if a <= b and a + b <= N - 1: return (a, b)
    return (x, y)
ROCKS = {(1, 1), (1, 2), (2, 2), (1, 3), (1, 7), (1, 8)}
rnd = random.Random(42)
M = 4
for ty in range(-M, N + M):
    for tx in range(-M, N + M):
        k = kind(tx, ty); live = (ty + .5) > (tx + .5) if k != 'X' else (ty > tx)
        cxy = (tx + .5, ty + .5)
        def at(dx=0.0, dy=0.0): return (cxy[0] + dx, cxy[1] + dy)
        if k == 'X' or (k == '#' and (tx in (0, N - 1) or ty in (0, N - 1))):
            # the wall of forest around the stage: thick, tall, nobody walks through it
            below = ty - (N - 1)            # rows in front of the grid (trees there hide the grid)
            if k == '#':
                # border ring inside the grid: low thicket and rocks so pieces next to it stay visible
                for i in range(2): put('bush' if live else 'bramble', *at(rnd.uniform(-.35, .35), rnd.uniform(-.35, .35)), rnd, 1.2)
                if rnd.random() < .5: put('rock' if live else 'drock', *at(rnd.uniform(-.3, .3), rnd.uniform(-.3, .3)), rnd, .7)
                if ty != N - 1: put('leafy' if live else 'dead', *at(rnd.uniform(-.2, .2), rnd.uniform(-.2, .2)), rnd, .75)
            elif below in (1, 2):
                for i in range(2): put('bush' if live else 'bramble', *at(rnd.uniform(-.45, .45), rnd.uniform(-.45, .45)), rnd, 1.3)
            else:
                for i in range(2):
                    p = at(rnd.uniform(-.45, .45), rnd.uniform(-.45, .45))
                    if live: put(rnd.choice(['pine', 'leafy', 'bigleafy']), *p, rnd, rnd.uniform(.8, 1.05))
                    else: put(rnd.choice(['dpine', 'dead', 'bigdead']), *p, rnd, rnd.uniform(.8, 1.05))
                put('bush' if live else 'bramble', *at(rnd.uniform(-.4, .4), rnd.uniform(-.4, .4)), rnd, 1.2)
        elif k == '#':
            if canon(tx, ty) in ROCKS:
                put('rock' if live else 'drock', *at(), rnd, 1.9, .9)
                put('rock' if live else 'drock', *at(rnd.uniform(-.3, .3), .3), rnd, .9)
                put('bush' if live else 'bramble', *at(.25, -.25), rnd, .9)
            else:
                put('bigleafy' if live else 'bigdead', *at(rnd.uniform(-.08, .08), rnd.uniform(-.08, .08)), rnd, .72)
                put('bush' if live else 'bramble', *at(rnd.uniform(-.3, .3), .3), rnd, .8)
        elif k == 't':
            for i in range(3):
                put('bush' if live else 'bramble', *at(rnd.uniform(-.32, .32), rnd.uniform(-.32, .32)), rnd, rnd.uniform(.9, 1.2))
            for i in range(3): put('tuft' if live else 'dtuft', *at(rnd.uniform(-.45, .45), rnd.uniform(-.45, .45)), rnd, 1.3)
        elif k == '.':
            for i in range(rnd.randint(3, 6)): put('tuft' if live else 'dtuft', *at(rnd.uniform(-.48, .48), rnd.uniform(-.48, .48)), rnd, rnd.uniform(.9, 1.4))
            if rnd.random() < .12: put('rock' if live else 'drock', *at(rnd.uniform(-.35, .35), rnd.uniform(-.35, .35)), rnd, .35)
        elif k == '=':
            for i in range(3): put('drock', *at(rnd.uniform(-.35, .35), rnd.uniform(-.35, .35)), rnd, .42, .35)
        elif k == '~':
            if rnd.random() < .25: put('drock', *at(rnd.uniform(-.35, .35), rnd.uniform(-.35, .35)), rnd, .3, .6)
# duel ring: standing stones around the centre clearing
for i in range(10):
    a = 6.283 * i / 10 + .3; r = 3.55
    put('stone', 12 + math.cos(a) * r, 12 + math.sin(a) * r, rnd, 1.6)
for grp, items in BUCKET.items():
    bm = bmesh.new()
    for me, mat in items:
        tmp = bmesh.new(); tmp.from_mesh(me); bmesh.ops.transform(tmp, matrix=mat, verts=tmp.verts)
        tme = bpy.data.meshes.new('tmp'); tmp.to_mesh(tme); tmp.free(); bm.from_mesh(tme); bpy.data.meshes.remove(tme)
    out = bpy.data.meshes.new('veg_' + grp); bm.to_mesh(out); bm.free(); out.materials.append(VMAT)
    for p in out.polygons: p.use_smooth = False
    coll.objects.link(bpy.data.objects.new('veg_' + grp, out))
bpy.ops.wm.save_as_mainfile(filepath=r'C:\Users\houawan\Downloads\CoRealm3D\forest\forest_stage.blend', copy=True)


import sys
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
pct = int(argv[0]) if argv else 50
for s in list(bpy.data.scenes):
    if s.name != 'FOREST': bpy.data.scenes.remove(s)
scn.render.resolution_percentage = pct
bpy.ops.wm.save_as_mainfile(filepath=r'C:\Users\houawan\Downloads\CoRealm3D\forest\forest_stage.blend')
scn.render.filepath = r'C:\Users\houawan\Downloads\CoRealm3D\forest\render_%d.png' % pct
bpy.ops.render.render(write_still=True, scene='FOREST')
print('FOREST_DONE', CNT['n'])
