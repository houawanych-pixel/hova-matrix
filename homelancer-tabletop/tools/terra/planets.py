# Planet maps straight from Homelancer Digital: the real ground (height and color), water, cities with their streets and towers, facilities and sky docks, all where the game has them.
# First: dump_planets.gd, run in the game project, writes /tmp/terr_<id>.bin, /tmp/terr_<id>.json and /tmp/sites.json. Then: python3 planets.py <planet id> <short code> <out folder>
# The enemy's bases aren't drawn: they're hidden (owner, by voice, Dec 27, 2026).
# A large world is 3 x 3 cards, a medium one 2 x 2, a small one is one card (owner). Each card is a 4 x 4 inch map on quarter-inch squares and a 2 inch strip.
import sys,os,json,math,cv2,numpy as np
from PIL import Image,ImageDraw
from terra import B,M,INK,CY,MUT,SIDE,wrap
N=480; T=5000.; K=1200                                                                  # samples, meters and card pixels for each sector
BIO={'ocean':'Open Ocean','coast':'Coastal City','canyon':'Red Canyon','desert':'Desert','mountains':'Mountains','city':'City Land','forest':'Forest','ice':'Ice Sheet','industrial':'Industrial Zone','wasteland':'Wasteland','jungle':'Alien Jungle','volcanic':'Volcanic','barren':'Barren Ground','machine':'Machine World','crystal':'Crystal Fields','toxic':'Toxic Marsh'}
def ground(pid,g,water):
    W=N*g; a=np.fromfile(f'/tmp/terr_{pid}.bin',np.float32).reshape(W,W,4); P=16; S=(W+2*P)*K//N; a=np.pad(a,((P,P),(P,P),(0,0)),mode='wrap'); a=cv2.resize(a,(S,S),interpolation=cv2.INTER_CUBIC); h=a[...,0]; c=np.clip(a[...,1:],0,1); m=T/K
    gx=cv2.Sobel(h,cv2.CV_32F,1,0,ksize=3)/8/m; gy=cv2.Sobel(h,cv2.CV_32F,0,1,ksize=3)/8/m; k=1.15; n=1/np.sqrt((gx*k)**2+(gy*k)**2+1); L=np.array([-.52,-.58,.63]); sh=np.clip((-gx*k*L[0]-gy*k*L[1]+L[2])*n,0,1)/.63
    ao=np.clip((h-cv2.GaussianBlur(cv2.resize(h,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA),(0,0),9)[...,None].repeat(1,2)[...,0].repeat(4,0).repeat(4,1)[:S,:S])/260,-.5,.45) if S%4==0 else 0
    rng=np.random.default_rng(7); no=lambda s:cv2.resize(rng.random((S//s+2,S//s+2)).astype(np.float32),(S,S),interpolation=cv2.INTER_CUBIC)-.5; grain=no(2)*.5+no(5)*.35+no(23)*.45
    hue=c.max(2,keepdims=True); c=np.clip(hue-(hue-c)*1.35,0,1)*1.02                       # richer color, like his New Terra map
    slope=np.clip(np.hypot(gx,gy)*1.1-.35,0,.75)[...,None]; rock=np.array([.42,.39,.36])*.8+c*.25; ice=(c.min(2,keepdims=True)>.72); c=np.where(ice,c,c*(1-slope*.7)+rock*slope*.7)
    lum=(.46+.6*np.power(sh,1.15))[...,None]; tint=np.array([.86,.94,1.12])*(1-np.clip(sh,0,1))[...,None]+np.array([1.03,1.0,.95])*np.clip(sh,0,1)[...,None]; o=c*lum*tint*(1+np.asarray(ao)[...,None]*.42)*(1+grain[...,None]*.17)
    wet=np.zeros((S,S),bool)
    if water:
        s=cv2.GaussianBlur(h,(0,0),1.6); wet=s<0; dep=np.clip(-s/150,0,1)[...,None]; w=np.array([.10,.42,.62])*(1-dep)+np.array([.02,.13,.30])*dep; w=w*(1+(no(7)*.2+no(31)*.2)[...,None]); o=np.where(wet[...,None],w,o)
        d=cv2.distanceTransform((~wet).astype(np.uint8),cv2.DIST_L2,3)+cv2.distanceTransform(wet.astype(np.uint8),cv2.DIST_L2,3); f=np.clip(1-d/5.5,0,1)[...,None]; o=o*(1-f*.8)+np.array([.70,.94,1.0])*f*.8
    p=P*K//N; return Image.fromarray((np.clip(o[p:-p,p:-p],0,1)*255).astype(np.uint8))
def city(im,g,cs):                                                                       # every street block, building and tower of the game's city plan
    q=K/T; lay=Image.new('RGBA',im.size,(0,0,0,0)); d=ImageDraw.Draw(lay); shade=Image.new('L',im.size,0); e=ImageDraw.Draw(shade); tall=[]
    for c in cs:
        r,mn=c['region'],c['min']; X0,Y0=(c['tile']%g)*K,(c['tile']//g)*K; P=lambda x,z:(X0+(x+T/2)*q,Y0+(z+T/2)*q)
        for b in c['blocks']:
            ox,oz=-T/2+b['at'][0]*r,-T/2+b['at'][1]*r; d.rectangle([*P(ox,oz),*P(ox+r,oz+r)],fill=(58,64,74,255))
            for x,y,w,h in b['lots']: d.rectangle([*P(ox+x*mn,oz+y*mn),*P(ox+(x+w)*mn,oz+(y+h)*mn)],fill=(126,132,140,255) if (x+y+b['at'][0]*7+b['at'][1]*3)%4 or c['bio'] in('desert','ice','canyon','volcanic','barren','machine','wasteland') else (104,138,96,255))
            for x,y,f in b['cells']: v=min(1,f/14); s=5+f*1.1; e.rectangle([*P(ox+x*mn+s,oz+y*mn+s),*P(ox+(x+1)*mn+s,oz+(y+1)*mn+s)],fill=120)
            for x,y,f in b['cells']: v=int(150+70*min(1,f/14)); d.rectangle([*P(ox+x*mn,oz+y*mn),*P(ox+(x+1)*mn,oz+(y+1)*mn)],fill=(v-14,v-6,v+4,255))
            tall+=[(P(w[0],w[1]),*w[2:6]) for w in b['towers']]
    a=Image.composite(Image.new('RGBA',im.size,(8,12,24,150)),Image.new('RGBA',im.size,(0,0,0,0)),shade.point(lambda v:255 if v else 0)); im=im.convert('RGBA'); base=lay.copy(); im=Image.alpha_composite(im,base); im=Image.alpha_composite(im,Image.composite(a,Image.new('RGBA',im.size,(0,0,0,0)),lay.split()[3])); d=ImageDraw.Draw(im,'RGBA')
    for c in cs:                                                                         # buildings again on top of their shadows
        r,mn=c['region'],c['min']; X0,Y0=(c['tile']%g)*K,(c['tile']//g)*K
        for b in c['blocks']:
            ox,oz=-T/2+b['at'][0]*r,-T/2+b['at'][1]*r
            for x,y,f in b['cells']: v=int(140+75*min(1,f/14)); d.rectangle([X0+(ox+x*mn+T/2)*q,Y0+(oz+y*mn+T/2)*q,X0+(ox+(x+1)*mn+T/2)*q,Y0+(oz+(y+1)*mn+T/2)*q],fill=(v-14,v-6,v+4,255))
    pg=lambda x,y,r,n,t:[(x+r*math.cos(t+math.tau*i/n),y+r*math.sin(t+math.tau*i/n)) for i in range(n)]
    for (x,y),r,n,t,h in sorted(tall,key=lambda v:v[4]):
        r*=q; s=h*q*.42; n=int(n); [d.polygon(pg(x+s*i/6,y+s*i/6,r,n,t),fill=(6,10,22,34)) for i in range(1,7)]
        d.polygon(pg(x,y,r,n,t),fill=(92,104,122,255),outline=(38,46,60,255)); u=h*q*.09; d.polygon(pg(x-u,y-u,r*.82,n,t),fill=(150,164,182,255),outline=(70,82,100,255)); d.polygon(pg(x-u*1.7,y-u*1.7,r*.5,n,t),fill=(206,218,232,255),outline=(96,110,130,255)); d.ellipse([x-u*1.7-r*.14,y-u*1.7-r*.14,x-u*1.7+r*.14,y-u*1.7+r*.14],fill=(95,215,255,255))
    return im.convert('RGB')
def dock(d,x,y,s,c):
    h=lambda r:[(x+r*math.cos(math.pi/3*i),y+r*math.sin(math.pi/3*i)) for i in range(6)]; d.polygon(h(s*1.15),fill=c); d.polygon(h(s*.92),fill=(8,12,20)); d.polygon(h(s*.5),fill=c)
def bunker(d,x,y,s,c):                                                                    # a facility: a hangar door in a square
    d.rounded_rectangle([x-s,y-s,x+s,y+s],s*.18,fill=(8,12,20),outline=c,width=max(2,int(s*.16))); d.polygon([(x-s*.55,y+s*.5),(x-s*.55,y-s*.12),(x,y-s*.55),(x+s*.55,y-s*.12),(x+s*.55,y+s*.5)],fill=c); d.rectangle([x-s*.24,y,x+s*.24,y+s*.5],fill=(8,12,20))
def short(n,world): return n if not n.startswith(('Veranthos 2 ','Veranthos 3 ',world+' ')) else n[len(world)+1:] if n.startswith(world+' ') else n[12:]
def build(pid,code,O):
    o=json.load(open('/tmp/sites.json'))[pid]; info=json.load(open(f'/tmp/terr_{pid}.json')); g=o['grid']; [c.update(bio=o['tiles'][c['tile']]) for c in o['cities']]; os.makedirs(O,exist_ok=True); im=city(ground(pid,g,any(info['water'])),g,o['cities']); plain=im.copy(); C=[]; px=lambda t,x,z:((t%g)*K+(x+T/2)*K/T,(t//g)*K+(z+T/2)*K/T)
    things=[('city',c['name'],'Capital city' if c['cap'] else 'Town' if c['town'] else 'City',c['tile'],(c['rect'][0]+c['rect'][2]/2)*c['region']-T/2,(c['rect'][1]+c['rect'][3])*c['region']-T/2,(236,244,252)) for c in o['cities']]+[('fac',short(s['name'],o['name']),s['faction']+' facility',s['tile'],*s['spot'],SIDE.get(s['faction'],CY)) for s in o['sites'] if s['faction']=='Unity']+[('dock',n,s+' dock',t,x,z,SIDE.get(s,CY)) for n,t,x,z,s in o['docks']]
    d=ImageDraw.Draw(im); taken=[]
    for kind,n,sub,t,x,z,c in things: X,Y=px(t,x,z); taken.append((X-34,Y-34,X+34,Y+34)) if kind!='city' else None
    for kind,n,sub,t,x,z,c in things:
        X,Y=px(t,x,z); f1,f2=B(46 if kind=='city' else 38),B(26); w=max(d.textlength(n.upper(),font=f1),d.textlength(sub.upper(),font=f2))/2+8; x0,y0=(t%g)*K,(t//g)*K
        if kind=='fac': bunker(d,X,Y,30,c)
        if kind=='dock': dock(d,X,Y,32,c)
        best=None
        for dy in((14,-88) if kind=='city' else(40,-112)):
            for dx in(0,-90,90,-180,180):
                u=min(max(X+dx,x0+w+8),x0+K-w-8); v=min(max(Y+dy,y0+110 if u-w<x0+430 else y0+8),y0+K-84); bx=(u-w,v,u+w,v+76); hit=sum(max(0,min(bx[2],q[2])-max(bx[0],q[0]))*max(0,min(bx[3],q[3])-max(bx[1],q[1])) for q in taken)+abs(dx)*.5+(40 if dy<0 else 0)
                if best is None or hit<best[0]: best=(hit,u,v,bx)
        _,u,v,bx=best; taken.append(bx); d.text((u,v),n.upper(),font=f1,fill=INK,anchor='ma',stroke_width=6,stroke_fill=(4,8,16)); d.text((u,v+46),sub.upper(),font=f2,fill=c if kind!='city' else CY,anchor='ma',stroke_width=5,stroke_fill=(4,8,16))
    for t in range(g*g): x,y=(t%g)*K+32,(t//g)*K+26; name='ABC'[t//g]+str(t%g+1); d.text((x,y),name if g>1 else o['name'].upper(),font=B(74 if g>1 else 56),fill=INK,stroke_width=6,stroke_fill=(4,8,16)); d.text((x,y+82 if g>1 else y+66),BIO.get(o['tiles'][t],o['tiles'][t].title()).upper(),font=B(36),fill=CY,stroke_width=5,stroke_fill=(4,8,16))
    for t in range(g*g):
        c=Image.new('RGB',(1800,1200),(9,20,38)); a=im.crop(((t%g)*K,(t//g)*K,(t%g+1)*K,(t//g+1)*K)).convert('RGBA'); G=Image.new('RGBA',a.size,(0,0,0,0)); e=ImageDraw.Draw(G)
        for v in range(75,1200,75): e.line([v,0,v,1200],fill=(255,255,255,62 if v%300==0 else 34),width=3 if v%300==0 else 2); e.line([0,v,1200,v],fill=(255,255,255,62 if v%300==0 else 34),width=3 if v%300==0 else 2)
        c.paste(Image.alpha_composite(a,G).convert('RGB'),(0,0)); e=ImageDraw.Draw(c); e.rectangle([1200,0,1206,1200],fill=CY); X=1244; y=48; e.text((X,y),o['name'].upper(),font=B(38),fill=CY); name='ABC'[t//g]+str(t%g+1); y=112
        if g>1: e.text((X,y),name,font=B(140),fill=INK); y=274
        y=wrap(e,X,y,BIO.get(o['tiles'][t],o['tiles'][t].title()),520,B(54),INK,62)+26
        for kind,n,sub,q,x,z,col in [v for v in things if v[3]==t]:
            e.rounded_rectangle([1230,y,1760,y+122],12,fill=(18,36,64),outline=col,width=3); [dock,bunker][kind=='fac'](e,1286,y+60,28,col) if kind!='city' else [e.rectangle([1262+i*18,y+84-v,1274+i*18,y+84],fill=col) for i,v in enumerate((28,52,38))]; s=38
            while e.textlength(n,font=B(s))>420: s-=1
            e.text((1332,y+40),n,font=B(s),fill=INK,anchor='lm'); e.text((1332,y+84),sub,font=M(28),fill=col if kind!='city' else CY,anchor='lm'); y+=142
        if t%g<g-1: wrap(e,X,986,'Tuck this strip under the next card and the map joins up.',500,M(26),MUT,34)
        e.text((1760,1118),'HOMELANCER',font=B(38),fill=INK,anchor='rs'); e.text((1760,1156),'homelancergame.com',font=M(25),fill=CY,anchor='rs'); e.text((X,1156),f'HL-{code}'+('-'+name if g>1 else ''),font=M(25),fill=MUT,anchor='ls'); C.append(c)
    C[0].save(f'{O}/{code.lower()}-map.pdf',save_all=True,append_images=C[1:],resolution=300,quality=90); [c.resize((900,600),Image.LANCZOS).save(f'{O}/{code.lower()}-{i+1}.webp',quality=86) for i,c in enumerate(C)]; im.resize((min(1800,g*900),)*2,Image.LANCZOS).save(f'{O}/{code.lower()}-map.webp',quality=82); print(pid,g,[t[:4] for t in things]); return C,im
if __name__=='__main__': build(*sys.argv[1:4])
