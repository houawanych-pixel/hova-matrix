# The eight reputation cards, one for each main faction (owner, by voice, Dec 27, 2026): do a mission for one and it goes up, and its one rival goes down.
# The scale of -10 to +10 and +1 for a mission are from his rulebook (Galaxy Bible). The six levels, their colors, the rival pairs, the alliances and where you start are Homelancer Digital's own (its numbers divided by ten).
# python3 cards.py <Homelancer Digital folder> <out folder>
import sys,os
from PIL import Image,ImageDraw,ImageFilter
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/../terra')
from terra import B,M,INK,CY,MUT,wrap
G,O=sys.argv[1:3]; os.makedirs(O,exist_ok=True)
F=[('unity','Unity','Imperium',(120,190,255),1),('imperium','Imperium','Unity',(255,92,86),1),('liberator','Liberator','Savagers',(80,210,200),1),('savagers','Savagers','Liberator',(255,120,50),-4),('elyza','Elyza','Covenant',(110,150,255),1),('covenant','Covenant','Elyza',(180,120,255),1),('solarion','Solarion','Orion',(255,190,80),1),('orion','Orion','Solarion',(80,220,140),1)]
SIDE=[['Unity','Liberator','Elyza','Solarion'],['Imperium','Orion','Covenant','Savagers']]
L=[(-10,-7,'Hunted',(255,77,64),'They attack, and send hunters'),(-6,-3,'Hostile',(255,153,51),'They attack on sight'),(-2,0,'Cautious',(255,230,89),'They watch you'),(1,3,'Accepted',(102,242,140),'Dock and take missions'),(4,7,'Friendly',(89,166,255),'Welcome, the better missions'),(8,10,'Trusted',(178,115,255),'They may fight beside you')]
C=[]
for k,n,rv,col,start in F:
    c=Image.new('RGB',(1800,1200),(8,16,31)); W,H=760,760; a=Image.open(f'{G}/assets/enemy_pilots/{k}_01_clean.jpg').convert('RGB').resize((W,H),Image.LANCZOS); c.paste(a,(0,0))
    m=Image.new('L',(W,H),0); g=ImageDraw.Draw(m); [g.line([x,0,x,H],fill=int(255*max(0,(x-500)/260))) for x in range(500,W)]; [g.line([0,y,W,y],fill=max(int(255*(y-600)/160),0)) if False else None for y in range(600,H)]; c.paste((8,16,31),(0,0),m); v=Image.linear_gradient('L').resize((W,170)); c.paste((8,16,31),(0,H-170),v)
    s=Image.open(f'{G}/assets/fleet_tokens/{k}_capital.png').convert('RGBA'); s=s.resize((round(s.width*1.9),round(s.height*1.9)),Image.LANCZOS); x,y=1790-s.width-30,40; sh=Image.new('RGBA',s.size,(0,0,0,0)); sh.paste((0,0,0,170),(0,0),s.split()[3]); c.paste(sh.filter(ImageFilter.GaussianBlur(10)),(x+14,y+20),sh.filter(ImageFilter.GaussianBlur(10))); c.paste(s,(x,y),s)
    d=ImageDraw.Draw(c); X=790; d.text((X,52),'REPUTATION',font=B(34),fill=CY); d.text((X-4,92),n,font=B(118),fill=INK); ally=[q for q in next(z for z in SIDE if n in z) if q!=n]
    d.text((X,262),'Rival',font=M(28),fill=MUT); d.text((X,296),rv,font=B(52),fill=next(q[3] for q in F if q[1]==rv)); d.text((X,386),'Allies',font=M(28),fill=MUT); wrap(d,X,420,', '.join(ally),600,B(36),INK,46)
    d.rounded_rectangle([X,530,1752,716],16,fill=(18,36,64),outline=col,width=4); d.text((X+30,552),f'Finish a mission for {"the " if n in ("Imperium","Savagers") else ""}{n}',font=B(38),fill=INK); d.text((X+30,612),f'{n} up 1',font=B(50),fill=(102,242,140)); d.text((X+60+d.textlength(f'{n} up 1',font=B(50)),612),f'{rv} down 1',font=B(50),fill=(255,110,96))
    x0,y0,z=112,868,75                                                                 # the track: a quarter inch for each number
    for lo,hi,t,q,what in L:
        a,b=x0+(lo+10)*z,x0+(hi+11)*z; d.rectangle([a+3,y0-78,b-3,y0-20],fill=tuple(int(v*.28) for v in q)); d.rectangle([a+3,y0-78,b-3,y0-70],fill=q); f=B(32); d.text(((a+b)/2,y0-46),t,font=f,fill=q,anchor='mm')
        w=b-a-14; ls=['']; 
        for p in what.split():
            if d.textlength((ls[-1]+' '+p).strip(),font=M(25))>w: ls.append(p)
            else: ls[-1]=(ls[-1]+' '+p).strip()
        for i,r in enumerate(ls): d.text(((a+b)/2,y0+100+i*31),r,font=M(25),fill=INK,anchor='mm')
        for v in range(lo,hi+1): e=x0+(v+10)*z; d.rectangle([e+2,y0,e+z-2,y0+z-2],fill=tuple(int(u*.42) for u in q),outline=q,width=3); d.text((e+z/2,y0+z/2-1),('+' if v>0 else '')+str(v),font=B(30),fill=INK,anchor='mm')
    e=x0+(start+10)*z; d.rectangle([e-3,y0-5,e+z+3,y0+z+3],outline=(255,255,255),width=6); d.text((60,1100),f'Start at {"+" if start>0 else ""}{start}, the white box. Mark your place with a token.',font=M(30),fill=MUT)
    d.text((60,1166),'HL-REP-'+n.upper()[:3],font=M(25),fill=MUT,anchor='ls'); d.text((1752,1128),'HOMELANCER',font=B(38),fill=INK,anchor='rs'); d.text((1752,1166),'homelancergame.com',font=M(25),fill=CY,anchor='rs'); C.append(c)
C[0].save(f'{O}/reputation-cards.pdf',save_all=True,append_images=C[1:],resolution=300,quality=90); t=Image.new('RGB',(600,400),(6,11,22)); [t.paste(C[i].resize((390,260),Image.LANCZOS),(10+j*95,10+j*60)) for j,i in enumerate((7,1,0))]; t.save(f'{O}/reputation-cards.webp',quality=86)
o=Image.new('RGB',(1810,2430)); [o.paste(c.resize((900,600),Image.LANCZOS),(i%2*910,i//2*610)) for i,c in enumerate(C)]; o.save(f'{O}/all.png')
