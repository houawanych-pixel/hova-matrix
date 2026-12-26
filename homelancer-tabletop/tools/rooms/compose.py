# Turn the renders into finished 4 x 6 room cards: quarter-inch squares, door colours, names and tags. 300 dpi.
import sys,os; A=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,A)
import layouts as L
from shapely.geometry import box
from PIL import Image, ImageDraw, ImageFont, ImageFilter
F='/usr/share/fonts/opentype/inter/'; S=2; Q=75*S; OUT=A+'/out'; os.makedirs(OUT,exist_ok=True)
KC={'Y':(255,212,0),'O':(255,122,0),'R':(255,34,34),'P':(160,60,255),'plain':(226,236,246),'start':(60,235,110)}
TAG={'room':[],'start':[('START',KC['start'])],'boss':[('BOSS',KC['R'])],'loot':[('TAKE THREE AMMO',KC['Y'])],'safe':[('SAFE',KC['O'])],'rescue':[('HOSTAGE',KC['P'])],'capture':[('CAPTURE TARGET',KC['P'])],'destroy':[('DESTROY',KC['P'])]}
f=lambda n,s: ImageFont.truetype(F+n+'.otf',int(s*S))
def shape(d,k,x,y,r,col):
    if k=='triangle': d.polygon([(x,y-r),(x+r*.95,y+r*.75),(x-r*.95,y+r*.75)],fill=col)
    else: d.ellipse([x-r*.9,y-r*.9,x+r*.9,y+r*.9],fill=col)
SVC={'missions':'ROLL MISSIONS','supplies':'MISSILES, MINES, KITS','weapons':'CANNONS','ship':'REPAIRS, NEW SHIPS'}
def tags(c):
    t=[('YOUR SHIP',KC['start'])] if c['deck'] in('station','freeport') and c['kind']=='start' else list(TAG[c['kind']])
    if c.get('svc') in SVC: t.append((SVC[c['svc']],(255,212,64)))
    if c.get('mech'): t.append(('MECH',(120,200,255)))
    if c.get('guard'): t.append(('GUARDS',(255,92,84)))
    if c.get('kitroom'): t.append(('CARE KIT',(92,240,140)))
    return t
def card(c):
    p=f"{A}/art/{c['id']}.png"; p=p if os.path.exists(p) else p[:-4]+'-s.png'; im=Image.open(p).convert('RGB').resize((1800*S,1200*S),Image.LANCZOS); fl=L.floor(c); g=L.cells(c)
    ov=Image.new('RGBA',im.size,(0,0,0,0)); d=ImageDraw.Draw(ov)
    for y in range(16):
        for x in range(24):
            if g[y][x]==' ': continue
            if x+1<24 and g[y][x+1]!=' ': d.line([(x+1)*Q,y*Q+2,(x+1)*Q,(y+1)*Q-2],fill=(16,30,62,120) if c['deck'] in('unity','station','freeport') else (255,255,255,62),width=2*S)
            if y+1<16 and g[y+1][x]!=' ': d.line([x*Q+2,(y+1)*Q,(x+1)*Q-2,(y+1)*Q],fill=(16,30,62,120) if c['deck'] in('unity','station','freeport') else (255,255,255,62),width=2*S)
    gl=Image.new('RGBA',im.size,(0,0,0,0)); e=ImageDraw.Draw(gl)
    for n,k in c['doors'].items():                                              # the door bar, half on this card
        x0,y0,x1,y1=L.DOORS[n]; w=.30; b={'N':(x0+.08,0,x1-.08,w),'S':(x0+.08,16-w,x1-.08,16),'W':(0,y0+.08,w,y1-.08),'E':(24-w,y0+.08,24,y1-.08)}[n]; R=[v*Q for v in b]; e.rectangle([R[0]-26,R[1]-26,R[2]+26,R[3]+26],fill=KC[k]+(150,)); d.rectangle(R,fill=KC[k]+(255,),outline=(10,12,18,255),width=3*S)
    im=Image.alpha_composite(im.convert('RGBA'),gl.resize((900,600)).filter(ImageFilter.GaussianBlur(9)).resize(im.size)); im=Image.alpha_composite(im,ov)
    # the name goes in the biggest clear spot outside the room
    H=box(.35,.35,23.65,15.65).difference(fl.buffer(.62,join_style=2)); t=tags(c); m=ImageDraw.Draw(im); best=None; T=lambda n,s: m.textlength(n,font=f('InterDisplay-Bold',s))/Q
    tight=box(.15,.12,23.85,15.88).difference(fl.buffer(.1,join_style=2))              # big rooms: a small name right along the edge
    for s in(74,66,58,52,46,40,39,35,31):
        if s==39: H=tight
        tw=lambda z: sum(m.textlength(a,font=f('Inter-Bold',z))/Q+.42 for a,_ in t)+.14*max(0,len(t)-1)+(1.5 if c['kind']=='safe' else 0); z=max(26,s*.46)
        opts=[(max(T(c['name'],s),tw(z)),s*1.0/75+(z*1.75/75+.1 if t else 0),0)]
        if t: opts.append((T(c['name'],s)+.35+tw(z),s*1.0/75,1))
        for w,h,o in opts:
            for yi in range(0,60):
                for xi in range(0,92):
                    x,y=(.4+xi*.25,.4+yi*.25) if s>39 else (.2+xi*.25,.14+yi*.26)
                    if x+w>23.8 or y+h>15.86: continue
                    if H.contains(box(x,y,x+w,y+h)):
                        v=(min(x,24-x-w)+min(y,16-y-h))
                        if best is None or v<best[0]: best=(v,x,y,s,z,o)
        if best: break
    if not best: raise SystemExit('no room for the name on '+c['id'])
    _,x,y,s,z,o=best; right=x>12
    lb=Image.new('RGBA',im.size,(0,0,0,0)); d=ImageDraw.Draw(lb); d.text((x*Q,(y+s/150)*Q),c['name'],font=f('InterDisplay-Bold',s),fill=(255,255,255),anchor='lm'); X,Y=(x+T(c['name'],s)+.35,y+s/150) if o else (x,y+s/75+.1+z*.875/75)
    for a,col in t:
        w=m.textlength(a,font=f('Inter-Bold',z))/Q+.42; d.rounded_rectangle([X*Q,(Y-z*.875/75)*Q,(X+w)*Q,(Y+z*.875/75)*Q],9*S,fill=col); d.text(((X+w/2)*Q,Y*Q),a,font=f('Inter-Bold',z),fill=(8,10,16) if col not in(KC['R'],KC['P']) else (255,255,255),anchor='mm'); X+=w+.14
    if c['kind']=='safe': shape(d,'triangle',(X+.35)*Q,Y*Q,.28*Q,(255,255,255)); shape(d,'circle',(X+1.05)*Q,Y*Q,.28*Q,(255,255,255))
    sh=Image.new('RGBA',im.size,(0,0,0,0)); sh.putalpha(lb.split()[3].resize((900,600)).filter(ImageFilter.GaussianBlur(5)).point(lambda v:min(255,v*2)).resize(im.size)); im=Image.alpha_composite(Image.alpha_composite(im,sh),lb).convert('RGB').resize((1800,1200),Image.LANCZOS); im.save(f"{OUT}/{c['id']}.png",dpi=(300,300)); return im
if __name__=='__main__':
    ids=sys.argv[1:]
    for c in L.CARDS:
        if not ids or c['id'] in ids: card(c)
