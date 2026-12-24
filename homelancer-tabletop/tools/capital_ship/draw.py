import math, sys, os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from decks import *
from PIL import Image, ImageDraw, ImageFont, ImageFilter
A=os.path.dirname(os.path.abspath(__file__)); OUT=A+'/out'; os.makedirs(OUT,exist_ok=True)
F='/usr/share/fonts/opentype/inter/'
SS=2; Q=75*SS; W,H=3600*SS,1800*SS
def f(n,s): return ImageFont.truetype(F+n+'.otf',int(s*SS))
B={n:build(n) for n,_ in DECKS}
KC={'Y':(255,212,64),'O':(255,146,52),'R':(255,84,84)}; KN={'Y':'YELLOW','O':'ORANGE','R':'RED'}
BG=(6,8,14); HULL=(24,15,20); HE=(120,52,56); INK=(244,240,240); CY=(104,214,255); GR=(92,230,140)
def colour(n,i):
    k=B[n]['K'][i]
    if (n,i) in KEY: return {'Y':(92,76,24),'O':(120,62,18),'R':(112,30,34)}[KEY[n,i]]
    if (n,i)==START: return (24,84,54)
    if (n,i)==EXIT: return (18,74,100)
    if k=='lift': return (214,168,40)
    if k=='hall': return (27,60,88)
    if k in('mech','core'): return (74,42,48)
    return (50,34,42)
hull=Image.open(A+'/top.png').convert('RGBA')
def hullmap():
    a=hull.split()[3].point(lambda v:255 if v>40 else 0)
    k=(660/M*Q)/a.height; a=a.resize((int(a.width*k),int(a.height*k)),Image.LANCZOS).rotate(90,expand=True)
    m=Image.new('L',(W,H),0); m.paste(a,(int((-57-Y0)/M*Q),(H-a.height)//2)); return m
HM=hullmap()
def cent(d,x,y,t,ft,fill,sw=0): d.text((x,y),t,font=ft,fill=fill,anchor='mm',stroke_width=sw,stroke_fill=(0,0,0))
def label(d,cells,name,used,cut=True):
    """biggest type that fits inside the room's own squares, off the card cuts and clear of `used`"""
    words=name.split(); opts=[[name]]
    if len(words)>1: opts+=[[' '.join(words[:i]),' '.join(words[i:])] for i in range(1,len(words))]
    cx=sum(c for c,r in cells)/len(cells)+.5; cy=sum(r for c,r in cells)/len(cells)+.5
    for s in (40,36,32,28,25,22,19):
        ft=f('InterDisplay-Bold',s); best=None
        for L in opts:
            w=max(d.textlength(t,font=ft) for t in L); h=len(L)*s*1.12*SS
            for c in sorted({c for c,r in cells}):
                for dx in(0,.25,.5):
                    for r in sorted({r for c2,r in cells}):
                        for dy in(0,.25,.5):
                            x=(c+dx)*Q+Q*.25; y=(r+dy)*Q+Q*.25
                            for px,py in((x,y),):
                                b=(px-w/2-6*SS,py-h/2-3*SS,px+w/2+6*SS,py+h/2+3*SS)
                                if any((cc,rr) not in cells for cc in range(int(b[0]//Q),int(b[2]//Q)+1) for rr in range(int(b[1]//Q),int(b[3]//Q)+1)): continue
                                if cut and any(b[0]<v*SS<b[2] for v in(1200,2400)): continue
                                if any(b[0]<u[2] and u[0]<b[2] and b[1]<u[3] and u[1]<b[3] for u in used): continue
                                sc=abs(px/Q-cx)+abs(py/Q-cy)
                                if best is None or sc<best[0]: best=(sc,px,py,L,b)
        if best:
            _,px,py,L,b=best
            for i,t in enumerate(L): cent(d,px,py+(i-(len(L)-1)/2)*s*1.12*SS,t,ft,INK,2*SS)
            used.append(b); return s
    return 0
def keytag(d,x,y,k,r=17):
    r*=SS; d.ellipse([x-r,y-r,x+r,y+r],fill=KC[k],outline=(0,0,0),width=3*SS); cent(d,x,y,k,f('InterDisplay-Bold',22),(20,12,8))
def deck(n,title,idx):
    b=B[n]; G=b['G']
    im=Image.new('RGB',(W,H),BG); im.paste(Image.new('RGB',(W,H),HULL),(0,0),HM)
    e=HM.filter(ImageFilter.MaxFilter(7)); e=Image.composite(Image.new('L',(W,H),0),e,HM); im.paste(Image.new('RGB',(W,H),HE),(0,0),e)
    d=ImageDraw.Draw(im,'RGBA')
    for (c,r),i in G.items(): d.rectangle([c*Q,r*Q,c*Q+Q,r*Q+Q],fill=colour(n,i))
    for (c,r),i in G.items():                                         # the quarter-inch squares, a dot where the arrow points
        d.rectangle([c*Q,r*Q,c*Q+Q,r*Q+Q],outline=(255,255,255,42),width=SS)
        if b['K'][i]!='lift':
            x,y=c*Q+Q/2,r*Q+Q/2; d.ellipse([x-3*SS,y-3*SS,x+3*SS,y+3*SS],fill=(255,255,255,95))
    wl=[]; w=9*SS
    for (c,r),i in G.items():
        for q,s in(((c+1,r),(c+1,r,c+1,r+1)),((c,r+1),(c,r+1,c+1,r+1)),((c-1,r),(c,r,c,r+1)),((c,r-1),(c,r,c+1,r))):
            if G.get(q)!=i: wl.append(s)
    for s in set(wl): d.line([v*Q for v in s],fill=(238,232,232),width=w); 
    for s in set(wl):
        for x,y in((s[0],s[1]),(s[2],s[3])): d.rectangle([x*Q-w/2,y*Q-w/2,x*Q+w/2-1,y*Q+w/2-1],fill=(238,232,232))
    tags=[]
    for ((c,r),(c2,r2)),(i,j) in b['doors'].items():
        kk=KEY.get((n,i)) or KEY.get((n,j)); v=c!=c2; x=max(c,c2)*Q if v else c*Q; y=r*Q if v else max(r,r2)*Q
        g=11*SS; t=w/2+(3*SS if kk else 1*SS)
        box_=[x-t,y+g,x+t,y+Q-g] if v else [x+g,y-t,x+Q-g,y+t]
        lift='lift' in(b['K'][i],b['K'][j])
        d.rectangle(box_,fill=KC[kk] if kk else (214,168,40) if lift else (42,120,160))
        if kk: tags.append((x if v else x+Q/2,y+Q/2 if v else y,kk))
    used=[]
    for x,y,k in tags: keytag(d,x,y,k); used.append((x-20*SS,y-20*SS,x+20*SS,y+20*SS))
    for i,l in b['LC'].items():
        cs=[q for q in G if G[q]==i]; x=(min(c for c,r in cs)+1)*Q; y=(min(r for c,r in cs)+1)*Q
        d.line([x-Q+w,y-Q+w,x+Q-w,y+Q-w],fill=(120,86,8),width=3*SS); d.line([x-Q+w,y+Q-w,x+Q-w,y-Q+w],fill=(120,86,8),width=3*SS)
        R=33*SS; d.ellipse([x-R,y-R,x+R,y+R],fill=(30,20,6)); cent(d,x,y,l,f('InterDisplay-Bold',46),(255,214,90))
    small=[]
    for i in b['ids']:
        cs={q for q in G if G[q]==i}
        if not cs or b['K'][i] in('hall','lift'): continue
        nm=NAMES[n].get(i,'CREW ROOM')
        if (n,i)==START:
            mark(d,b,cs,used,'START',GR)
        if (n,i)==EXIT: mark(d,b,cs,used,'EXIT',CY)
        s=label(d,cs,nm,used) or (label(d,cs,nm,used,False) if len(cs)>1 else 0)
        if not s: s=label(d,cs,'POD' if 'POD' in nm else 'CREW',used)
        if not s: small.append((nm,len(cs)))
    if small: print(n,'no room for a name:',small)
    # corners: title, key, brand
    d.text((40*SS,34*SS),title,font=f('InterDisplay-Bold',84),fill=INK)
    d.text((44*SS,132*SS),'IMPERIUM CAPITAL SHIP',font=f('Inter-SemiBold',30),fill=(255,132,124))
    d.text((44*SS,172*SS),f'DECK {idx} OF 5, FROM THE TOP',font=f('Inter-SemiBold',26),fill=(200,190,192))
    x,y=44*SS,H-318*SS; ft=f('Inter-SemiBold',26)
    def row(j,draw,t): yy=y+j*46*SS; draw(yy); d.text((x+62*SS,yy),t,font=ft,fill=INK,anchor='lm')
    row(0,lambda yy:d.rectangle([x,yy-16*SS,x+44*SS,yy+16*SS],fill=(27,60,88),outline=(238,232,232),width=3*SS),'Hallway')
    def li(yy): d.rectangle([x+4*SS,yy-18*SS,x+40*SS,yy+18*SS],fill=(214,168,40),outline=(238,232,232),width=3*SS); cent(d,x+22*SS,yy,'A',f('InterDisplay-Bold',24),(30,20,6))
    row(1,li,'Lift, same letter on every deck')
    row(2,lambda yy:d.rectangle([x,yy-6*SS,x+44*SS,yy+6*SS],fill=(42,120,160)),'Door')
    def ky(yy):
        for q,k in enumerate('YOR'): keytag(d,x+(14+q*30)*SS,yy,k,14)
    yy=y+3*46*SS; ky(yy); d.text((x+100*SS,yy),'Key door: yellow, orange, red',font=ft,fill=INK,anchor='lm')
    d.text((x,y+4*46*SS),'Enter a room: draw from the search pile',font=ft,fill=INK,anchor='lm')
    d.text((W-40*SS,H-100*SS),'HOMELANCER',font=f('InterDisplay-Bold',40),fill=INK,anchor='ra')
    d.text((W-40*SS,H-52*SS),'homelancergame.com',font=f('Inter-SemiBold',25),fill=(255,132,124),anchor='ra')
    im=im.resize((3600,1800),Image.LANCZOS); im.save(f'{OUT}/deck{idx}_{n}.png',dpi=(300,300))
    cards=[]
    for k in range(3):
        c=im.crop((k*1200,0,k*1200+1200,1800)); cd=ImageDraw.Draw(c); t=f'HL-IMP-CAP-D{idx}  ·  {k+1} OF 3'
        cd.text((1160,30),t,font=ImageFont.truetype(F+'Inter-SemiBold.otf',25),fill=(255,150,142),anchor='ra',stroke_width=3,stroke_fill=(0,0,0)); cards.append(c)
    return im,cards
def mark(d,b,cs,used,t,col):
    ft=f('InterDisplay-Bold',44); w=d.textlength(t,font=ft)+36*SS; h=62*SS; best=None
    cx=max(c for c,r in cs)-1 if t=='START' else sum(c for c,r in cs)/len(cs)+.5
    for c in {c for c,r in cs}:
        for r in {r for c,r in cs}:
            x,y=(c+1)*Q,(r+1)*Q; bx=(x-w/2,y-h/2,x+w/2,y+h/2)
            if any((a,e) not in cs for a in range(int(bx[0]//Q),int(bx[2]//Q)+1) for e in range(int(bx[1]//Q),int(bx[3]//Q)+1)): continue
            if any(bx[0]<v*SS<bx[2] for v in(1200,2400)): continue
            s=abs(x/Q-cx)+abs(y/Q-(14.5 if t=='EXIT' else 12))
            if best is None or s<best[0]: best=(s,bx,x,y)
    _,bx,x,y=best; d.rounded_rectangle(bx,12*SS,fill=col); cent(d,x,y,t,ft,(6,20,16)); used.append(bx)
if __name__=='__main__':
    pages=[]
    for k,(n,t) in enumerate(DECKS,1):
        im,c=deck(n,t,k); pages+=c
    pages[0].save(OUT+'/decks_print.pdf',save_all=True,append_images=pages[1:],resolution=300); print(len(pages),'cards')
