import sys,os; A=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,A); import layouts as L, compose, tiles
from PIL import Image
D=sys.argv[1]
for c in L.CARDS:
    if c['deck'] not in('station','freeport'): continue
    if c.get('tile'): tiles.tile(c).resize((400,400),Image.LANCZOS).save(f"{D}/rooms/{c['id']}.webp",quality=84)
    else: compose.card(c).resize((1200,800),Image.LANCZOS).save(f"{D}/rooms/{c['id']}.webp",quality=80,method=6)
for k in('station','freeport'):
    I=[Image.open(f"{A}/out/{c['id']}.png").convert('RGB') for c in L.CARDS if c['deck']==k and not c.get('tile')]; h=Image.new('RGB',(1800,1200)); [h.paste(Image.open(f"{A}/out/{'T' if k=='station' else 'L'}{t}.png").convert('RGB').resize((600,600),Image.LANCZOS),(j%3*600,j//3*600)) for j,t in enumerate(('21','21','22','23','23','22'))]; I.append(h); I[0].save(f'{D}/print/room-cards-{k}.pdf',save_all=True,append_images=I[1:],resolution=300,quality=88); s=Image.new('RGB',(1200,800))
    for i,q in enumerate((0,1,4,7) if k=='station' else (0,3,6,7)): s.paste(I[q].resize((596,397),Image.LANCZOS),(i%2*604,i//2*403))
    s.resize((600,400),Image.LANCZOS).save(f'{D}/print/room-cards-{k}.webp',quality=80)
