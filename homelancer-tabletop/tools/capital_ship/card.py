from draw import *
import numpy as np
RED=(255,96,88); S2=2
def g(n,s): return ImageFont.truetype(F+n+'.otf',int(s*S2))
def base(w,h):
    im=Image.new('RGB',(w*S2,h*S2),(5,9,20)); d=ImageDraw.Draw(im)
    for v in range(0,max(w,h),40):
        d.line([v*S2,0,v*S2,h*S2],fill=(14,24,42),width=S2); d.line([0,v*S2,w*S2,v*S2],fill=(14,24,42),width=S2)
    return im
def front():
    im=base(1800,1200)
    gl=Image.new('L',im.size,0); ImageDraw.Draw(gl).ellipse([90*S2,330*S2,1000*S2,1060*S2],fill=150); gl=gl.resize((450,300)).filter(ImageFilter.GaussianBlur(45)).resize(im.size)
    im.paste(Image.new('RGB',im.size,(120,34,36)),(0,0),gl)
    a=Image.open(A+'/iso2.png').convert('RGBA'); a.thumbnail((980*S2,820*S2)); im.paste(a,(int(540*S2-a.width/2),int(690*S2-a.height/2)),a)
    d=ImageDraw.Draw(im)
    d.text((40*S2,36*S2),'IMPERIUM CAPITAL SHIP',font=g('InterDisplay-Bold',74),fill=INK)
    d.text((43*S2,126*S2),'Capital ship, 5 decks',font=g('Inter-SemiBold',30),fill=RED)
    x0=1080; d.rectangle([x0*S2,0,1800*S2,1200*S2],fill=(9,20,38)); d.rectangle([x0*S2,0,(x0+6)*S2,1200*S2],fill=RED)
    d.text((40*S2,1150*S2),'Token: 3 x 1 in on the system board',font=g('Inter-SemiBold',28),fill=(200,190,192),anchor='ls')
    y=36; X=(x0+38)*S2; ww=640*S2
    def h(t):
        nonlocal y; d.text((X,y*S2),t,font=g('Inter-SemiBold',29),fill=RED); y+=39
    def p(t,b=None,wd=ww):
        nonlocal y; ft=g('Inter-SemiBold',29); x=X
        words=t.split(); line=''; first=True
        for w in words+[None]:
            tr=(line+' '+w).strip() if w else None
            if w is None or d.textlength(tr,font=ft)>wd:
                d.text((X,y*S2),line,font=ft,fill=INK); y+=37; line=w or ''
            else: line=tr
        y+=9
    h('In space')
    for n,v,c in(('Shield','1,800',(96,190,255)),('Hull','5,000',(255,150,90))):
        d.text((X,y*S2),n,font=g('Inter-SemiBold',30),fill=INK); d.text((X+ww,y*S2),v,font=g('InterDisplay-Bold',34),fill=c,anchor='ra'); y+=43
    y+=2; p('Parts to shoot off: shield tower, bridge, left turret, right turret.')
    y+=6; h('Board it'); p('When the shield is down, or the hull is at half. Lay out the decks and start in the Boarding Bay.')
    y+=6; h('One job, from your mission card')
    for col,t,s in((KC['R'],'Capture the target','The captain or a special target'),(KC['Y'],'Rescue the hostage','Detention Block, yellow key card'),(KC['O'],'Destroy the ship','Generator Room, orange key card')):
        d.rounded_rectangle([X,(y+4)*S2,X+14*S2,(y+70)*S2],5*S2,fill=col)
        d.text((X+32*S2,y*S2),t,font=g('InterDisplay-Bold',34),fill=INK); d.text((X+32*S2,(y+41)*S2),s,font=g('Inter-SemiBold',26),fill=(196,206,220)); y+=86
        if 'Capture' in t: d.text((X+32*S2,(y-14)*S2),'Throne Hall, red key card',font=g('Inter-SemiBold',26),fill=(196,206,220)); d.rounded_rectangle([X,(y-60)*S2,X+14*S2,(y+16)*S2],5*S2,fill=col); y+=34
    y+=6; h('Then get out'); p('Reach the Launch Bay on Lower Deck 2. A drone tows a captured target out in a glowing pod.')
    y+=6; h('Pay, in credits')
    for n,v in(('Job done, ship blown up','9,000'),('Job done, ship left behind','4,500'),('You die','0')):
        d.text((X,y*S2),n,font=g('Inter-SemiBold',29),fill=INK); d.text((X+ww,y*S2),v,font=g('InterDisplay-Bold',32),fill=(255,212,64),anchor='ra'); y+=41
    print('front panel ends at',y,'of 1090')
    d.text((1760*S2,1118*S2),'HOMELANCER',font=g('InterDisplay-Bold',38),fill=INK,anchor='rs'); d.text((1760*S2,1156*S2),'homelancergame.com',font=g('Inter-SemiBold',25),fill=RED,anchor='rs')
    d.text((X,1156*S2),'HL-IMP-CAP',font=g('Inter-SemiBold',25),fill=(196,206,220),anchor='ls')
    im=im.resize((1800,1200),Image.LANCZOS); im.save(OUT+'/ship_card_front.png',dpi=(300,300)); return im
def back():
    im=base(1800,1200); d=ImageDraw.Draw(im)
    d.text((40*S2,30*S2),'DECK MAP',font=g('InterDisplay-Bold',62),fill=INK); d.text((1760*S2,56*S2),'Imperium Capital Ship',font=g('Inter-SemiBold',30),fill=RED,anchor='ra')
    q=14.6*S2; cw=1800/5
    for k,(n,t) in enumerate(DECKS):
        b=B[n]; ox=(k*cw+cw/2)*S2-12*q; oy=208*S2
        def bx(c,r): return (ox+(23-r)*q,oy+c*q)                     # nose up
        d.text(((k*cw+cw/2)*S2,168*S2),t.title(),font=g('InterDisplay-Bold',34),fill=INK,anchor='mm')
        for (c,r),i in b['G'].items(): x,y=bx(c,r); d.rectangle([x,y,x+q,y+q],fill=colour(n,i))
        for (c,r),i in b['G'].items():
            x,y=bx(c,r)
            for nb,s in(((c+1,r),(x,y+q,x+q,y+q)),((c-1,r),(x,y,x+q,y)),((c,r+1),(x,y,x,y+q)),((c,r-1),(x+q,y,x+q,y+q))):
                if b['G'].get(nb)!=i: d.line(s,fill=(226,220,222),width=int(2.6*S2))
        for i,l in b['LC'].items():
            cs=[e for e in b['G'] if b['G'][e]==i]; x=sum(bx(*e)[0] for e in cs)/4+q/2; y=sum(bx(*e)[1] for e in cs)/4+q/2
            d.text((x,y),l,font=g('InterDisplay-Bold',25),fill=(34,22,4),anchor='mm')
        for i in b['ids']:
            cs=[e for e in b['G'] if b['G'][e]==i]
            if not cs: continue
            tag={START:'START',EXIT:'EXIT'}.get((n,i)) or {'R':'THRONE HALL','Y':'PRISON','O':'GENERATOR'}.get(KEY.get((n,i)))
            if not tag: continue
            x=sum(bx(*e)[0] for e in cs)/len(cs)+q/2; y=sum(bx(*e)[1] for e in cs)/len(cs)+q/2
            L=tag.split() if tag=='THRONE HALL' else [tag]; sz=24
            while max(d.textlength(w,font=g('InterDisplay-Bold',sz)) for w in L)>(max(bx(*e)[0] for e in cs)-min(bx(*e)[0] for e in cs)+q-8*S2) and sz>17: sz-=1
            for j,w in enumerate(L): d.text((x,y+(j-(len(L)-1)/2)*30*S2),w,font=g('InterDisplay-Bold',sz),fill=(255,255,255),anchor='mm',stroke_width=2*S2,stroke_fill=(0,0,0))
    y=1000
    items=[((214,168,40),'Lift, joins every deck'),((27,60,88),'Hallway'),(colour('lower',7),'Yellow key card'),(colour('lower2',24),'Orange key card'),(colour('main',2),'Red key card')]
    x=40
    for c,t in items:
        d.rectangle([x*S2,(y-15)*S2,(x+32)*S2,(y+15)*S2],fill=c,outline=(226,220,222),width=2*S2); d.text(((x+44)*S2,y*S2),t,font=g('Inter-SemiBold',28),fill=INK,anchor='lm'); x+=44+d.textlength(t,font=g('Inter-SemiBold',28))/S2+42
    for j,t in enumerate(('Walk the hallways one square at a time. Enter a room and draw from the search pile: guards, key cards, the boss.','A higher key card opens the lower doors too: yellow, then orange, then red.')):
        d.text((40*S2,(1058+j*42)*S2),t,font=g('Inter-SemiBold',28),fill=(206,214,226),anchor='lm')
    d.text((40*S2,1162*S2),'HL-IMP-CAP, back',font=g('Inter-SemiBold',25),fill=(196,206,220),anchor='ls'); d.text((1760*S2,1162*S2),'HOMELANCER',font=g('InterDisplay-Bold',36),fill=INK,anchor='rs')
    im=im.resize((1800,1200),Image.LANCZOS); im.save(OUT+'/ship_card_back.png',dpi=(300,300)); return im
def token(col=(96,184,255)):
    """1 in square with an arrow below it; the arrow's tip is the square you stand on"""
    z=4; w,h=300*z,345*z; im=Image.new('RGBA',(w,h),(0,0,0,0)); d=ImageDraw.Draw(im)
    d.polygon([(118*z,292*z),(182*z,292*z),(150*z,343*z)],fill=col+(255,)); d.rounded_rectangle([0,0,w-1,300*z-1],30*z,fill=col+(255,))
    m=Image.new('L',(w,h),0); ImageDraw.Draw(m).rounded_rectangle([14*z,14*z,286*z,286*z],20*z,fill=255)
    bg=Image.new('RGBA',(w,h),(10,26,48,255)); a=Image.open(A+'/hova.png').convert('RGBA')
    top=a.crop((0,0,a.width,int(a.width*1.02))); k=270*z/top.width; top=top.resize((int(top.width*k),int(top.height*k)),Image.LANCZOS); bg.alpha_composite(top,(15*z,24*z)); im.paste(bg,(0,0),m)
    im=im.resize((300,345),Image.LANCZOS); im.save(OUT+'/token_you.png',dpi=(300,300)); return im
if __name__=='__main__':
    f1,b1=front(),back(); t=token()
    f1.save(OUT+'/ship_card_print.pdf',save_all=True,append_images=[b1],resolution=300)
    m=Image.open(OUT+'/deck3_main.png').convert('RGB'); crop=m.crop((1500,300,3300,1500)); 
    sq=lambda c,r:(int((c+.5)*75)-1500-150,int((r+.5)*75)-300-345)
    crop.paste(t,sq(39,12),t); crop.save(OUT+'/token_on_deck.png')
