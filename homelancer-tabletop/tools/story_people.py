# The dealers, waist-up and talking: cut out of the ChatGPT sheets (green or magenta behind them), one picture each. story_people.py folder
import sys,os,numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage as N
D=sys.argv[1]+'/'; O=os.path.dirname(os.path.abspath(__file__))+'/../campaign/play/art/'
for f,(a,b) in dict(savagers=('savL','savR'),solarion=('solL','solR'),covenant=('covL','covR'),elyza=('elyL','elyR')).items():   # the wide ones came in two halves
    L,R=(np.asarray(Image.open(next(D+x+e for e in ('.jpg','.png') if os.path.exists(D+x+e))).convert('RGB')).astype(int) for x in (a,b)); best=min(range(860,900),key=lambda s:np.abs(L[::6,s:1280]-R[::6,:1280-s]).mean()); w=best+1280; m=np.zeros((len(L),w,3),np.uint8); m[:,best:]=R; m[:,:1100]=L[:,:1100]; Image.fromarray(m).save(D+f+'-123.png'); print(f,'joined at',best)
for f in 'unity imperium liberator savagers elyza covenant solarion'.split():
    for s in '123','45':
        p=D+f'{f}-{s}.png'; p=p if os.path.exists(p) else p[:-3]+'jpg'; a=np.asarray(Image.open(p).convert('RGB')).astype(float); keep=np.where(a.max(2).mean(1)>60)[0]; a=a[keep[0]+2:keep[-1]-1]; r,g,b=a[...,0],a[...,1],a[...,2]
        k=(np.minimum(r,b)-g) if f=='liberator' else (g-np.maximum(r,b)); al=1-np.clip((k-22)/178,0,1); al[al<.07]=0
        if f=='liberator': ex=np.clip(k-14,0,None); a[...,0]-=ex; a[...,2]-=ex
        else: a[...,1]-=np.clip(k,0,None)
        H,W=al.shape; n=len(s); lab,c=N.label(al>.35); own=np.zeros((H,W),int); mid=[(i+.5)*W/n for i in range(n)]
        for i,o in enumerate(N.find_objects(lab)):
            m=lab[o]==i+1
            if m.sum()<12: continue
            x=N.center_of_mass(m)[1]+o[1].start; own[o][m]=1+min(range(n),key=lambda q:abs(mid[q]-x))
        d,ix=N.distance_transform_edt(own==0,return_indices=True); own=np.where(d<4,own[tuple(ix)],0)
        for i,ch in enumerate(s):
            A=np.where(own==i+1,al,0); im=np.dstack([np.clip(a,0,255),A*255]).astype('uint8'); q=Image.fromarray(im,'RGBA'); bb=Image.fromarray((A>.2).astype('uint8')*255).getbbox(); q=q.crop((max(0,bb[0]-3),max(0,bb[1]-3),min(W,bb[2]+3),H)); q.save(O+f'{f}-w{ch}.webp',quality=84,method=6,alpha_quality=90); print(f,ch,q.size,end=' | ')
