# Finds surfaces that face the same way in the same place. That's what flickers in 3D: the screen can't decide which one is in front.
import numpy as np, shapely
from shapely import STRtree
NEAR, AREA = .004, .004
def clashes(X, NEAR=NEAR):   # X: triangles (n, 3, 3), z or y up, it doesn't matter. Gives pairs (a, b, how much they overlap)
    c = np.cross(X[:, 1] - X[:, 0], X[:, 2] - X[:, 0]); L = np.linalg.norm(c, axis=1); ok = np.where(L > AREA)[0]; n = c[ok] / L[ok, None]; d = np.einsum('ij,ij->i', n, X[ok].mean(1)); out = {}
    for shift, turn in ((0, .25), (.5, .25), (0, .75), (.5, .75)):   # four passes, so nothing is missed on the edge of a group
        k = np.concatenate([np.floor(n * 100 + turn), np.floor(d / .02 + shift)[:, None]], 1).astype(np.int64); _, inv, cnt = np.unique(k, axis=0, return_inverse=True, return_counts=True); inv = inv.ravel(); order = np.argsort(inv, kind='stable'); at = np.concatenate([[0], np.cumsum(cnt)])
        for g in np.where(cnt > 1)[0]:
            a = order[at[g]:at[g + 1]]; u = n[a[0]]; e = np.cross(u, [0, 1, 0] if abs(u[1]) < .9 else [1, 0, 0]); e /= np.linalg.norm(e); f = np.cross(u, e); P = X[ok[a]]; Q = np.stack([P @ e, P @ f], -1); S = shapely.polygons(Q); S = np.where(shapely.is_valid(S), S, shapely.buffer(S, 0)); i, j = STRtree(S).query(S, predicate='intersects'); m = (i < j); i, j = i[m], j[m]; m = abs(d[a[i]] - d[a[j]]) < NEAR; i, j = i[m], j[m]
            if not len(i): continue
            s = shapely.area(shapely.intersection(S[i], S[j]))
            for p, q, v in zip(i[s > AREA], j[s > AREA], s[s > AREA]): out[(int(ok[a[p]]), int(ok[a[q]]))] = float(v)
    return [(a, b, v) for (a, b), v in out.items()]
