# The hall roll card, HL-RUL-05, and a blank letter page of quarter-inch squares to draw halls on.
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cards import *
R=os.environ.get('HL_ROOMS','/home/claude/tabletop/rooms')+'/out/'
def card():
    im=Image.new('RGB',(1800*S,1200*S),(6,12,24)); d=ImageDraw.Draw(im); T(d,45,34,'ROLL THE HALLS',B(84)); T(d,48,132,'One die for every hall. Draw it on the grid, or lay a hall tile.',M(33),CY)
    for i,(n,k,g) in enumerate((('Straight','S23',0),('Straight','S23',1),('T','S21',0),('T','S21',1),('Cross','S22',0),('Dead end','S28',0))):
        x=48+i*286; a=Image.open(R+k+'.png').convert('RGB').resize((262*S,262*S),Image.LANCZOS); im.paste(a,(x*S,200*S)); d.rectangle([x*S,200*S,(x+262)*S,462*S],outline=(90,120,160),width=3*S); d.rounded_rectangle([(x+8)*S,208*S,(x+74)*S,274*S],12*S,fill=(244,240,240)); T(d,x+41,241,str(i+1),B(48),(10,14,24),'mm')
        if g: d.ellipse([(x+98)*S,298*S,(x+164)*S,364*S],fill=(200,30,30),outline=(255,255,255),width=4*S); T(d,x+131,331,'!',B(46),(255,255,255),'mm')
        T(d,x+131,492,n,B(33),INK,'mm'); T(d,x+131,530,'with a guard' if g else 'search it' if k=='S28' else '',M(27),(255,120,110) if g else GOLD,'mm')
    T(d,48,580,'Each color has its own deck',B(42),GOLD); y=P(d,48,636,'Roll three halls. Then take the halls away and draw that color’s room cards: a guard with the key card, something useful, and the next colored door. Halls are free. A room is your action for the turn.',800,31,INK,41); y=P(d,48,y+14,'What’s behind orange stays orange. When a color’s door opens, start its deck.',800,31,INK,41); T(d,48,y+22,'Low stops at orange. Medium stops at red.',B(33),INK); T(d,48,y+64,'High goes all the way to purple.',B(33),(190,120,255))
    x=930; T(d,x,580,'Roll for each hall guard',B(42),GOLD); T(d,x+300,640,'1, 2, 3',M(29),MUT,'ma'); T(d,x+440,640,'4, 5, 6',M(29),MUT,'ma'); T(d,x+580,640,'Has the key',M(29),MUT,'la'); y=684; RK={'C':(96,190,255),'B':(92,230,140),'A':(255,170,70),'S':(255,84,84)}
    for n,c,a,b,k in(('First',INK,'C','B','C or B'),('Yellow',(255,212,0),'C','B','B'),('Orange',(255,140,40),'B','A','A'),('Red',(255,70,70),'A','A','S'),('Purple',(180,110,255),'A','A','S')):
        T(d,x,y,n,B(36),c)
        for j,q in enumerate((a,b)): d.rounded_rectangle([(x+276+j*140)*S,(y-2)*S,(x+324+j*140)*S,(y+44)*S],9*S,outline=RK[q],width=4*S); T(d,x+300+j*140,y+21,q,B(31),RK[q],'mm')
        T(d,x+580,y+21,k,B(33),INK,'lm'); y+=56
    y=P(d,x,y+12,'Sneak past a hall guard with a 4 or more. Miss, and they’ve seen you. S rank is only for bosses.',800,31,INK,41)
    foot(d,'',CY); T(d,48,1156,'HL-RUL-05',M(25),MUT,'ls'); return save(im,'hall-roll')
def grid():
    im=Image.new('RGB',(2550,3300),(255,255,255)); d=ImageDraw.Draw(im); f=lambda n,s: ImageFont.truetype(F+n+'.otf',s)
    for v in range(0,41): d.line([75+v*60*1.0,0,75,0],fill=(255,255,255)); 
    for v in range(33): x=75+v*75; d.line([x,225,x,3225],fill=(120,130,145) if v%4==0 else (200,206,214),width=4 if v%4==0 else 2)
    for v in range(41): y=225+v*75; d.line([75,y,2475,y],fill=(120,130,145) if v%4==0 else (200,206,214),width=4 if v%4==0 else 2)
    d.text((75,110),'HOMELANCER',font=f('InterDisplay-Bold',64),fill=(20,26,40),anchor='lm'); d.text((2475,110),'Draw your halls. Quarter-inch squares. Print at 100%.',font=f('Inter-SemiBold',36),fill=(90,98,112),anchor='rm'); im.save(OUT+'/hall-grid.png'); return im
c=card(); g=grid(); c.save(OUT+'/hall-roll.pdf',resolution=300,quality=93); g.save(OUT+'/hall-grid.pdf',resolution=300,quality=90); c.resize((1500,1000),Image.LANCZOS).save('/tmp/hr.jpg',quality=90)
