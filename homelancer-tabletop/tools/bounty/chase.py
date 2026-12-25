# The chase card, 4 x 6: firing slices and drift for ships and mechs, drawn at true size (one space is one inch, 300 px). HL-RUL-03
import sys,os,math; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cards import *
SITE=os.environ.get('HL_SITE','/home/claude/hova-matrix/homelancer-tabletop')+'/duel/'
def side(code,name,pic,arc,rng,drift,col,L):
    im=Image.new('RGB',(1800*S,1200*S),(5,9,20)); d=ImageDraw.Draw(im); q=300*S; cy=600*S; cx=150*S
    for v in range(0,1800,75): d.line([v*S,0,v*S,1200*S],fill=(14,24,42) if v%300 else (44,70,108),width=S*(1 if v%300 else 2))
    for v in range(0,1201,75): d.line([0,v*S,1800*S,v*S],fill=(14,24,42) if (v-450)%300 else (44,70,108),width=S*(1 if (v-450)%300 else 2))
    ov=Image.new('RGBA',im.size,(0,0,0,0)); e=ImageDraw.Draw(ov); r=int((rng+.5)*q); e.pieslice([cx-r,cy-r,cx+r,cy+r],-arc,arc,fill=col+(58,),outline=col+(255,),width=5*S); im=Image.alpha_composite(im.convert('RGBA'),ov); d=ImageDraw.Draw(im)
    for k in range(1,drift+1):
        x=cx+k*q
        for a in range(0,360,20): d.arc([x-120*S,cy-120*S,x+120*S,cy+120*S],a,a+11,fill=(255,212,64),width=5*S)
        d.text((x,cy),'Drift '+str(k) if drift>1 else 'Drift',font=M(34),fill=(255,212,64),anchor='mm')
    a=Image.open(SITE+pic).convert('RGBA'); a=a.rotate(-90,expand=True) if 'mech' not in pic else a; k=270*S/max(a.size); a=a.resize((int(a.width*k),int(a.height*k)),Image.LANCZOS); im.paste(a,(int(cx-a.width/2),int(cy-a.height/2)),a)
    im=im.convert('RGB'); d=ImageDraw.Draw(im); return im,d,name,col,code,L
def ship():
    im,d,n,col,code,L=side('HL-RUL-03','SHIPS','unity-2.webp',22.5,4,2,(95,190,255),None)
    T(d,45,36,'SHIPS CHASE',B(84)); T(d,48,136,'A space is one inch. Lay this card on the board to check your slice.',M(33),(95,215,255))
    y=196
    for h,t in(('Move','Two moves. Turn 45 degrees with each if you like.'),): T(d,48,y,h,B(33),GOLD); T(d,190,y+2,t,M(31))
    T(d,48,y+50,'Drift',B(33),GOLD); T(d,190,y+52,'At turn end, slide two spaces ahead.',M(31))
    T(d,48,882,'Fire',B(33),GOLD); P(d,190,884,'Once a turn, before you move or after. Only inside the slice, up to four spaces.',600,31,INK,41)
    T(d,48,1036,'On the ground',B(33),GOLD); T(d,300,1038,'Nothing drifts.',M(31)); T(d,1760,1118,'HOMELANCER',B(38),INK,'rs'); T(d,1760,1156,'homelancergame.com',M(25),col,'rs'); T(d,48,1156,code,M(25),MUT,'ls'); return save(im,'chase-ship')
def mech():
    im=Image.new('RGB',(1800*S,1200*S),(5,9,20)); im,d,n,col,code,L=side('HL-RUL-04','MECHS','mech-unity-1.webp',90,3,1,(92,230,140),None)
    x=1240; ov=ImageDraw.Draw(im); ov.rectangle([(x-40)*S,0,1800*S,1200*S],fill=(9,20,38)); ov.rectangle([(x-40)*S,0,(x-34)*S,1200*S],fill=col); d=ov
    T(d,x,36,'MECHS DASH',B(70)); y=140
    for h,t in(('Move','Dash one space any way, even sideways or back. Turn up to 90 degrees.'),('Drift','Slide one more space the way you dashed. Stand still and you don’t drift.'),('Fire','Once a turn, before you move or after. Left, right and in front, up to three spaces.'),('Even fight','A Mark One mech matches a Mark Three ship.'),('On the ground','Nothing drifts.')): T(d,x,y,h,B(35),GOLD); y=P(d,x,y+46,t,520,31,INK,41)+18
    assert y<1080,y; T(d,1760,1118,'HOMELANCER',B(38),INK,'rs'); T(d,1760,1156,'homelancergame.com',M(25),col,'rs'); T(d,x,1156,code,M(25),MUT,'ls'); return save(im,'chase-mech')
c=[ship(),mech()]; c[0].save(OUT+'/chase-cards.pdf',save_all=True,append_images=c[1:],resolution=300,quality=93)
s=Image.new('RGB',(1800,600)); [s.paste(i.resize((900,600),Image.LANCZOS),(k*900,0)) for k,i in enumerate(c)]; s.save('/tmp/cc.jpg',quality=90)
