import sys, math, numpy as np, trimesh, cv2, ctypes, os, subprocess
C = r'''
#include <math.h>
void ras(int nf,const int*F,const float*P,const float*UV,const float*N,int S,float*zb,int*fid,float*bu){
 for(int i=0;i<nf;i++){const float*a=P+3*F[3*i],*b=P+3*F[3*i+1],*c=P+3*F[3*i+2];
  float d=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]); if(fabsf(d)<1e-9)continue;
  int x0=fmaxf(0,floorf(fminf(a[0],fminf(b[0],c[0])))),x1=fminf(S-1,ceilf(fmaxf(a[0],fmaxf(b[0],c[0])))),y0=fmaxf(0,floorf(fminf(a[1],fminf(b[1],c[1])))),y1=fminf(S-1,ceilf(fmaxf(a[1],fmaxf(b[1],c[1]))));
  for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){float X=x+.5f,Y=y+.5f,u=((b[1]-c[1])*(X-c[0])+(c[0]-b[0])*(Y-c[1]))/d,v=((c[1]-a[1])*(X-c[0])+(a[0]-c[0])*(Y-c[1]))/d,w=1-u-v;
   if(u<-.001f||v<-.001f||w<-.001f)continue; float z=u*a[2]+v*b[2]+w*c[2]; int k=y*S+x; if(z>zb[k]){zb[k]=z;fid[k]=i;bu[2*k]=u;bu[2*k+1]=v;}}}}
'''
if not os.path.exists('/tmp/gx/ras.so'):
    open('/tmp/gx/ras.c', 'w').write(C); subprocess.check_call('gcc -O3 -march=native -ffast-math -shared -fPIC -o /tmp/gx/ras.so /tmp/gx/ras.c -lm', shell=True)
L = ctypes.CDLL('/tmp/gx/ras.so')
def rot(ax, a):
    c, s = math.cos(math.radians(a)), math.sin(math.radians(a))
    return np.array({'x': [[1, 0, 0], [0, c, -s], [0, s, c]], 'y': [[c, 0, s], [0, 1, 0], [-s, 0, c]]}[ax])
def render(path, out, size=900, yaw=35, pitch=28, ss=2):
    sc = trimesh.load(path); ms = [g for g in sc.dump()] if hasattr(sc, 'dump') else [sc]
    V = np.vstack([m.vertices for m in ms]); c = (V.max(0) + V.min(0)) / 2; R = rot('x', pitch) @ rot('y', yaw); S = size * ss
    q = (V - c) @ R.T; k = S * .94 / max(np.ptp(q[:, 0]), np.ptp(q[:, 1])); mid = (q.max(0) + q.min(0)) / 2
    zb = np.full(S * S, -1e9, np.float32); col = np.zeros((S * S, 3), np.float32); nn = np.zeros((S * S, 3), np.float32); em = np.zeros((S * S, 3), np.float32); hit = np.zeros(S * S, bool)
    for m in ms:
        p = ((m.vertices - c) @ R.T - mid) * k; p = np.stack([p[:, 0] + S / 2, S / 2 - p[:, 1], p[:, 2]], 1).astype(np.float32).copy(order='C')
        F = np.ascontiguousarray(m.faces, np.int32); fid = np.full(S * S, -1, np.int32); bu = np.zeros((S * S, 2), np.float32)
        f_ = lambda a: a.ctypes.data_as(ctypes.c_void_p); L.ras(len(F), f_(F), f_(p), None, None, S, f_(zb), f_(fid), f_(bu))
        i = np.where(fid >= 0)[0]
        if not len(i): continue
        f = F[fid[i]]; b = np.column_stack([bu[i], 1 - bu[i].sum(1)]); hit[i] = True
        n = (m.vertex_normals @ R.T).astype(np.float32); n = (n[f] * b[..., None]).sum(1); nn[i] = n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-9)
        mat = getattr(m.visual, 'material', None); t = getattr(mat, 'baseColorTexture', None); uv = getattr(m.visual, 'uv', None)
        def samp(t):
            T = np.asarray(t.convert('RGB')); h, w = T.shape[:2]; u = (uv[f] * b[..., None]).sum(1); return T[(((1 - u[:, 1]) % 1) * (h - 1)).astype(int), ((u[:, 0] % 1) * (w - 1)).astype(int)].astype(np.float32)
        col[i] = samp(t) if t is not None and uv is not None else 150
        e = getattr(mat, 'emissiveTexture', None); em[i] = samp(e) if e is not None and uv is not None else 0
    nn[nn[:, 2] < 0] *= [1, 1, -1]
    l1 = np.array([-.5, .65, .57]); l2 = np.array([.8, -.1, .3]); d1 = np.clip(nn @ l1, 0, 1); d2 = np.clip(nn @ l2, 0, 1); rim = (1 - np.clip(nn[:, 2], 0, 1)) ** 3; h = np.array([-.28, .37, .88]); sp = np.clip(nn @ h, 0, 1) ** 40
    o = col * (.32 + 1.25 * d1[:, None]) + col * d2[:, None] * np.array([.25, .4, .6]) + rim[:, None] * np.array([40, 75, 110]) + sp[:, None] * 60 + em
    o = 255 * (np.clip(o / 255, 0, 2) / 1.0) ** .88; im = np.dstack([np.clip(o, 0, 255).reshape(S, S, 3)[..., ::-1], hit.reshape(S, S) * 255.]).astype(np.float32)
    im[..., :3] *= im[..., 3:] / 255; im = cv2.resize(im, (size, size), interpolation=cv2.INTER_AREA); al = im[..., 3:]; im[..., :3] = np.where(al > 0, im[..., :3] * 255 / np.maximum(al, 1), 0)
    ys, xs = np.where(al[..., 0] > 3); im = im[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    cv2.imwrite(out, np.clip(im, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 84])
if __name__ == '__main__':
    render(sys.argv[1], sys.argv[2], *[float(x) if '.' in x else int(x) for x in sys.argv[3:]])
