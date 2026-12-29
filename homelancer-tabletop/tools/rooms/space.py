import numpy as np
from PIL import Image
from scipy import ndimage as N
n=1024; r=np.random.default_rng(7); f=np.fft.fftfreq(n)*n; k=np.hypot(*np.meshgrid(f,f)); k[0,0]=1
def fb(p,s): 
    q=np.random.default_rng(s); a=np.fft.ifft2(np.fft.fft2(q.normal(size=(n,n)))*k**-p).real; a-=a.min(); return a/a.max()
a,b,c=fb(1.75,1),fb(1.7,2),fb(1.35,3); A=np.clip((a-.48)*3.2,0,1)**1.4*(.45+c*.9); B=np.clip((b-.5)*3.2,0,1)**1.5*(.45+c*.9)
im=np.array([5,7,18.])+A[...,None]*np.array([82,38,140.])+B[...,None]*np.array([16,74,128.])
for cnt,sg,br in((2600,.6,300),(420,1.0,1100),(46,2.0,5200)):
    s=np.zeros((n,n)); y,x=r.integers(0,n,(2,cnt)); s[y,x]=r.random(cnt)*br; s=N.gaussian_filter(s,sg,mode='wrap'); im+=s[...,None]*np.array([.85,.93,1.])
Image.fromarray(im.clip(0,255).astype('uint8')).save('/tmp/sil/space.png')
