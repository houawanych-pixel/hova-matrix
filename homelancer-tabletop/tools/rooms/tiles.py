# Hall tiles, two inches square at 300 dpi: quarter-inch squares and door bars on the renders. python3 tiles.py <site folder>
import sys,os; A=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,A)
import layouts as L; from compose import KC
from PIL import Image,ImageDraw,ImageFilter
def tile(c):
    p=f"{A}/art/{c['id']}.png"; p=p if os.path.exists(p) else p[:-4]+'-s.png'; S=1200; q=150; im=Image.open(p).convert('RGB').resize((S,S),Image.LANCZOS).convert('RGBA'); g=[r[8:16] for r in L.cells(c)[4:12]]; lay=Image.new('RGBA',im.size,(0,0,0,0)); d=ImageDraw.Draw(lay); gl=Image.new('RGBA',im.size,(0,0,0,0)); e=ImageDraw.Draw(gl); col=(16,30,62,120) if c['deck']=='unity' else (255,255,255,62)
    for y in range(8):
        for x in range(8):
            if g[y][x]==' ': continue
            if x<7 and g[y][x+1]!=' ': d.line([(x+1)*q,y*q,(x+1)*q,y*q+q],fill=col,width=4)
            if y<7 and g[y+1][x]!=' ': d.line([x*q,(y+1)*q,x*q+q,(y+1)*q],fill=col,width=4)
    for n,k in c['doors'].items():
        w=.3; b={'N':(3.08,0,4.92,w),'S':(3.08,8-w,4.92,8),'W':(0,3.08,w,4.92),'E':(8-w,3.08,8,4.92)}[n]; R=[v*q for v in b]; e.rectangle([R[0]-26,R[1]-26,R[2]+26,R[3]+26],fill=KC[k]+(150,)); d.rectangle(R,fill=KC[k]+(255,))
    im=Image.alpha_composite(Image.alpha_composite(im,gl.filter(ImageFilter.GaussianBlur(18))),lay).convert('RGB').resize((600,600),Image.LANCZOS); im.save(f"{A}/out/{c['id']}.png",dpi=(300,300)); return im
if __name__=='__main__':
    for c in L.CARDS:
        if c.get('tile'): tile(c).resize((400,400),Image.LANCZOS).save(f"{sys.argv[1]}/rooms/{c['id']}.webp",quality=84)
