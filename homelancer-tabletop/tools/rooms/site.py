# out/*.png -> rooms/*.webp for the site, and print/room-cards-*.pdf
import sys,os; A=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,A); import layouts as L
from PIL import Image
D=sys.argv[1]; pdf='pdf' in sys.argv
for c in[c for c in L.CARDS if not c.get('tile')]: Image.open(f"{A}/out/{c['id']}.png").resize((1200,800),Image.LANCZOS).save(f"{D}/rooms/{c['id']}.webp",quality=80,method=6)
if pdf:
    for k,n in(('ship','ship'),('unity','unity'),('orion','orion'),('base','facility')):
        I=[Image.open(f"{A}/out/{c['id']}.png").convert('RGB') for c in L.CARDS if c['deck']==k and not c.get('tile')]; I[0].save(f'{D}/print/room-cards-{n}.pdf',save_all=True,append_images=I[1:],resolution=300,quality=88)
        s=Image.new('RGB',(1200,800)); pick=[0,3,16,18] if k!='base' else [0,1,16,19]
        for i,q in enumerate(pick): s.paste(I[q].resize((596,397),Image.LANCZOS),(i%2*604,i//2*403))
        s.resize((600,400),Image.LANCZOS).save(f'{D}/print/room-cards-{n}.webp',quality=80)
    for f,p in(('unity','U'),('orion','O')):
        import shutil; shutil.copy(f'{A}/crew-{f}.pdf',D+'/print/'); s=Image.new('RGB',(1200,800))
        for i,q in enumerate((f'HL-{p}EN-01',f'HL-{p}EN-02',f'HL-{p}EN-08',f'HL-{p}BO-01')): s.paste(Image.open(f'{A}/out/{q}.png').resize((596,397),Image.LANCZOS),(i%2*604,i//2*403))
        s.resize((600,400),Image.LANCZOS).save(f'{D}/print/crew-{f}.webp',quality=80)
    import shutil; shutil.copy(A+'/boarding-extras.pdf',D+'/print/'); s=Image.new('RGB',(1200,800))
    for i,q in enumerate(('HL-RUL-02','HL-SRC-01','HL-SRC-05','HL-REW-01')): s.paste(Image.open(f'{A}/out/{q}.png').resize((596,397),Image.LANCZOS),(i%2*604,i//2*403))
    s.resize((600,400),Image.LANCZOS).save(D+'/print/boarding-extras.webp',quality=80)
