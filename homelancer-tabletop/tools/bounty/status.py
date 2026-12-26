# The three status cards every player keeps: pilot, mech and ship. Uses cards.py.
import sys, os
R0=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,R0)
import cards as K
from cards import *
BLU=(96,190,255); ORG=(255,150,90); W=640; X=X0+38
def boxes(d,x,y,n,col,w,h,gap=10,lab=None):
    for i in range(n):
        a=x+i*(w+gap); d.rounded_rectangle([a*S,y*S,(a+w)*S,(y+h)*S],9*S,outline=col,width=4*S,fill=(12,28,50))
        if lab: T(d,a+w/2,y+h/2,lab[i],B(h*.5),INK,'mm')
def write(d,x,y,w,h=62): d.rounded_rectangle([x*S,y*S,(x+w)*S,(y+h)*S],9*S,outline=(120,146,176),width=3*S,fill=(16,32,54))
def head(d,t,s,col): T(d,40,36,t,B(92)); T(d,43,146,s,M(31),col)
def ranks(d,x,y,s=78):
    for i,r in enumerate('CBAS'): d.rounded_rectangle([(x+i*(s+12))*S,y*S,(x+i*(s+12)+s)*S,(y+s)*S],14*S,outline=RC[r],width=5*S,fill=(12,28,50)); T(d,x+i*(s+12)+s/2,y+s/2,r,B(s*.6),RC[r],'mm')
def pilot():
    im=base(BLU); put(im,A+'/pilot.png',540,670,760,960); d=panel(im,BLU); head(d,'PILOT','You keep your pilot. Ships and mechs can be swapped.',BLU)
    y=36; T(d,X,y,'Name',M(29),BLU); write(d,X,y+40,W); y+=124; T(d,X,y,'Rank',M(29),BLU); ranks(d,X,y+42); y+=140
    T(d,X,y,'HP',M(29),BLU); boxes(d,X,y+42,6,(92,230,140),98,58,10,['10','20','30','40','50','60']); T(d,X+W,y+4,'40, plus 10 for each armor mark after the first',M(24),MUT,'ra'); y+=118
    T(d,X,y,'Armor',M(29),BLU); boxes(d,X,y+42,3,INK,94,58,10,['1','2','3']); T(d,X+330,y,'Weapon',M(29),BLU); boxes(d,X+330,y+42,3,INK,94,58,10,['1','2','3']); y+=108; T(d,X,y,'Carry in 1, 2 or 3 things',M(23),MUT); T(d,X+330,y,'Laser, Gunnar, Rail Rifle',M(23),MUT); y+=42
    T(d,X,y,'Care kits, 10 HP each',M(29),BLU); boxes(d,X,y+42,4,INK,94,54); y+=112
    T(d,X,y,'Key cards',M(29),BLU)
    for i,(n,c) in enumerate((('Yellow',(255,212,64)),('Orange',(255,146,52)),('Red',(255,84,84)),('Purple',(190,120,255)))): d.rounded_rectangle([(X+i*162)*S,(y+42)*S,(X+i*162+152)*S,(y+100)*S],9*S,outline=c,width=5*S,fill=(12,28,50)); T(d,X+i*162+76,y+71,n,B(27),c,'mm')
    y+=122; T(d,X,y,'Credits',M(29),BLU); write(d,X,y+40,W); y+=112
    assert y<1078,y; foot(d,'HL-STA-01',BLU); return save(im,'status-pilot')
def ship():
    im=base(BLU); put(im,A+'/unity_ship.png',540,640,960,760); d=panel(im,BLU); head(d,'SHIP','Your token stands for you, your ship and your mech.',BLU)
    y=30; T(d,X,y,'Ship',M(29),BLU); write(d,X,y+38,W,56); y+=108; T(d,X,y,'Level',M(29),BLU); y+=40
    for i in range(12):
        a=X+i*53+(i//4)*5; c=(BLU,(92,230,140),(255,212,64))[i//4]; d.rounded_rectangle([a*S,y*S,(a+46)*S,(y+50)*S],8*S,outline=c,width=4*S,fill=(12,28,50)); T(d,a+23,y+25,str(i+1),B(25),INK,'mm')
    for i,n in enumerate(('Mark One','Mark Two','Mark Three')): T(d,X+i*217,y+58,n,M(24),(BLU,(92,230,140),(255,212,64))[i])
    y+=100
    for i,(n,v,c) in enumerate((('Shield','20, 30, 40 + 10s',BLU),('Hull','40, 60, 80',ORG))): T(d,X+i*330,y,n,M(29),c); T(d,X+i*330+300,y+3,v,M(24),MUT,'ra'); write(d,X+i*330,y+38,300,64)
    y+=118
    y+=6; T(d,X,y,'Missiles, 30',M(29),BLU); boxes(d,X,y+40,6,(190,206,226),98,54,10,['5']*6); y+=112
    T(d,X,y,'Nukes, level 8+',M(29),BLU); boxes(d,X,y+40,5,(255,212,64),58,54,8); T(d,X+375,y,'Boosts, one a mark',M(26),BLU); boxes(d,X+375,y+40,3,INK,80,54,12,['1','2','3']); y+=112
    T(d,X,y,'Mines: 10, 12 or 14 by mark',M(29),BLU); boxes(d,X,y+40,14,(230,150,255),38,54,8); y+=112
    T(d,X,y,'Kits',M(29),BLU); boxes(d,X,y+40,4,ORG,54,54,8); T(d,X+330,y,'Cannon',M(29),BLU); write(d,X+330,y+38,300,58); y+=112
    T(d,X,y,'In the hold',M(29),BLU); write(d,X,y+38,W,56); y+=98; assert y<1085,y; foot(d,'HL-STA-02',BLU); return save(im,'status-ship')
def mech():
    im=base(BLU); put(im,G+'/assets/crew_standees/mech_unity_l1.png',540,690,820,960); d=panel(im,BLU); head(d,'MECH','Write what’s left of each part.',BLU)
    y=30; T(d,X,y,'Mech',M(29),BLU); write(d,X,y+38,W,56); y+=112
    T(d,X+300,y-6,'Mark 1, 2, 3',M(24),MUT,'ra'); y+=28
    for n,v,c in(('Shield','20, 30, 40',BLU),('Core','40, 60, 80',ORG),('Left arm','20, 30, 40',ORG),('Right arm','20, 30, 40',ORG),('Legs','20, 30, 40',ORG)): T(d,X,y+27,n,M(31),INK,'lm'); T(d,X+300,y+27,v,B(26),c,'rm'); write(d,X+330,y,310,54); y+=63
    y+=8; T(d,X,y,'Weapons',M(29),BLU); T(d,X+W-60,y,'Roll',M(24),MUT,'ra'); T(d,X+W,y,'Sq',M(24),MUT,'ra'); y+=40
    for a,b,r in(('Left: Pulse Cannon','2, 3, 4D6',8),('Right: Laser Cannon','2, 3, 4D8',8),('Core: Missile','3D6',10),('Core: Super Missile, Mark 2+','4D8',10)):
        T(d,X,y,a,M(27)); T(d,X+W-60,y,b,B(27),ORG,'ra'); T(d,X+W,y,str(r),B(27),INK,'ra'); y+=39
    y+=8; T(d,X,y,'Boosts, one a mark',M(29),BLU); boxes(d,X,y+40,3,INK,110,50,12,['1','2','3']); y+=104
    y=P(d,X,y,'Arm gone: its weapon is gone. Legs gone: move half as far. Core gone: you’re out.',W,25,MUT,32)
    assert y<1078,y; foot(d,'HL-STA-03',BLU); return save(im,'status-mech')
if __name__=='__main__':
    C=[pilot(),mech(),ship()]
    C[0].save(OUT+'/status-cards-print.pdf',save_all=True,append_images=C[1:],resolution=300,quality=93)
    s=Image.new('RGB',(1840,1240),(20,22,28))
    for i,c in enumerate(C): s.paste(c.resize((900,600),Image.LANCZOS),(10+i%2*920,10+i//2*620))
    s.save(OUT+'/status-cards.jpg',quality=90)

