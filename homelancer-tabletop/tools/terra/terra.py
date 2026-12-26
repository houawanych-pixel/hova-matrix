# New Terra: the owner's seamless 3 x 3 map (Drive, HL_NewTerra_SeamlessMap_20261109_v1.png), cleaned, sharpened four times, new crisp labels.
# Nine 4 x 6 sector cards: a 4 x 4 in map (16 x 16 quarter-inch squares) and a 2 in strip. Tuck each strip under the next card and the map joins up.
import os,json
from PIL import Image,ImageDraw,ImageFont
A=os.path.dirname(os.path.abspath(__file__)); O=A+'/out'; os.makedirs(O,exist_ok=True); F='/usr/share/fonts/opentype/inter/'; INK=(244,240,240); CY=(95,215,255); MUT=(196,206,220); SIDE={'Elyza':(255,166,60),'Unity':(96,190,255)}
B=lambda s:ImageFont.truetype(F+'InterDisplay-Bold.otf',int(s)); M=lambda s:ImageFont.truetype(F+'Inter-SemiBold.otf',int(s))
SEC=['Open Ocean','Coastal City','Desert','Mountains','Capital City','Forest','Ice Sheet','Industrial Zone','Red Canyon']
# name, side, level (0 = dock), label x, y, number or dock mark x, y on the 1086 map
SITE=[('Old Mine','Elyza',1,274,219,220,104),('Foundry Shaft','Elyza',2,468,235,420,124),('Cold Store','Elyza',3,1010,201,948,83),('Port Meridian','Unity',0,436,521,504,537),('Research Dome','Unity',1,643,616,559,532),('Foundry Shaft','Unity',2,828,675,775,560),('Relay Bunker','Unity',3,230,1010,181,885),('Iron Foundry','Elyza',0,590,854,652,873)]
def mark(d,x,y,s,l,c):
    import math
    if l: d.rounded_rectangle([x-s,y-s,x+s,y+s],s*.14,fill=(8,12,20),outline=c,width=max(2,int(s*.16))); d.text((x,y),str(l),font=B(s*1.35),fill=c,anchor='mm')
    else:
        h=lambda r:[(x+r*math.cos(math.pi/3*i),y+r*math.sin(math.pi/3*i)) for i in range(6)]; d.polygon(h(s*1.15),fill=c); d.polygon(h(s*.92),fill=(8,12,20)); d.polygon(h(s*.5),fill=c)
def draw(k):                                                                               # k = pixels for each square of the source
    im=Image.open(A+'/big.png').convert('RGB'); n=round(1086*k); im=im.resize((n,n),Image.LANCZOS) if n!=im.width else im; d=ImageDraw.Draw(im)
    def t(x,y,s,f,c,a): d.text((x*k,y*k),s,font=f,fill=c,anchor=a,stroke_width=max(2,round(1.5*k)),stroke_fill=(4,8,16))
    for i,s in enumerate(SEC): x,y=i%3*362+11,i//3*362+9; t(x,y,'ABC'[i//3]+str(i%3+1),B(23*k),INK,'la'); t(x,y+27,s.upper(),B(13*k),CY,'la')
    for a,side,l,x,y,mx,my in SITE: mark(d,mx*k,my*k,15*k,l,SIDE[side]); t(x,y,a.upper(),B(14.5*k),INK,'mm'); t(x,y+17,f'{side.upper()} FACILITY, LEVEL {l}' if l else side.upper()+' DOCK',B(10.5*k),SIDE[side],'mm')
    return im
def wrap(d,x,y,s,w,f,c,lh):
    line=''
    for q in s.split()+[None]:
        z=(line+' '+q).strip() if q else None
        if q is None or d.textlength(z,font=f)>w: d.text((x,y),line,font=f,fill=c); y+=lh; line=q or ''
        else: line=z
    return y
def card(i,big):
    r,c=divmod(i,3); q=big.width//3; im=Image.new('RGB',(1800,1200),(9,20,38)); a=big.crop((c*q,r*q,(c+1)*q,(r+1)*q)).resize((1200,1200),Image.LANCZOS); g=Image.new('RGBA',(1200,1200),(0,0,0,0)); d=ImageDraw.Draw(g)
    for v in range(75,1200,75): w=3 if v%300==0 else 2; f=(255,255,255,62 if v%300==0 else 38); d.line([v,0,v,1200],fill=f,width=w); d.line([0,v,1200,v],fill=f,width=w)
    a.paste(g,(0,0),g); im.paste(a,(0,0)); d=ImageDraw.Draw(im); d.rectangle([1200,0,1206,1200],fill=CY); X=1244; W=516; code='ABC'[r]+str(c+1)
    d.text((X,46),'NEW TERRA',font=B(40),fill=CY); d.text((X,96),code,font=B(150),fill=INK); d.text((X,270),SEC[i],font=B(58),fill=INK); y=372
    here=[s for s in SITE if s[3]//362==c and s[4]//362==r and s[5]//362==c]
    for a_,side,l,*_ in sorted(here,key=lambda s:s[2]):
        col=SIDE[side]; d.rounded_rectangle([X-14,y,X+W,y+176],14,fill=(17,36,62),outline=col,width=3); mark(d,X+42,y+56,32,l,col); d.text((X+98,y+22),a_,font=B(42),fill=INK); d.text((X+98,y+72),f'{side} facility, level {l}' if l else side+' dock',font=M(28),fill=col)
        wrap(d,X+12,y+118,{0:'Unity ships land here.' if side=='Unity' else 'Elyza ships land here.',1:'A dungeon for Low missions.',2:'A dungeon for Medium missions.',3:'A dungeon for High missions.'}[l],W-40,M(28),INK,38); y+=200
    if not here: y=wrap(d,X,y,'No dock and no facility here.',W,M(30),MUT,40)
    if c<2: wrap(d,X,968,'Tuck this strip under the next card and the map joins up.',W,M(26),MUT,34)
    d.text((1760,1118),'HOMELANCER',font=B(38),fill=INK,anchor='rs'); d.text((1760,1156),'homelancergame.com',font=M(25),fill=CY,anchor='rs'); d.text((X,1156),'HL-NT-'+code,font=M(25),fill=MUT,anchor='ls'); return im
if __name__=='__main__':
    big=draw(4); C=[card(i,big) for i in range(9)]
    C[0].save(O+'/new-terra-map.pdf',save_all=True,append_images=C[1:],resolution=300,quality=92)
    for i,c in enumerate(C): c.resize((900,600),Image.LANCZOS).save(f"{O}/nt-{'ABC'[i//3]}{i%3+1}.webp",quality=86)
    Image.open(A+'/big.png').convert('RGB').resize((1810,1810),Image.LANCZOS).save(O+'/map.webp',quality=80)
    s=Image.new('RGB',(2720,1820),(20,22,28)); [s.paste(c.resize((890,593),Image.LANCZOS),(10+i%3*905,10+i//3*603)) for i,c in enumerate(C)]; s.save(O+'/sheet.jpg',quality=88); s.resize((600,401)).save(O+'/print.webp',quality=84)
    t=Image.new('RGB',(4200,3600)); [t.paste(C[r*3+c],(c*1200,r*1200)) for r in range(3) for c in range(3)]; t.resize((1400,1200),Image.LANCZOS).save(O+'/laid.jpg',quality=90)
