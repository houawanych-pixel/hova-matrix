# Weapon sheets for your ship, 4 x 6: numbered slots on the ship, a line for each to pencil in what you equip.
# Slot counts from the owner's SHIP TEMPLATES sheet (Bible, Dec 15, 2026): 4 core + 2 wing, 5 + 4, 6 + 6. HL-STA-04 to 06
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cards import *
from status import write,W,X,BLU,ORG,foot
TOP='/tmp/top/big%d.png'; GRN=(92,230,140); YEL=(255,212,64)
L=[('LEVEL 1','Core Interceptor. Mark One, levels 1 to 4',BLU,20,40,[(.488,.09),(.41,.30),(.57,.30),(.49,.58)],[(.17,.52),(.825,.52)]),
   ('LEVEL 2','Strike Fighter. Mark Two, levels 5 to 8',GRN,30,60,[(.5,.11),(.42,.33),(.58,.33),(.5,.49),(.5,.66)],[(.29,.47),(.71,.47),(.10,.655),(.90,.655)]),
   ('LEVEL 3','Capital Variant. Mark Three, levels 9 to 12',YEL,40,80,[(.5,.17),(.41,.42),(.59,.42),(.5,.53),(.38,.65),(.62,.65)],[(.245,.44),(.755,.44),(.075,.61),(.925,.61),(.20,.775),(.80,.775)])]
def sheet(n):
    t,sub,col,sh,hp,core,wing=L[n]; im=base(col); a=Image.open(TOP%(n+1)).convert('RGBA'); w=1000*S; a=a.resize((w,w),Image.LANCZOS); ox,oy=40*S,175*S; im.paste(a,(ox,oy),a); d=panel(im,col); T(d,40,36,t,B(92)); T(d,43,146,sub,M(31),col)
    for k,(p,c) in enumerate([(q,INK) for q in core]+[(q,ORG) for q in wing]):
        x,y=ox/S+p[0]*1000,oy/S+p[1]*1000; r=37; d.ellipse([(x-r)*S,(y-r)*S,(x+r)*S,(y+r)*S],fill=(6,12,24),outline=c,width=6*S); T(d,x,y,str(k+1),B(42),c,'mm')
    y=30; T(d,X,y,'Ship name',M(29),BLU); write(d,X,y+38,W,56); y+=108
    for i,(q,v,c) in enumerate((('Shield',sh,BLU),('Hull',hp,ORG))): T(d,X+i*330,y,q,M(29),c); T(d,X+i*330+300,y+3,'Full: %d'%v,M(24),MUT,'ra'); write(d,X+i*330,y+38,300,56)
    y+=112; T(d,X,y,'Slot',M(26),MUT); T(d,X+78,y,'Weapon or gear',M(26),MUT); T(d,X+W,y,'Dice',M(26),MUT,'ra'); y+=40; tot=len(core)+len(wing); h=min(66,(1080-y)/tot-6)
    for k in range(tot):
        c=INK if k<len(core) else ORG; cy=y+h/2; r=h/2-1; d.ellipse([(X+6)*S,(cy-r)*S,(X+6+2*r)*S,(cy+r)*S],fill=(6,12,24),outline=c,width=4*S); T(d,X+6+r,cy,str(k+1),B(h*.56),c,'mm'); write(d,X+78,y,412,h); write(d,X+502,y,138,h); y+=h+6
    if y<930: T(d,X,y+12,'Notes',M(26),MUT); write(d,X,y+50,W,1068-y-50)
    T(d,X,1088,'White: core. Orange: wing.',M(24),MUT); T(d,1760,1124,'HOMELANCER',B(32),INK,'rs'); T(d,1760,1160,'homelancergame.com',M(23),col,'rs'); T(d,X,1160,'HL-STA-0%d'%(n+4),M(23),MUT,'ls'); return save(im,'ship-slots-%d'%(n+1))
if __name__=='__main__':
    c=[sheet(n) for n in range(3)]; c[0].save(OUT+'/ship-slots.pdf',save_all=True,append_images=c[1:],resolution=300,quality=93); s=Image.new('RGB',(1500,1000),(20,22,28))
    for i,q in enumerate(c): s.paste(q.resize((740,493),Image.LANCZOS),(5+i%2*750,3+i//2*500))
    s.save('/tmp/slots.jpg',quality=90)
