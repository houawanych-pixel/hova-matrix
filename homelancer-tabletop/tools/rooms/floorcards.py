# The printed set maps: one 4 x 6 card for each floor (owner, Dec 27, 2026: "one card per floor"), so you only pull out the floor you are on.
# Same maps and names as mapcard.py. python3 floorcards.py <out folder> [only this place]     writes one PDF for each group, and a picture of each floor
import sys,os,json,subprocess,cv2,numpy as np
from PIL import Image,ImageDraw
from mapcard import MAPS,ALL,CARD,SITE,Z,ZN,B,M,IB,sign
KEYN=['green','yellow','orange','red','purple']; INK=(235,240,248); DIM=(170,184,206); BG=(6,11,22)
GROUP=[('imperium','Imperium ships',lambda n:n.split('/')[0]=='ship' and not n.endswith('/carrier')),('unity','Unity ships',lambda n:n.split('/')[0]=='unity' and not n.endswith('/carrier')),('orion','Orion ships',lambda n:n.split('/')[0]=='orion' and not n.endswith('/carrier')),('facilities','Facilities and Port Meridian',lambda n:n in('mine','shaft','cold','dome','shaft2','relay','city')),('carriers','Hidden carriers',lambda n:n.endswith('/carrier')),('stations','Stations',lambda n:n.endswith('station') or n in('liberty-hub','liberator-freeport','fleet-hq','liberator-relay'))]
fl=lambda x:round(x/1000)
SEAL=json.loads(subprocess.run(['node','-e',"global.window=global;const R=require(process.argv[1]+'/rooms/rules.js'),C=require(process.argv[1]+'/rooms/cards.js'),o={};for(const c of C)for(const s in c.doors)o[c.id+s]=R.seal(c,s);console.log(JSON.stringify(o))",os.path.abspath(SITE)],capture_output=True,text=True,check=True).stdout)
NAMED={}
def plain(c):                                                                           # the room's picture without its own small name, which would stand on its head on a turned card. The floor card writes the name itself
    if c['id'] in NAMED: return NAMED[c['id']]
    a=cv2.imread(f'{SITE}/rooms/{c["id"]}.webp')
    if not c.get('tile'):
        u=a.shape[1]//24; h,w=a.shape[:2]; g=np.array([[255 if v==' ' else 0 for v in r] for r in c['cells']],np.uint8); far=cv2.distanceTransform(cv2.resize(g,(w,h),interpolation=cv2.INTER_NEAREST),cv2.DIST_L2,5)/u; out=far>.54
        for s in c['doors']: x,y=dict(N=(12,0),S=(12,16),W=(0,8),E=(24,8))[s]; X,Y=(2.2,1.1) if s in 'NS' else(1.1,2.2); out[max(0,int((y-Y)*u)):int((y+Y)*u),max(0,int((x-X)*u)):int((x+X)*u)]=False
        b=((a.max(2)>78)&out).astype(np.uint8)*255; b=cv2.dilate(cv2.morphologyEx(b,cv2.MORPH_CLOSE,np.ones((7,15),np.uint8)),np.ones((13,13),np.uint8))&(out*255).astype(np.uint8); a=cv2.inpaint(a,b,5,cv2.INPAINT_TELEA)
    NAMED[c['id']]=Image.fromarray(a[...,::-1]); return NAMED[c['id']]
def art(c,shut):                                                                        # the room's picture with its closed doorways walled up, and its own small name taken off (the card writes it bigger, the right way up)
    a=plain(c); u=a.width//(8 if c.get('tile') else 24); o=a.copy()
    for s in shut:
        q=SEAL[c['id']+s]
        for x,y,X,Y,w,h in q['cut']: o.paste(a.crop([round(v*u) for v in(x,y,x+w,y+h)]),(round(X*u),round(Y*u)))
        for x,y,w,h,col in q['bars']: ImageDraw.Draw(o).rectangle([round(x*u),round(y*u),round((x+w)*u)-1,round((y+h)*u)-1],fill=col)
    return o
def wrapd(d,x,y,s,w,f,c,lh):
    line=''
    for q in s.split()+[None]:
        z=(line+' '+q).strip() if q else None
        if q is None or d.textlength(z,font=f)>w: d.text((x,y),line,font=f,fill=c); y+=lh; line=q or ''
        else: line=z
    return y
def floor(name,let,title,col,n,sub=''):
    P,ways=ALL[name]['p'],ALL[name]['l']; peace=let in 'TL'; C=lambda i:CARD[i if i[0].isalpha() else let+i[:2]]; N=max(fl(p[1]) for p in P)+1; m=[p for p in P if fl(p[1])==n]; size=lambda c:(8,8) if c.get('tile') else (24,16); dim=lambda c,r:size(c) if r%2==0 else size(c)[::-1]
    b=[(x,y,x+dim(C(i),r)[0],y+dim(C(i),r)[1]) for i,x,y,r,L in m]; x0,y0,x1,y1=min(a[0] for a in b),min(a[1] for a in b),max(a[2] for a in b),max(a[3] for a in b)
    best=max((min((W-90)/(x1-x0),(H-t-f)/(y1-y0)),W,H,t,f) for W,H,t,f in((1200,1800,215,230),(1800,1200,185,175))); k,W,H,top,foot=best; k=min(k,40); wide=W>H; c0=(110,200,255) if peace else Z[n]
    im=Image.new('RGB',(W,H),BG); d=ImageDraw.Draw(im); d.rounded_rectangle([45,42,135,132],14,fill=c0); d.text((90,87),str(n+1),font=IB(64),fill=(8,12,20),anchor='mm'); d.text((160,36),title,font=B(58),fill=(255,255,255)); d.text((160,106),f'Floor {n+1} of {N}'+('' if peace else ', '+KEYN[n])+('. '+sub if sub else ''),font=M(30),fill=col)
    way={tuple(e):(l[0]=='lift',[fl(o[0]) for o in l[1:] if o!=e]) for l in ways for e in l[1:]}; SH={}; shut=0
    def spots(i,x,y,r): c=C(i); s=size(c); return [(x+g[0],y+g[1],('NESW'.index(q)+r)%4,key,q) for q,key in c['doors'].items() for u,v in [dict(N=(s[0]/2,0),S=(s[0]/2,s[1]),W=(0,s[1]/2),E=(s[0],s[1]/2))[q]] for g in [[(u,v),(s[1]-v,u),(s[0]-u,s[1]-v),(v,s[0]-u)][r]]]
    alld=[e for i,x,y,r,L in m for e in spots(i,x,y,r)]
    for i,x,y,r,L in m:
        for e in spots(i,x,y,r):
            if e[3]!='start' and e[:2] not in way and sum(1 for o in alld if o[:2]==e[:2])<2: SH.setdefault((i,x,y),[]).append(e[4]); shut+=1
    ox=(W-(x1-x0)*k)/2-x0*k; oy=top+(H-top-foot-(y1-y0)*k)/2-y0*k; D=[]; labs=[]; S=[]
    for i,x,y,r,L in m:
        c=C(i); w,h=dim(c,r); s=size(c); a=art(c,SH.get((i,x,y),[])).resize((round(s[0]*k),round(s[1]*k)),Image.LANCZOS).rotate(-90*r,expand=True).point(lambda v:int(v*.86)); X,Y=ox+x*k,oy+y*k; im.paste(a.resize((round(w*k),round(h*k))),(round(X),round(Y)))
        if not c.get('tile'): labs.append((c,X+w*k/2,Y+h*k/2,w*k))
        for q,key in c['doors'].items(): u,v=dict(N=(s[0]/2,0),S=(s[0]/2,s[1]),W=(0,s[1]/2),E=(s[0],s[1]/2))[q]; g=[(u,v),(s[1]-v,u),(s[0]-u,s[1]-v),(v,s[0]-u)][r]; D.append((x+g[0],y+g[1],('NESW'.index(q)+r)%4,key))
    for i,x,y,r,L in m: pass
    for a,b_,s,key in D:                                                                # an open doorway is a gap in the wall; a doorway to nowhere is solid wall
        n2=sum(1 for e in D if e[:2]==(a,b_)); X,Y=ox+a*k,oy+b_*k
        if key=='start' or n2>1 or (a,b_) in way:
            if n2>1: t=k*.3; z=k*1.2; d.rectangle([X-(t if s%2 else z),Y-(z if s%2 else t),X+(t if s%2 else z),Y+(z if s%2 else t)],fill=tuple(int(v*.55+30) for v in c0))
            if (a,b_) in way: o=((0,-1),(1,0),(0,1),(-1,0))[s]; S.append((min(max(X,70),W-70),Y-o[1]*20,*way[(a,b_)]))
            continue
    if True: # the outside wall, in the floor's color
        cells=set(); [cells.add((p,q)) for x,y,X,Y in b for p in range(x,X) for q in range(y,Y)]
        for p,q in cells:
            for dx,dy,e in((0,-1,(0,0,1,0)),(0,1,(0,1,1,1)),(-1,0,(0,0,0,1)),(1,0,(1,0,1,1))):
                if (p+dx,q+dy) not in cells: d.line([ox+(p+e[0])*k,oy+(q+e[1])*k,ox+(p+e[2])*k,oy+(q+e[3])*k],fill=c0,width=6)
    for c,X,Y,w in labs:
        fs=30; t=c['name'].split(); ls=[c['name']] if d.textlength(c['name'],font=IB(fs))<w-20 or len(t)<2 else [t[0],' '.join(t[1:])]
        while max(d.textlength(s,font=IB(fs)) for s in ls)>w-16 and fs>20: fs-=1
        g='START' if c['kind']=='start' else 'BOSS' if c['kind']=='boss' else 'GUARD' if c.get('guard') and not peace else 'TARGET' if c['kind'] in('rescue','destroy','capture') else ''; y=Y-(len(ls)+(1 if g else 0)-1)*fs*.55
        for s in ls: d.text((X,y),s,font=IB(fs),fill=(255,255,255),anchor='mm',stroke_width=5,stroke_fill=BG); y+=fs*1.12
        if g: d.text((X,y),g,font=IB(23),fill={'START':(92,240,140),'TARGET':(255,212,64)}.get(g,(255,120,110)),anchor='mm',stroke_width=5,stroke_fill=BG)
    for s in S: big=Image.new('RGB',(1200,60)); sign(d,s[0],s[1],s[2],s[3],peace) if s[0]<1130 else sign_wide(im,s,peace)
    out=[]; 
    for l in ways:
        for e in l[1:]:
            if fl(e[0])==n: to=sorted(fl(o[0]) for o in l[1:] if o!=e); out.append((l[0],to))
    T=[]
    for kind,to in sorted(out,key=lambda q:(q[0]=='lift',q[1])):
        if kind=='stairs': T.append(f'Stairs to floor {to[0]+1}'+('' if peace or to[0]<n else f', with the {KEYN[to[0]]} key card'))
        else: T.append('Elevator to floor'+('s ' if len(to)>1 else ' ')+' and '.join(str(v+1) for v in to)+('' if peace else ', with that color’s key card'))
    y=H-foot+22; y=wrapd(d,45,y,'. '.join(T)+'.',W-90,M(28),INK,38); q=[sum(1 for p in m if C(p[0]).get('tile') and p[0][:2]==t) for t in('21','22','23','24')]; key=sum(1 for p in m if C(p[0])['kind']=='gate'); n_=len(m)-sum(q)-key; h=[f'{v} {w}' for v,w in((n_,'room'+('s' if n_>1 else '')),(key,'color door'),(q[0],'T hall'+('s' if q[0]>1 else '')),(q[1],'cross hall'+('s' if q[1]>1 else '')),(q[2],'straight hall'+('s' if q[2]>1 else '')),(q[3],'corner hall'+('s' if q[3]>1 else ''))) if v]; wrapd(d,45,y+4,'Cards: '+', '.join(h)+'.'+(' Nobody fights here.' if peace else ''),W-90,M(28),DIM,38)
    d.text((45,H-40),'HL-MAP-'+name.upper().replace('/','-')+f'-{n+1}',font=M(26),fill=DIM,anchor='ls'); d.text((W-45,H-40),'HOMELANCER',font=B(38),fill=(255,255,255),anchor='rs'); return im,shut
def sign_wide(im,s,peace):                                                              # mapcard's sign stays inside 1,200 pixels; on a landscape card draw it on a patch
    x=int(s[0])-600; p=im.crop((x,0,x+1200,im.height)); sign(ImageDraw.Draw(p),600,s[1],s[2],s[3],peace); im.paste(p,(x,0))
if __name__=='__main__':
    O=sys.argv[1]; only=sys.argv[2] if len(sys.argv)>2 else ''; os.makedirs(O,exist_ok=True); tot=0
    for g,label,ok in GROUP:
        L=[]
        for q in MAPS:
            name,let,title,col,*sub=q
            if not ok(name) or (only and name!=only): continue
            for n in range(max(fl(p[1]) for p in ALL[name]['p'])+1): im,shut=floor(name,let,title,col,n); L.append(im); im.save(f'{O}/{name.replace("/","-")}-{n+1}.jpg',quality=88)
        if not L or only: continue
        L[0].save(f'{O}/maps-{g}.pdf',save_all=True,append_images=L[1:],resolution=300,quality=88); t=Image.new('RGB',(600,400),BG); a=[c for c in L if c.height>c.width][:3] or L[:3]
        for i,c in enumerate(a[:3]): c=c.copy(); c.thumbnail((190,285),Image.LANCZOS); t.paste(c,(7+i*198+(190-c.width)//2,58+(285-c.height)//2))
        t.save(f'{O}/maps-{g}.webp',quality=86); tot+=len(L); print(g,len(L),flush=True)
    print('cards',tot)
