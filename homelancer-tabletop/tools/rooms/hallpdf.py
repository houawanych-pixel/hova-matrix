# The hall tiles to print: six two-inch tiles on each 4 x 6 card, two cards a side. python3 hallpdf.py <out folder>
import sys,os; A=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,A)
import layouts as L; from tiles import tile
from PIL import Image
C={c['id']:c for c in L.CARDS}; P=[]
for s in 'SUOF':
    for r in(('24','24','24','21','22','28'),('25','26','27','29','23','23')):
        im=Image.new('RGB',(1800,1200)); [im.paste(tile(C[s+k]),(i%3*600,i//3*600)) for i,k in enumerate(r)]; P.append(im)
O=sys.argv[1]; P[0].save(O+'/hall-tiles.pdf',save_all=True,append_images=P[1:],resolution=300,quality=92)
P[0].resize((600,400),Image.LANCZOS).save(O+'/hall-tiles.webp',quality=86)
