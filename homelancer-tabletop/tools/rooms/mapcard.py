# The set map cards, 4 x 6 portrait: every floor of a place on one card, with where every hall and room goes. python3 mapcard.py <out folder>
import sys,json,os,re
from PIL import Image, ImageDraw, ImageFont
F='/usr/share/fonts/opentype/inter/'; Z=[(79,224,138),(255,212,0),(255,122,0),(255,44,44),(170,84,255)]; ZN=['Green','Yellow','Orange','Red','Purple']; SITE=os.environ.get('HL_SITE',os.path.dirname(os.path.abspath(__file__))+'/../..')
I,U,O,E=(255,96,88),(96,190,255),(92,230,140),(255,166,60)
MAPS=[(d if k=='Capital Ship' else d+'/'+k.lower(),l,n+' '+k,c) for d,l,n,c in(('ship','S','Imperium',I),('unity','U','Unity',U),('orion','O','Orion',O)) for k in('Frigate','Destroyer','Cruiser','Capital Ship')]+[('mine','F','Old Mine',E,'Elyza, level 1. New Terra A1'),('shaft','F','Foundry Shaft',E,'Elyza, level 2. New Terra A2'),('cold','F','Cold Store',E,'Elyza, level 3. New Terra A3'),('dome','F','Research Dome',U,'Unity, level 1. New Terra B2'),('shaft2','F','Foundry Shaft',U,'Unity, level 2. New Terra B3'),('relay','F','Relay Bunker',U,'Unity, level 3. New Terra C1'),('city','F','Port Meridian',U,'Unity’s capital city. New Terra B2'),('watch','F','Imperium Watch Post',I,'Secret base in the Violet Reach nebula'),('veil','F','Frost Veil Base',O,'Orion secret base in the Frost Veil nebula'),('lantern','F','Lantern Cloud Base',U,'Unity secret base in the Lantern Cloud nebula'),('liberty-hub','T','Liberty Hub',U,'Unity station, Solara'),('haven-station','T','Haven Station',U,'Unity station, by the moon Haven'),('liberator-freeport','L','Liberator Freeport',(255,140,50),'Liberator station, Solara'),('senate-station','T','Senate Station',U,'Unity’s capital station, Veranthos'),('fleet-hq','T','Fleet Headquarters',U,'Unity station, Veranthos'),('customs-station','T','Customs Station',U,'Unity station, Veranthos'),('liberator-relay','L','Liberator Relay',(255,140,50),'Liberator station, Veranthos')]
f=lambda n,s: ImageFont.truetype(F+n+'.otf',s); B=lambda s:f('InterDisplay-Bold',s); M=lambda s:f('Inter-SemiBold',s); IB=lambda s:f('Inter-Bold',s)
ALL=json.loads(re.search(r'ROOM_MAPS = (.*?);\n',open(SITE+'/rooms/maps.js').read(),re.S).group(1)); CARD={c['id']:c for c in json.loads(re.search(r'ROOM_CARDS = (\[.*?\]);\n',open(SITE+'/rooms/cards.js').read(),re.S).group(1))}
def sign(d,x,y,lift,nums,peace):                                                # stairs or an elevator, and the floors it goes to
    w=44+20*len(nums); x=min(max(x,w/2+6),1194-w/2); d.rounded_rectangle([x-w/2,y-17,x+w/2,y+17],7,fill=(13,43,69) if lift else (22,32,46),outline=(234,244,255),width=3); a=x-w/2+20; c=(234,244,255)
    if lift: d.polygon([(a-8,y-3),(a,y-12),(a+8,y-3)],fill=c); d.polygon([(a-8,y+3),(a,y+12),(a+8,y+3)],fill=c)
    else: d.line([(a-10,y+9),(a-10,y+3),(a-3,y+3),(a-3,y-3),(a+4,y-3),(a+4,y-9),(a+11,y-9)],fill=c,width=3)
    for i,n in enumerate(nums): d.text((a+22+i*20,y),str(n+1),font=IB(25),fill=(255,255,255) if peace else Z[n],anchor='mm')
def make(name,let,title,col,sub='Set map: every floor, hall and room in its place'):
    P,ways=ALL[name]['p'],ALL[name]['l']; peace=let in 'TL'; C=lambda i: CARD[i if i[0].isalpha() else let+i[:2]]; fl=lambda x: round(x/1000); N=max(fl(p[1]) for p in P)+1; W,H=1200,1800; im=Image.new('RGB',(W,H),(6,11,22)); d=ImageDraw.Draw(im); d.text((45,40),title,font=B(66),fill=(255,255,255)); d.text((45,122),sub,font=M(32),fill=col)
    dim=lambda c,r:(8,8) if c.get('tile') else (16,24) if r%2 else (24,16); top,bot=185,1530; cols=1 if N<4 else 2; rows=N if N<4 else (N+1)//2; cw,ch=(W-50)/cols,(bot-top)/rows; labs=[]; S=[]
    for n in range(N):
        m=[p for p in P if fl(p[1])==n]; b=[(x,y,x+dim(C(i),r)[0],y+dim(C(i),r)[1]) for i,x,y,r,L in m]; x0,y0,x1,y1=min(a[0] for a in b),min(a[1] for a in b),max(a[2] for a in b),max(a[3] for a in b); cx,cy=25+cw*(n%cols if n<N-1 or N%2==0 or cols==1 else .5),top+ch*(n//cols); k=min((cw-44)/(x1-x0),(ch-70)/(y1-y0),17); ox=cx+(cw-(x1-x0)*k)/2-x0*k; oy=cy+46+(ch-66-(y1-y0)*k)/2-y0*k
        c0=(110,200,255) if peace else Z[n]; d.rounded_rectangle([cx+12,cy+4,cx+44,cy+36],6,fill=c0); d.text((cx+28,cy+20),str(n+1),font=IB(24),fill=(8,12,20),anchor='mm'); d.text((cx+56,cy+20),f'Floor {n+1}',font=M(27),fill=(235,240,248),anchor='lm'); D=[]
        for i,x,y,r,L in m:
            c=C(i); w,h=dim(c,r); s=(8,8) if c.get('tile') else (24,16); a=Image.open(f'{SITE}/rooms/{c["id"]}.webp').convert('RGB').resize((round(s[0]*k),round(s[1]*k)),Image.LANCZOS).rotate(-90*r,expand=True).point(lambda v:int(v*.8)); X,Y=ox+x*k,oy+y*k; im.paste(a.resize((round(w*k),round(h*k))),(round(X),round(Y))); d.rectangle([X+1,Y+1,X+w*k-2,Y+h*k-2],outline=c0,width=4)
            if not c.get('tile'): labs.append((c,X+w*k/2,Y+h*k/2,w*k))
            for q,key in c['doors'].items(): u,v=dict(N=(s[0]/2,0),S=(s[0]/2,s[1]),W=(0,s[1]/2),E=(s[0],s[1]/2))[q]; g=[(u,v),(s[1]-v,u),(s[0]-u,s[1]-v),(v,s[0]-u)][r]; D.append((x+g[0],y+g[1],('NESW'.index(q)+r)%4,key))
        way={tuple(e):(l[0]=='lift',[fl(o[0]) for o in l[1:] if o!=e]) for l in ways for e in l[1:]}
        for a,b_,s,key in D:
            if key=='start' or sum(1 for e in D if e[:2]==(a,b_))>1: continue
            if (a,b_) in way: o=((0,-1),(1,0),(0,1),(-1,0))[s]; S.append((ox+a*k-o[0]*24,oy+b_*k-o[1]*12,*way[(a,b_)])); continue
            w,h=((2.6,.9),(.9,2.6))[s%2]; X=ox+(a-(w if s==1 else 0 if s==3 else w/2))*k; Y=oy+(b_-(h if s==2 else 0 if s==0 else h/2))*k; d.rectangle([X,Y,X+w*k,Y+h*k],fill=(62,72,86),outline=(10,14,21),width=2)
    for c,X,Y,w in labs:
        t=c['name'].split(); fs=22; ls=[c['name']] if d.textlength(c['name'],font=IB(fs))<w-10 or len(t)<2 else [t[0],' '.join(t[1:])]
        while max(d.textlength(s,font=IB(fs)) for s in ls)>w-6 and fs>17: fs-=1
        g='START' if c['kind']=='start' else 'BOSS' if c['kind']=='boss' else 'GUARD' if c.get('guard') else 'TARGET' if c['kind'] in('rescue','destroy','capture') else ''; y=Y-(len(ls)+(1 if g else 0)-1)*12
        for s in ls: d.text((X,y),s,font=IB(fs),fill=(255,255,255),anchor='mm',stroke_width=4,stroke_fill=(6,11,22)); y+=24
        if g: d.text((X,y),g,font=IB(17),fill={'START':(92,240,140),'TARGET':(255,212,64)}.get(g,(255,120,110)),anchor='mm',stroke_width=4,stroke_fill=(6,11,22))
    for s in S: sign(d,*s,peace)
    q=lambda i,w: f'{n[i]} {w}'+('' if n[i]==1 else 's'); n=[sum(1 for p in P if p[0][:2]==t) for t in('21','22','23')]
    for j,s in enumerate((f'You need {len(P)-sum(n)} room cards, {q(0,"T hall")}, {q(1,"cross hall")} and {q(2,"straight hall")}.',)+(('Nobody fights here, and walking around is free.','Stairs go one floor. An elevator goes to the floors on its sign.') if peace else ('Each floor’s guard has the key card for the next color door: the stairs up.' if let!='F' or name=='city' else 'Each floor’s guard has the key card for the next color door: the stairs down.','An elevator goes to the floors on its sign, if you have that color’s key card.'))): d.text((45,1568+j*42),s,font=M(28),fill=(235,240,248))
    d.text((45,1755),'HL-MAP-'+name.upper().replace('/','-'),font=M(26),fill=(170,184,206),anchor='ls'); d.text((W-45,1755),'HOMELANCER',font=B(40),fill=(255,255,255),anchor='rs'); return im
if __name__=='__main__':
    O=sys.argv[1]; os.makedirs(O,exist_ok=True); L=[make(*m) for m in MAPS]; L[0].save(O+'/fixed-maps.pdf',save_all=True,append_images=L[1:],resolution=300,quality=92)
    R=(len(L)+5)//6; s=Image.new('RGB',(6*410+10,R*610+10),(20,22,28)); [s.paste(c.resize((400,600),Image.LANCZOS),(10+i%6*410,10+i//6*610)) for i,c in enumerate(L)]; s.save(O+'/maps.jpg',quality=88); L[3].save(O+'/ship.png'); L[18].save(O+'/city.png')
    t=Image.new('RGB',(600,400),(6,11,22)); [t.paste(c.resize((190,285),Image.LANCZOS),(7+i*198,58)) for i,c in enumerate((L[3],L[0],L[18]))]; t.save(O+'/fixed-maps.webp',quality=86)
