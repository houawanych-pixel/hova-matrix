# The fixed map card, 4 x 6 portrait: where every room card goes on the table. python3 mapcard.py <deck> <title> <code> <colour> <out.png>
import sys,json,os,re; A=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,A)
import layouts as L
from PIL import Image, ImageDraw, ImageFont
F='/usr/share/fonts/opentype/inter/'; KC={'Y':(255,212,0),'O':(255,122,0),'R':(255,34,34),'P':(170,84,255),'start':(60,235,110)}; SITE=os.environ.get('HL_SITE','/home/claude/hova-matrix/homelancer-tabletop')
def make(deck,title,code,col,out):
    maps=json.loads(re.search(r'ROOM_MAPS = (.*?);\n',open(SITE+'/rooms/maps.js').read()).group(1)); M=maps['base' if deck=='base' else 'ship']; let={'unity':'U','orion':'O'}.get(deck); M=[[(let+i[1:]) if let else i,x,y,r] for i,x,y,r in M]
    C={c['id']:c for c in L.CARDS}; W,H=1200,1800; im=Image.new('RGB',(W,H),(6,11,22)); d=ImageDraw.Draw(im); f=lambda n,s: ImageFont.truetype(F+n+'.otf',s)
    dim=lambda r:(16,24) if r%2 else (24,16); x0=min(m[1] for m in M); y0=min(m[2] for m in M); x1=max(m[1]+dim(m[3])[0] for m in M); y1=max(m[2]+dim(m[3])[1] for m in M); k=min((W-90)/(x1-x0),1220/(y1-y0)); ox=(W-(x1-x0)*k)/2; oy=215+(1220-(y1-y0)*k)/2
    d.text((45,52),title,font=f('InterDisplay-Bold',74),fill=(255,255,255)); d.text((45,140),'Fixed map: every room card in its place',font=f('Inter-SemiBold',34),fill=col)
    lab=[]
    for i,x,y,r in M:
        w,h=dim(r); p=f'{A}/art/{i}.png'; a=Image.open(p if os.path.exists(p) else p[:-4]+'-s.png').convert('RGB').resize((round(24*k),round(16*k)),Image.LANCZOS).rotate(-90*r,expand=True).point(lambda v:int(v*.72)); X,Y=ox+(x-x0)*k,oy+(y-y0)*k; im.paste(a.resize((round(w*k),round(h*k))),(round(X),round(Y))); d.rectangle([X,Y,X+w*k,Y+h*k],outline=(120,150,190),width=2); lab.append((C[i],X+w*k/2,Y+h*k/2,w*k,r,X,Y))
    for c,X,Y,w,r,ax,ay in lab:
        for n,q in c['doors'].items():
            if q=='plain': continue
            px,py={'N':(12,0),'S':(12,16),'W':(0,8),'E':(24,8)}[n]; px,py=[(px,py),(16-py,px),(24-px,16-py),(py,24-px)][r]; bx,by=ax+px*k,ay+py*k; d.ellipse([bx-15,by-15,bx+15,by+15],fill=KC[q],outline=(6,11,22),width=4)
        t=c['name'].split(); ls=[c['name']] if d.textlength(c['name'],font=f('Inter-Bold',25))<w-14 or len(t)<2 else [t[0],' '.join(t[1:])]; e=len(ls)*29+(0)
        for j,s in enumerate(ls):
            d.text((X,Y-e/2+15+j*29),s,font=f('Inter-Bold',25),fill=(255,255,255),anchor='mm',stroke_width=4,stroke_fill=(6,11,22))
        if c.get('guard') or c['kind']=='boss': d.text((X,Y+e/2+14),'BOSS' if c['kind']=='boss' else 'GUARDS',font=f('Inter-Bold',20),fill=(255,120,110),anchor='mm',stroke_width=4,stroke_fill=(6,11,22))
    y=1490; x=45
    for q,s in(('start','Start, exit'),('Y','Yellow'),('O','Orange'),('R','Red, boss'),('P','Purple, target')): d.ellipse([x,y-15,x+30,y+15],fill=KC[q]); d.text((x+42,y),s,font=f('Inter-SemiBold',29),fill=(235,240,248),anchor='lm'); x+=42+d.textlength(s,font=f('Inter-SemiBold',29))+38
    for j,s in enumerate(('Lay all 20 cards first. Walking into a new room is your action.','Guards drop yellow, orange, then red. The boss drops purple.','Then find your target behind the purple door.')): d.text((45,1552+j*46),s,font=f('Inter-SemiBold',33),fill=(235,240,248))
    d.text((45,1752),code,font=f('Inter-SemiBold',26),fill=(170,184,206),anchor='ls'); d.text((W-45,1752),'HOMELANCER',font=f('InterDisplay-Bold',40),fill=(255,255,255),anchor='rs'); im.save(out,dpi=(300,300)); return im
if __name__=='__main__': make(*sys.argv[1:4],tuple(int(v) for v in sys.argv[4].split(',')),sys.argv[5])
