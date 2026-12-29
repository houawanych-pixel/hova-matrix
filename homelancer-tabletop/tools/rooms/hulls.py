import json,re,numpy as np
from PIL import Image
from scipy.signal import fftconvolve
from scipy import ndimage as N
H='/home/claude/hova-matrix/homelancer-tabletop/'
m=json.loads(re.search(r'ROOM_MAPS = (.*?);\n',open(H+'rooms/maps.js').read(),re.S).group(1)); C={c['id']:c for c in json.loads(re.search(r'ROOM_CARDS = (\[.*?\]);\n',open(H+'rooms/cards.js').read(),re.S).group(1))}
SH={'liberty-hub':'st-customs','senate-station':'st-senate','fleet-hq':'st-fleethq','customs-station':'st-unitymil','haven-station':'st-unitytrade','liberator-freeport':'st-libmil','liberator-relay':'st-libcap','mine':'fc-elhg','shaft':'fc-elcc','cold':'fc-crystal','dome':'fc-dome','shaft2':'fc-unhg','relay':'fc-uncc','city':'fc-capitol'}
F={'ship':'imperium','unity':'unity','orion':'orion'}; out={}
for k,v in m.items():
    d,*r=k.split('/'); n=SH.get(k) or F[d]+'-'+(r[0] if r else 'capital'); M=np.load(f'out/{n}.npy')
    R=[]
    for p in v['p']:
        t=p[0][0]=='2' and p[0]!='20'; w,h=(8,8) if t else (24,16); w,h=(h,w) if p[3]%2 else (w,h); x=p[1]-1000*round(p[1]/1000); R.append((x,p[2],w,h))
    x0=min(a[0] for a in R)-2;y0=min(a[1] for a in R)-2;x1=max(a[0]+a[2] for a in R)+2;y1=max(a[1]+a[3] for a in R)+2
    U=np.zeros((y1-y0,x1-x0)); 
    for a,b,w,h in R: U[b-y0-1:b-y0+h+1,a-x0-1:a-x0+w+1]=1
    best=None
    for rot in range(4):
        Q=np.rot90(M,-rot)
        for asp in (1,.85,1.18,.72,1.39):
            for s in range(50,330,5):                                       # squares across
                W,Hh=int(s*asp**.5),int(s/asp**.5)
                if W*Hh<U.sum() or best and W*Hh*(1+.25*abs(np.log(asp)))>=best[0]: continue
                q=np.asarray(Image.fromarray(Q.astype('uint8')*255).resize((W,Hh),Image.BOX))>127
                if q.shape[0]<U.shape[0] or q.shape[1]<U.shape[1]: continue
                miss=fftconvolve((~q).astype(float),U[::-1,::-1],'valid'); i=np.unravel_index(np.argmin(miss),miss.shape)
                if miss[i]<=U.sum()*.012: best=(W*Hh*(1+.25*abs(np.log(asp))),W,Hh,rot,int(x0-i[1]),int(y0-i[0]))
    out[k]=[n,best[4],best[5],best[1],best[2],best[3]]; print(k,U.shape[::-1],out[k],flush=True)
json.dump(out,open('fit.json','w'))
