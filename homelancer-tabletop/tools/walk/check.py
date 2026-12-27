# The flicker test. Two surfaces that face the same way in the same place fight over which one you see, and that's the flicker. This finds every such spot in the 3D pieces.
# python3 check.py <library folder> [card ...]      prints every pair bigger than a thumbnail, and fails if there is one
import sys, os, json, glob, collections, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from coplane import clashes
D = sys.argv[1]; ids = sys.argv[2:] or sorted(os.path.basename(f)[:-5] for f in glob.glob(D + '/*.gltf')); T = {5126: np.float32, 5125: np.uint32, 5123: np.uint16, 5121: np.uint8}; N = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def tris(i):
    g = json.load(open(f'{D}/{i}.gltf')); b = open(f'{D}/{i}.bin', 'rb').read(); out = []
    def acc(k): a = g['accessors'][k]; v = g['bufferViews'][a['bufferView']]; return np.frombuffer(b, T[a['componentType']], a['count'] * N[a['type']], v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, N[a['type']])
    for n in g['nodes']:
        if 'mesh' not in n: continue
        for p in g['meshes'][n['mesh']]['primitives']: V = acc(p['attributes']['POSITION']).astype(float); out.append((g['materials'][p['material']]['name'], V[acc(p['indices']).ravel()].reshape(-1, 3, 3)))
    return out
bad = 0
for i in ids:
    M = tris(i); names = [n for n, t in M for _ in t]; X = np.concatenate([t for _, t in M]); found = collections.Counter(); where = {}
    for a, b, v in clashes(X): m = tuple(sorted((names[a], names[b]))); found[m] += v; where.setdefault(m, X[a].mean(0).round(2).tolist())
    real = {m: s for m, s in found.items() if s > .01}; bad += len(real)
    print(i, len(X), 'surfaces,', 'clean' if not real else '  '.join(f'{a} on {b} {s:.2f} at {where[(a, b)]}' for (a, b), s in sorted(real.items(), key=lambda q: -q[1])), flush=True)
sys.exit(bad > 0)
