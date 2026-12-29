# The hall roll card, HL-RUL-05, and a blank letter page of quarter-inch squares to draw halls on.
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cards import *
R=os.environ.get('HL_ROOMS','/home/claude/tabletop/rooms')+'/out/'
def card():
    im=Image.new('RGB',(1800*S,1200*S),(6,12,24)); d=ImageDraw.Draw(im); T(d,45,34,'ROLL THE HALLS',B(84)); T(d,48,132,'Two dice for every hall: one for the shape, one for the guards.',M(33),CY)
    for i,(n,k) in enumerate((('Straight','S23'),('Corner','S24'),('T','S21'),('Cross','S22'),('Dead end','S28'))):
        x=48+i*229; a=Image.open(R+k+'.png').convert('RGB').resize((214*S,214*S),Image.LANCZOS); im.paste(a,(x*S,200*S)); d.rectangle([x*S,200*S,(x+214)*S,414*S],outline=(90,120,160),width=3*S)
        for q,v in enumerate(('1','23','4','5','6')[i]): d.rounded_rectangle([(x+8+q*74)*S,208*S,(x+74+q*74)*S,274*S],12*S,fill=(244,240,240)); T(d,x+41+q*74,241,v,B(48),(10,14,24),'mm')
        T(d,x+107,446,n,B(33),INK,'mm')
    T(d,48,488,'If a piece doesn’t fit, or a side goes nowhere, swap it for one that does.',M(28),MUT)
    x=1210; T(d,x,200,'Draw it on the grid,',B(38),INK); T(d,x,246,'or lay a hall tile.',B(38),INK); P(d,x,308,'Then step in. No square counting: you move one hall or room at a time.',540,31,MUT,41)
    T(d,48,556,'Halls, guards and troops',B(42),GOLD); X=(210,300,440,580); y=616
    for q,t in zip(X,('Halls','1 guard','2 guards','3 guards')): T(d,q+(40 if t=='Halls' else 60),y,t,M(27),MUT,'ma')
    T(d,830,y,'Roll 1-3',M(27),MUT,'ma'); T(d,960,y,'Roll 4-6',M(27),MUT,'ma'); T(d,1040,y,'Next key',M(27),MUT,'la'); y=664; RK={'C':(96,190,255),'B':(92,230,140),'A':(255,170,70),'S':(255,84,84)}
    for n,c,h,g,a,b,k in(('Yellow',(255,212,0),3,('5, 6','',''),'C','B','B rank'),('Orange',(255,140,40),4,('4, 5','6',''),'B','A','A rank'),('Red',(255,70,70),5,('3, 4','5','6'),'A','A','S rank'),('Purple',(180,110,255),6,('3, 4','5','6'),'A','A','The boss')):
        T(d,48,y,n,B(38),c); T(d,250,y,str(h),B(38),INK,'ma')
        for q,v in zip(X[1:],g): T(d,q+60,y,v,B(35),INK,'ma')
        for q,v in((830,a),(960,b)): d.rounded_rectangle([(q-25)*S,(y-3)*S,(q+25)*S,(y+45)*S],9*S,outline=RK[v],width=4*S); T(d,q,y+21,v,B(32),RK[v],'mm')
        T(d,1040,y+21,k,B(33),INK,'lm'); y+=60
    y=P(d,48,y+16,'Troops are for facilities. On a ship the mission sets them: Low C or B, Medium B or A, High A.',1130,29,MUT,38)
    y=P(d,48,y+12,'Sneak past hall guards with a 4 or more, or a 3 with Stealth Gear. Miss, and they’ve seen you.',1130,31,INK,41); assert y<1130,y
    x=1300; T(d,x,556,'The rooms',B(42),GOLD); y=P(d,x,616,'Start in yellow. Once its halls are rolled, draw one of its rooms at each door. On your last color, the target replaces the door.',450,30,INK,39)+12
    for c,n,t in(((255,212,0),'Yellow','Armory, guard, orange door'),((255,140,40),'Orange','Safe, guard, red door'),((255,70,70),'Red','Medbay, Bio Lab, purple door'),((180,110,255),'Purple','Boss, target')): T(d,x,y,n,B(31),c); T(d,x,y+36,t,M(27),INK); y+=76
    foot(d,'',CY); T(d,48,1156,'HL-RUL-05',M(25),MUT,'ls'); return save(im,'hall-roll')
def grid():
    im=Image.new('RGB',(2550,3300),(255,255,255)); d=ImageDraw.Draw(im); f=lambda n,s: ImageFont.truetype(F+n+'.otf',s)
    for v in range(0,41): d.line([75+v*60*1.0,0,75,0],fill=(255,255,255)); 
    for v in range(33): x=75+v*75; d.line([x,225,x,3225],fill=(120,130,145) if v%4==0 else (200,206,214),width=4 if v%4==0 else 2)
    for v in range(41): y=225+v*75; d.line([75,y,2475,y],fill=(120,130,145) if v%4==0 else (200,206,214),width=4 if v%4==0 else 2)
    d.text((75,110),'HOMELANCER',font=f('InterDisplay-Bold',64),fill=(20,26,40),anchor='lm'); d.text((2475,110),'Draw your halls. Quarter-inch squares. Print at 100%.',font=f('Inter-SemiBold',36),fill=(90,98,112),anchor='rm'); im.save(OUT+'/hall-grid.png'); return im
c=card(); g=grid(); c.save(OUT+'/hall-roll.pdf',resolution=300,quality=93); g.save(OUT+'/hall-grid.pdf',resolution=300,quality=90); c.resize((1500,1000),Image.LANCZOS).save('/tmp/hr.jpg',quality=90)
