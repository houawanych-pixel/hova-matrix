# The bounty, ambush and ship-fight cards: 4 x 6 in landscape, 300 dpi. Art from the game; rules from the owner (Dec 24, 2026).
import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
G=os.environ.get('HL_GAME','/home/claude/houawanych-pixel/homelancer-digital'); A=os.path.dirname(os.path.abspath(__file__)); OUT=A+'/out'; os.makedirs(OUT,exist_ok=True)
F='/usr/share/fonts/opentype/inter/'; S=2; RED=(255,96,88); INK=(244,240,240); MUT=(196,206,220); GOLD=(255,212,64); CY=(95,215,255); X0=1080
RC={'C':(96,190,255),'B':(92,230,140),'A':(255,170,70),'S':(255,84,84)}
def g(n,s): return ImageFont.truetype(F+n+'.otf',int(s*S))
B=lambda s:g('InterDisplay-Bold',s)
M=lambda s:g('Inter-SemiBold',s)
def base(col,split=True):
    im=Image.new('RGB',(1800*S,1200*S),(5,9,20)); d=ImageDraw.Draw(im)
    for v in range(0,1800,40): d.line([v*S,0,v*S,1200*S],fill=(14,24,42),width=S); d.line([0,v*S,1800*S,v*S],fill=(14,24,42),width=S)
    if split:
        gl=Image.new('L',(450,300),0); ImageDraw.Draw(gl).ellipse([22,60,250,290],fill=150); im.paste(Image.new('RGB',im.size,tuple(int(c*.42) for c in col)),(0,0),gl.filter(ImageFilter.GaussianBlur(24)).resize(im.size))
    return im
def panel(im,col):
    d=ImageDraw.Draw(im); d.rectangle([X0*S,0,1800*S,1200*S],fill=(9,20,38)); d.rectangle([X0*S,0,(X0+6)*S,1200*S],fill=col); return d
def T(d,x,y,t,ft,fill=INK,a='la'): d.text((x*S,y*S),t,font=ft,fill=fill,anchor=a)
def P(d,x,y,t,w,sz=29,fill=INK,lh=38):
    ft=M(sz); line=''
    for q in t.split()+[None]:
        tr=(line+' '+q).strip() if q else None
        if q is None or d.textlength(tr,font=ft)>w*S: T(d,x,y,line,ft,fill); y+=lh; line=q or ''
        else: line=tr
    return y
def foot(d,code,col): T(d,1760,1118,'HOMELANCER',B(38),INK,'rs'); T(d,1760,1156,'homelancergame.com',M(25),col,'rs'); T(d,X0+38,1156,code,M(25),MUT,'ls')
def badge(d,x,y,r,s=150): d.rounded_rectangle([x*S,y*S,(x+s)*S,(y+s)*S],22*S,fill=RC[r]); T(d,x+s/2,y+s/2,r,B(s*.72),(8,12,22),'mm')
def put(im,p,cx,cy,w,h):
    a=Image.open(p).convert('RGBA'); k=min(w*S/a.width,h*S/a.height); a=a.resize((int(a.width*k),int(a.height*k)),Image.LANCZOS); im.paste(a,(int(cx*S-a.width/2),int(cy*S-a.height/2)),a)
def save(im,n): im=im.resize((1800,1200),Image.LANCZOS); im.save(f'{OUT}/{n}.png',dpi=(300,300)); return im
LAD=(('Same rank or lower','4, 5 or 6'),('One rank above you','5 or 6'),('Two ranks above','6 only'),('Three ranks above','Can’t roll'))
def ladder(d,x,y,w):
    for i,(a,b) in enumerate(LAD):
        if i%2==0: d.rounded_rectangle([(x-14)*S,(y-6)*S,(x+w+14)*S,(y+43)*S],8*S,fill=(17,36,62))
        T(d,x,y,a,M(29)); T(d,x+w,y-1,b,B(31),(255,130,120) if i==3 else GOLD,'ra'); y+=49
    return y
def bounty(n,name,role,rank,pay,at,sq,file,ship,line):
    im=base(RED); put(im,f'{A}/{ship}.png',330,880,560,430); put(im,f'{G}/assets/characters/imperium/{file}_full.webp',735,650,700,1060); d=panel(im,RED)
    T(d,40,36,name.upper(),B(84)); T(d,43,138,'Wanted: '+role,M(31),RED); badge(d,43,205,rank)
    x=X0+38; w=640; y=40
    T(d,x,y,'Fly to',M(29),RED); y+=40; T(d,x,y,at,B(42)); T(d,x+w,y+3,sq,B(42),GOLD,'ra'); y+=78
    T(d,x,y,'Get past the crew',M(29),RED); y+=40; y=P(d,x,y,f'Two ambushes of ten {rank}-rank fighters. Lay the ambush card and beat both waves.',w)+22
    T(d,x,y,'Then the boss',M(29),RED); y+=40; y=P(d,x,y,line+f' He takes two hits, rank {rank}.'.replace('He','She') if rank in 'CA' else line+f' He takes two hits, rank {rank}.',w)+22
    T(d,x,y,'Capture',M(29),RED); y+=40; y=P(d,x,y,'Win and take the pilot alive. Hand them in at a Unity station to get paid.',w)+22
    T(d,x,y,'Pay, in credits',M(29),RED); y+=42
    for a,b in(('Bounty handed in',f'{pay:,}'),('You blow up','0')): T(d,x,y,a,M(30)); T(d,x+w,y-2,b,B(35),GOLD,'ra'); y+=46
    y+=22; T(d,x,y,'Your rank, and the roll you need',M(29),RED); y+=46
    for i,r in enumerate('CBAS'):
        gap=max(0,'CBAS'.index(rank)-i); X=x+i*164; badge(d,X,y,r,62); T(d,X+76,y+31,('4+','5+','6','None')[gap],B(33 if gap<3 else 27),INK if gap<3 else (255,130,120),'lm')
    y+=62; assert y<1070,(name,y); foot(d,f'HL-BTY-{n:02d}',RED); return save(im,f'bounty-{n}')
def ambush():
    im=base(RED)
    for px,py,w in((300,430,330),(770,400,330),(535,650,470),(270,870,330),(800,880,330)): put(im,A+'/imperium_fighter.png',px,py,w,w)
    d=panel(im,RED); T(d,40,36,'AMBUSH',B(96)); T(d,43,150,'Ten fighters. Use this card for any crew or raiders.',M(31),RED)
    for i,r in enumerate('CBAS'): badge(d,43+i*150,1010,r,120)
    T(d,660,1070,'The mission sets the rank',M(29),MUT,'lm')
    x=X0+38; w=640; y=36; T(d,x,y,'Roll to hit',M(29),RED); y=ladder(d,x,y+46,w)+16
    T(d,x,y,'Each hit',M(29),RED); y+=40; y=P(d,x,y,'Takes out five ships and costs five missiles. Two hits clear the wave.',w)+16
    T(d,x,y,'Each miss',M(29),RED); y+=40; y=P(d,x,y,'They hit you. Lose one shield, or one hull when the shield is gone.',w)+16
    T(d,x,y,'Ships left',M(29),RED); y+=46
    for i in range(10): c,r=i%5,i//5; X,Y=x+c*132,y+r*92; d.rounded_rectangle([X*S,Y*S,(X+112)*S,(Y+78)*S],10*S,outline=RED,width=4*S,fill=(40,16,24)); T(d,X+56,Y+39,str(i+1),B(38),INK,'mm')
    y+=200; y=P(d,x,y,'Put a marker on the ships left. Hits carry over to your next turn.',w,27,MUT,35)
    assert y<1078,y; foot(d,'HL-AMB-01',RED); return save(im,'ambush')
def howto():
    im=base(CY,False); d=ImageDraw.Draw(im); T(d,50,40,'SHIP FIGHT',B(84)); T(d,53,142,'One six-sided die. Everyone runs their own mission.',M(31),CY)
    def col(x,w,rows,y=225):
        for h,t in rows: T(d,x,y,h,B(37),CY); y=P(d,x,y+50,t,w,29,INK,38)+24
        return y
    a=col(53,510,(('Your turn','Roll twice, then pass. Two hits clear a wave. Clear it and your turn ends; you meet the next wave on your next turn.'),('Hits carry over','One hit this turn? You only need one more next turn.'),('Missiles','Carry 30. One missile blows up one ship, so a hit costs five. With fewer, a hit only takes out that many. With none, just one.')))
    b=col(645,510,(('Kits','Use one in place of a roll. A repair kit gives back one hull. A shield repair gives back one shield.'),('Nuke','Ships of level 8 and up can carry five. It takes your whole turn. It clears a wave, counts as one hit on a boss, or drops a capital ship’s shield. 400 credits each.'),('You blow up','Hull at zero: you lose the mission and the pay.')))
    x=1240; T(d,x,225,'Roll to hit',B(37),CY); ladder(d,x+4,287,500); y=510; T(d,x,y,'Your ship',B(37),CY); y+=56
    for n,k,c in(('Shield',2,(96,190,255)),('Hull',4,(255,150,90))):
        T(d,x,y+12,n,M(29))
        for i in range(k): d.rounded_rectangle([(x+130+i*92)*S,y*S,(x+212+i*92)*S,(y+58)*S],9*S,outline=c,width=4*S)
        y+=74
    y+=10; T(d,x,y,'Ship marks',B(37),CY); y+=52
    for n,v in(('Mark One','Levels 1 to 4'),('Mark Two','Levels 5 to 8'),('Mark Three','Levels 9 to 12')): T(d,x,y,n,M(29)); T(d,x+508,y,v,M(29),MUT,'ra'); y+=42
    assert max(a,b,y)<1090,(a,b,y); T(d,1750,1118,'HOMELANCER',B(38),INK,'rs'); T(d,1750,1156,'homelancergame.com',M(25),CY,'rs'); T(d,53,1156,'HL-REF-01',M(25),MUT,'ls'); return save(im,'ship-fight')
C=[bounty(1,'Vexa Drak','Strike Pilot','C',1200,'Lantern Cloud','D6','imperium_02_vexa','imperium_fighter','Cold, ambitious and quick to strike first.'),
 bounty(2,'Garrik Rend','Veteran Pilot','B',1800,'Crossing Rocks','D8','imperium_03_garrik','imperium_fighter','Experienced, severe and hard to rattle.'),
 bounty(3,'Nyx Dar’Kesh','Assassin, Elite Pilot','A',2400,'Outer Drift','H9','imperium_04_nyx','imperium_gunship','Patient, predatory and very clever.'),
 bounty(4,'Lord Kraeg','Faction Commander','S',3600,'Violet Reach','B2','imperium_06_kraeg','imperium_gunship','Calm, calculating and relentless.'),ambush(),howto()]
C[0].save(OUT+'/bounty-hunt-cards-print.pdf',save_all=True,append_images=C[1:],resolution=300,quality=93)
s=Image.new('RGB',(1840,1860),(20,22,28))
for i,c in enumerate(C): s.paste(c.resize((900,600),Image.LANCZOS),(10+i%2*920,10+i//2*620))
s.save(OUT+'/bounty-hunt-cards.jpg',quality=90)
