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
def bounty(n,name,role,rank,pays,hp,gun,line,who):
    im=base((255,170,50)); GO=(255,190,60); a=Image.open(f'{A}/../markers4x/{who}.png').convert('RGB').resize((880*S,880*S),Image.LANCZOS); m=Image.new('L',a.size,0); k=72*S; q=880*S
    ImageDraw.Draw(m).polygon([(k,0),(q-k,0),(q,k),(q,q-k),(q-k,q),(k,q),(0,q-k),(0,k)],fill=255); im.paste(a,(100*S,40*S),m); d=panel(im,GO)
    badge(d,100,975,rank,150); T(d,280,1000,role,B(50)); T(d,280,1068,rank+' rank bounty',M(34),GO)
    x=X0+38; w=640; y=52; boss=rank=='S'
    def row(h,t):
        nonlocal y; T(d,x,y,h,M(31),GO); y+=44; y=P(d,x,y,t,w,31,INK,41)+24
    row('Fly to','Roll 1D6 on the Nebula Sector table.')
    if boss: row('Board his ship','He’s on an Imperium capital ship. Go in, and fight all the way down to purple.'); row('Beat him',line+' 100 life. See his card.'); row('Win','Get back out and bring him to a Unity station.')
    else: row('Roll for it',line+' Roll 1D6 when you get there.'); row('Miss?','Lose 20 life. Roll again next turn, or pull out.'); row('Capture','Bring them to a Unity station.')
    T(d,x,y,'Pay, in credits',M(31),GO); y+=46
    for a_,b_ in pays+[('You blow up' if not boss else 'You go down','0')]: T(d,x,y,a_,M(31)); T(d,x+w,y-2,b_,B(37),GOLD,'ra'); y+=48
    if boss: y+=20
    else:
        y+=18; T(d,x,y,'Your rank, and the roll you need',M(29),GO); y+=48
        for i,r in enumerate('CBAS'):
            n_=max(2,4+'CBAS'.index(rank)-i); X=x+i*164; badge(d,X,y,r,58); T(d,X+70,y+29,f'{n_}+' if n_<6 else '6',B(34),INK,'lm')
    y+=58; assert y<1078,(name,y); foot(d,f'HL-BTY-{n:02d}',GO); return save(im,f'bounty-{n}')
def ambush():
    im=base(RED)
    for px,py,w in((300,430,330),(770,400,330),(535,650,470),(270,870,330),(800,880,330)): put(im,A+'/imperium_fighter.png',px,py,w,w)
    d=panel(im,RED); T(d,40,36,'AMBUSH',B(96)); T(d,43,150,'Ten fighters. Use this card for any crew or raiders.',M(31),RED)
    for i,r in enumerate('CBAS'): badge(d,43+i*150,1010,r,120)
    T(d,660,1070,'The mission sets the rank',M(29),MUT,'lm')
    x=X0+38; w=640; y=36; T(d,x,y,'Roll to hit',M(29),RED); y=ladder(d,x,y+46,w)+16
    T(d,x,y,'Each hit',M(29),RED); y+=40; y=P(d,x,y,'Takes out five ships and costs five missiles. Two hits clear the wave.',w)+16
    T(d,x,y,'Each miss',M(29),RED); y+=40; y=P(d,x,y,'They hit you for 15. Shield first, then hull.',w)+16
    T(d,x,y,'Ships left',M(29),RED); y+=46
    for i in range(10): c,r=i%5,i//5; X,Y=x+c*132,y+r*92; d.rounded_rectangle([X*S,Y*S,(X+112)*S,(Y+78)*S],10*S,outline=RED,width=4*S,fill=(40,16,24)); T(d,X+56,Y+39,str(i+1),B(38),INK,'mm')
    y+=200; y=P(d,x,y,'Put a marker on the ships left. Hits carry over to your next turn.',w,27,MUT,35)
    assert y<1078,y; foot(d,'HL-AMB-01',RED); return save(im,'ambush')
def howto():
    im=base(CY,False); d=ImageDraw.Draw(im); T(d,50,40,'SPACE',B(84)); T(d,53,142,'Take a mission, fly there, roll once, come back, get paid. Repeat.',M(31),CY)
    def col(x,w,rows,y=225):
        for h,t in rows: T(d,x,y,h,B(35),CY); y=P(d,x,y+46,t,w,28,INK,36)+20
        return y
    a=col(53,510,(('Your turn','Fly one hop, then roll or fight, then pass.'),('Flying','Hop from place to place. No square counting: use a string or a finger. Trade lanes are three times as fast. Clouds and asteroids are dangerous: see the TRAVEL card.'),('Everyday missions','Roll 1D6 when you get there. A miss costs 20 life. Super Missile: add 1. Nuke, level 8 ships and up: add 2.'),('Dungeons','Battleships and facilities are played room by room. See the boarding rules.')))
    b=col(645,510,(('Other pilots','In range, fire your missiles and your cannon. Each missile does 3D6. Clouds and rocks halve the damage.'),('Mines','One mine stops one missile. It can’t stop the cannon.'),('Boosts','A boost dodges the whole volley. Docking refills them.'),('Repairs','Only at a station, and they cost 50 credits a point. A kit gives 20 anywhere.'),('You blow up','Lose the mission and what you carry. Start again at Liberty Hub.')))
    x=1240; T(d,x,225,'The roll you need',B(35),CY); y=283
    for i,(m,v) in enumerate((('Two ranks below you','2 or more'),('One rank below','3 or more'),('Your rank','4 or more'),('One rank above','5 or 6'),('Two ranks above','6 only'),('Three ranks above','Can’t roll'))):
        if i%2==0: d.rounded_rectangle([(x-10)*S,(y-6)*S,(x+522)*S,(y+41)*S],8*S,fill=(17,36,62))
        T(d,x+4,y,m,M(28)); T(d,x+508,y-1,v,B(30),(255,130,120) if i==5 else GOLD,'ra'); y+=47
    y+=16; T(d,x,y,'Your ship',B(35),CY); T(d,x+400,y+6,'Shield',M(27),MUT,'ra'); T(d,x+508,y+6,'Hull',M(27),MUT,'ra'); y+=52
    for n,k,v in(('Mark One, levels 1 to 4','20','40'),('Mark Two, 5 to 8','30','60'),('Mark Three, 9 to 12','40','80')): T(d,x,y,n,M(27)); T(d,x+400,y-2,k,B(31),(96,190,255),'ra'); T(d,x+508,y-2,v,B(31),(255,150,90),'ra'); y+=44
    y+=16; T(d,x,y,'By mark: One, Two, Three',B(35),CY); y+=52
    for n,v in(('A hop, in inches','2, 3, 4'),('Firing range, in inches','3, 3, 3'),('Missiles at once','2, 3, 4'),('Mines','10, 12, 14'),('Boosts','1, 2, 3')): T(d,x,y,n,M(28)); T(d,x+508,y-1,v,B(30),INK,'ra'); y+=42
    assert max(a,b,y)<1092,(a,b,y); T(d,1750,1118,'HOMELANCER',B(38),INK,'rs'); T(d,1750,1156,'homelancergame.com',M(25),CY,'rs'); T(d,53,1156,'HL-REF-01',M(25),MUT,'ls'); return save(im,'ship-fight')
def travel():
    im=base(CY,False); d=ImageDraw.Draw(im); T(d,50,40,'TRAVEL',B(84)); T(d,53,142,'Clouds and asteroids: go through and take the risk, or go around.',M(31),CY)
    for x,h,t,c in((53,'Go around','Takes one turn longer. Safe, no roll.',(92,240,140)),(905,'Go through','The quick way. Roll 1D6 before you go in.',GOLD)):
        d.rounded_rectangle([x*S,205*S,(x+812)*S,340*S],14*S,outline=c,width=4*S,fill=(17,36,62)); T(d,x+30,222,h,B(44),c); P(d,x+30,282,t,760,28,INK,36)
    for i,(n,h,t,c) in enumerate((('1 or 2','Clear','Nothing happens. You fly the whole way.',(92,240,140)),('3 or 4','Asteroids','You have to weave through them. Stop halfway, your turn is over. Next turn you fly out free.',GOLD),('5 or 6','Pirates','Ten ships jump you. Stop halfway and fight, or spend a boost and get away.',(255,130,120)))):
        x=53+i*568; d.rounded_rectangle([x*S,372*S,(x+528)*S,650*S],14*S,outline=c,width=4*S,fill=(12,26,46)); T(d,x+28,392,n,B(64),c); T(d,x+28,476,h,B(36)); P(d,x+28,524,t,476,27,INK,35)
    T(d,53,690,'Fighting pirates',B(38),(255,130,120)); y=P(d,53,744,'Roll 1D6 up to three times. Each 4 or more takes out half of them. Each miss costs you 10 life. Two hits and you win 500 credits. One hit, and the other half is still there next turn.',780,33,INK,43)
    T(d,53,y+22,'Ships left',M(29),MUT)
    for i in range(2): X=250+i*300; d.rounded_rectangle([X*S,(y+8)*S,(X+270)*S,(y+76)*S],10*S,outline=(255,130,120),width=4*S,fill=(40,16,24)); T(d,X+135,y+42,('10','5')[i],B(38),INK,'mm')
    T(d,905,690,'Everywhere else',B(38),CY); P(d,905,744,'Trade lanes are safe, no roll. In open space, roll 1D6 each turn you fly: only a 6 is trouble, and it’s pirates. Flying out of a cloud you are already in is safe.',780,33,INK,43)
    T(d,1750,1118,'HOMELANCER',B(38),INK,'rs'); T(d,1750,1156,'homelancergame.com',M(25),CY,'rs'); T(d,53,1156,'HL-REF-02',M(25),MUT,'ls'); return save(im,'travel')
C=[bounty(1,'Vexa Drak','Strike Pilot','C',[('You rolled 1','2,000'),('You rolled 2','4,000')],30,'2D6','Cold, ambitious and quick to strike first.','vexa'),
 bounty(2,'Garrik Rend','Veteran Pilot','B',[('You rolled 3','8,000'),('You rolled 4','15,000')],50,'3D6','Experienced, severe and hard to rattle.','garrik'),
 bounty(3,'Nyx Dar’Kesh','Assassin, Elite Pilot','A',[('You rolled 5','25,000')],80,'3D8','Patient, predatory and very clever.','nyx'),
 bounty(4,'Lord Kraeg','Faction Commander','S',[('You rolled 6','50,000')],120,'4D8','Calm, calculating and relentless.','kraeg'),howto(),travel()]
C[0].save(OUT+'/bounty-hunt-cards-print.pdf',save_all=True,append_images=C[1:],resolution=300,quality=93)
s=Image.new('RGB',(1840,1860),(20,22,28))
for i,c in enumerate(C): s.paste(c.resize((900,600),Image.LANCZOS),(10+i%2*920,10+i//2*620))
s.save(OUT+'/bounty-hunt-cards.jpg',quality=90)
