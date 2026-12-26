import upscale,time
from PIL import Image
im=Image.open('clean.png'); o=Image.new('RGB',(4344,4344)); t=time.time(); N=181; P=12
for r in range(6):
    for c in range(6):
        x0,y0=max(0,c*N-P),max(0,r*N-P); x1,y1=min(1086,(c+1)*N+P),min(1086,(r+1)*N+P); u=upscale.run(im.crop((x0,y0,x1,y1)))
        o.paste(u.crop(((c*N-x0)*4,(r*N-y0)*4,((c+1)*N-x0)*4,((r+1)*N-y0)*4)),(c*N*4,r*N*4)); print(r,c,round(time.time()-t),flush=True)
o.save('big.png')
