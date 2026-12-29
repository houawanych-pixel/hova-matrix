import glob,os
import numpy as np
from PIL import Image
from scipy import ndimage as N
os.makedirs('out',exist_ok=True)
def g(a,s): return N.gaussian_gradient_magnitude(a,s)
for f in sorted(glob.glob('*-nrm.png')):
    n=f[:-8]; nr=Image.open(f); rd=lambda w:np.asarray(Image.open(f'{n}-{w}.png').convert('RGBA')).astype(float)/255
    a=rd('nrm'); z=rd('z')[...,0]; c=rd('col')[...,:3].mean(2); al=a[...,3]
    m=N.binary_opening(N.binary_closing(np.pad(al>.4,20),iterations=4)[20:-20,20:-20],iterations=1); l,k=N.label(m); s=N.sum(m,l,range(1,k+1)); m=np.isin(l,1+np.where(s>s.max()*.02)[0])
    e=sum(g(N.gaussian_filter(a[...,i],.8),1.1)**2 for i in range(3))**.5; ez=g(z,1.1); ec=g(c,1.2)
    e=np.clip((e-.045)*7,0,1); ez=np.clip((ez-.008)*22,0,1); ec=np.clip((ec-.05)*3.2,0,1)*.45
    L=np.maximum(np.maximum(e*.8,ez),ec)*N.binary_erosion(m,iterations=2)
    d=N.distance_transform_edt(m); o=np.exp(-((d-3)/2.4)**2)*(d>0)                      # the outline
    y,x=np.mgrid[:1400,:1400]; q=35; grid=((x%q<1.6)|(y%q<1.6)|((x+y)%(2*q)<1.6))*.17
    relief=(a[...,0]-.5)*-.35+(a[...,1]-.5)*.35+(z-.4)*.18
    fill=np.clip(.30+relief,.1,.75); T=np.clip(L*.8+grid*(1-L),0,1); O=np.clip(o,0,1)
    lo,hi,li,ol=[np.array(v,float) for v in((16,52,104),(62,146,214),(150,220,255),(224,249,255))]
    rgb=lo+(hi-lo)*fill[...,None]; rgb=rgb+(li-rgb)*T[...,None]; rgb=rgb+(ol-rgb)*O[...,None]
    glow=np.exp(-N.distance_transform_edt(~m)/11)*.55; A=np.where(m,1,glow*(~m)); rgb=np.where(m[...,None],rgb,np.array([95,190,255]))
    im=Image.fromarray(np.dstack([rgb,A*255]).clip(0,255).astype('uint8')); im.save(f'out/{n}.png'); np.save(f'out/{n}.npy',N.binary_fill_holes(m))
