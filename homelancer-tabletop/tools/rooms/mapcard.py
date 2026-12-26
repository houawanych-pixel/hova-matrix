# The set map cards, 4 x 6 portrait: where every hall and room goes. python3 mapcard.py <out folder>
import sys,json,os,re
from PIL import Image, ImageDraw, ImageFont
F='/usr/share/fonts/opentype/inter/'; Z=[None,(255,212,0),(255,122,0),(255,44,44),(170,84,255)]; ZN=['','Yellow','Orange','Red','Purple']; SITE=os.environ.get('HL_SITE',os.path.dirname(os.path.abspath(__file__))+'/../..')
MAPS=[('ship','S','Imperium Capital Ship',(255,96,88)),('unity','U','Unity Capital Ship',(96,190,255)),('orion','O','Orion Capital Ship',(92,230,140)),('mine','F','Old Mine',(255,166,60),'Elyza, level 1. New Terra A1'),('shaft','F','Foundry Shaft',(255,166,60),'Elyza, level 2. New Terra A2'),('cold','F','Cold Store',(255,166,60),'Elyza, level 3. New Terra A3'),('dome','F','Research Dome',(96,190,255),'Unity, level 1. New Terra B2'),('shaft2','F','Foundry Shaft',(96,190,255),'Unity, level 2. New Terra B3'),('relay','F','Relay Bunker',(96,190,255),'Unity, level 3. New Terra C1'),('liberty-hub','T','Liberty Hub',(96,190,255),'Unity station, Solara'),('haven-station','T','Haven Station',(96,190,255),'Unity station, by the moon Haven'),('liberator-freeport','L','Liberator Freeport',(255,140,50),'Liberator station, Solara')]
js=lambda p,n: json.loads(re.search(n+r' = (.*?);\n',open(SITE+p).read(),re.S).group(1)); f=lambda n,s: ImageFont.truetype(F+n+'.otf',s); B=lambda s:f('InterDisplay-Bold',s); M=lambda s:f('Inter-SemiBold',s)
def make(name,let,title,col,sub='Set map: every hall and room in its place'):
    m=js('/rooms/maps.js','ROOM_MAPS')[name]; C={c['id']:c for c in json.loads(re.search(r'ROOM_CARDS = (\[.*?\]);\n',open(SITE+'/rooms/cards.js').read(),re.S).group(1))}; W,H=1200,1800; im=Image.new('RGB',(W,H),(6,11,22)); d=ImageDraw.Draw(im)
    dim=lambda i,r:(8,8) if C[let+i[:2]].get('tile') else (16,24) if r%2 else (24,16); xs=[(x,y,x+dim(i,r)[0],y+dim(i,r)[1]) for i,x,y,r,L in m]; x0,y0,x1,y1=min(a[0] for a in xs),min(a[1] for a in xs),max(a[2] for a in xs),max(a[3] for a in xs); k=min((W-70)/(x1-x0),1230/(y1-y0)); ox=(W-(x1-x0)*k)/2; oy=205+(1230-(y1-y0)*k)/2; lab=[]
    d.text((45,48),title,font=B(70),fill=(255,255,255)); d.text((45,136),sub,font=M(34),fill=col)
    for i,x,y,r,L in m:
        c=C[let+i[:2]]; w,h=dim(i,r); a=Image.open(f'{SITE}/rooms/{c["id"]}.webp').convert('RGB'); s=(8,8) if c.get('tile') else (24,16); a=a.resize((round(s[0]*k),round(s[1]*k)),Image.LANCZOS).rotate(-90*r,expand=True).point(lambda v:int(v*.8)); X,Y=ox+(x-x0)*k,oy+(y-y0)*k; im.paste(a.resize((round(w*k),round(h*k))),(round(X),round(Y))); d.rectangle([X+1,Y+1,X+w*k-2,Y+h*k-2],outline=(110,200,255) if let in 'TL' else Z[L],width=4)
        if not c.get('tile'): lab.append((c,X+w*k/2,Y+h*k/2,w*k))
    ds=[]
    for i,x,y,r,L in m:                                                        # a doorway to nowhere is a wall
        c=C[let+i[:2]]; w0,h0=(8,8) if c.get('tile') else (24,16)
        for k2,key in c['doors'].items():
            a,b=dict(N=(w0/2,0),S=(w0/2,h0),W=(0,h0/2),E=(w0,h0/2))[k2]; q=[(a,b),(h0-b,a),(w0-a,h0-b),(b,w0-a)][r]; ds.append((x+q[0],y+q[1],('NESW'.index(k2)+r)%4,key))
    for a,b,s,key in ds:
        if key!='start' and sum(1 for e in ds if e[:2]==(a,b))==1:
            w,h=((2.6,.9),(.9,2.6))[s%2]; X=ox+(a-(w if s==1 else 0 if s==3 else w/2)-x0)*k; Y=oy+(b-(h if s==2 else 0 if s==0 else h/2)-y0)*k; d.rectangle([X,Y,X+w*k,Y+h*k],fill=(62,72,86),outline=(10,14,21),width=2)
    for c,X,Y,w in lab:
        t=c['name'].split(); ls=[c['name']] if d.textlength(c['name'],font=f('Inter-Bold',23))<w-10 or len(t)<2 else [t[0],' '.join(t[1:])]; g='START' if c['kind']=='start' else 'BOSS' if c['kind']=='boss' else 'GUARD' if c.get('guard') else 'TARGET' if c['kind'] in('rescue','destroy','capture') else ''
        n=len(ls)+(1 if g else 0); y=Y-(n-1)*13
        for s in ls: d.text((X,y),s,font=f('Inter-Bold',23),fill=(255,255,255),anchor='mm',stroke_width=4,stroke_fill=(6,11,22)); y+=26
        if g: d.text((X,y),g,font=f('Inter-Bold',18),fill={'START':(92,240,140),'TARGET':(255,212,64)}.get(g,(255,120,110)),anchor='mm',stroke_width=4,stroke_fill=(6,11,22))
    top=max(p[4] for p in m); x=45; y=1478
    st=let in 'TL'
    for L in range(1,0 if st else top+1): d.rounded_rectangle([x,y-16,x+32,y+16],5,fill=Z[L]); d.text((x+44,y),ZN[L],font=M(29),fill=(235,240,248),anchor='lm'); x+=44+d.textlength(ZN[L],font=M(29))+34
    q=lambda i,w: f'{n[i]} {w}'+('' if n[i]==1 else 's')
    n=[sum(1 for p in m if p[0][:2]==t) for t in('21','22','23')]
    for j,s in enumerate((f'You need {len(m)-sum(n)} room cards, {q(0,"T hall")}, {q(1,"cross hall")} and {q(2,"straight hall")}.','Nobody fights here, and walking around is free.','Supplies, Weapons and Shipyard are where you do business.' if let=='L' else 'Do business in the Mission Center, Supplies, Weapons or Shipyard.') if st else (f'You need {len(m)-sum(n)} cards and doors, {q(0,"T hall")}, {q(1,"cross hall")} and {q(2,"straight hall")}.','You start in yellow. Each color’s guard has the card for the next door.','Roll for hall guards when you walk in. A new room is your action.')): d.text((45,1540+j*46),s,font=M(31),fill=(235,240,248))
    d.text((45,1752),'HL-MAP-'+name.upper(),font=M(26),fill=(170,184,206),anchor='ls'); d.text((W-45,1752),'HOMELANCER',font=B(40),fill=(255,255,255),anchor='rs'); return im
if __name__=='__main__':
    O=sys.argv[1]; os.makedirs(O,exist_ok=True); L=[make(*m) for m in MAPS]; L[0].save(O+'/fixed-maps.pdf',save_all=True,append_images=L[1:],resolution=300,quality=92)
    R=(len(L)+2)//3; s=Image.new('RGB',(3*600+40,R*910+20),(20,22,28)); [s.paste(c.resize((600,900),Image.LANCZOS),(10+i%3*610,10+i//3*910)) for i,c in enumerate(L)]; s.save(O+'/maps.jpg',quality=88)
    t=Image.new('RGB',(600,400),(6,11,22)); [t.paste(c.resize((190,285),Image.LANCZOS),(7+i*198,58)) for i,c in enumerate(L[:3])]; t.save(O+'/fixed-maps.webp',quality=86)
