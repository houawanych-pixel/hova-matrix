# Whisperwood quarter stages: clean top-down 2D render (Evertrail-style), props from a sprite atlas.
import json, math, random, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import layout as L
N=24; G=L.grid; T=96; LV=0.4
ML,MR,MT,MB=1.5,1.5,2.0,1.5
ATLAS=sys.argv[1] if len(sys.argv)>1 else 'atlas_cells'
def kind(x,y): return G[y][x][1] if 0<=x<N and 0<=y<N else 'out'
def lev(x,y): return G[y][x][0] if 0<=x<N and 0<=y<N else 1
def living(x,y): return y>x
cells={}
def load_cells():
    import os
    for n in ['oak','bush','boulder','reeds','deadtree','bramble','deadrock','stone']:
        p=f'{ATLAS}/{n}.png'
        if os.path.exists(p): cells[n]=Image.open(p).convert('RGBA')
rng=np.random.default_rng(3)
def noise(w,h,scale,seed):
    r=np.random.default_rng(seed); small=r.random((max(2,h//scale)+2,max(2,w//scale)+2)).astype(np.float32)
    return np.array(Image.fromarray((small*255).astype(np.uint8)).resize((w,h),Image.BICUBIC)).astype(np.float32)/255
def render(q):
    ox,oy=q['ox'],q['oy']
    W=int((12+ML+MR)*T); H=int((12+MT+MB)*T)
    def X(x): return int((ML+x-ox)*T)
    def Y(y,h): return int((MT+y-oy-LV*h)*T)
    img=np.zeros((H,W,3),np.float32)
    n1=noise(W,H,40,1); n2=noise(W,H,9,2); n3=noise(W,H,3,4)
    # ground colours
    live=np.array([0.27,0.50,0.20]); dead=np.array([0.47,0.40,0.29])
    top=Image.new('RGBA',(W,H),(0,0,0,0)); dt=ImageDraw.Draw(top)
    water_mask=Image.new('L',(W,H),0); dw=ImageDraw.Draw(water_mask)
    face=Image.new('RGBA',(W,H),(0,0,0,0)); df=ImageDraw.Draw(face)
    xs=range(ox-3,ox+15); ys=range(oy-4,oy+15)
    halfmask=Image.new('L',(W,H),0); dh=ImageDraw.Draw(halfmask)
    tiles=[]
    for y in ys:
        for x in xs:
            h=lev(x,y); k=kind(x,y); x0,y0=X(x),Y(y,h)
            tiles.append((y,x,h,k,x0,y0))
    tiles.sort()
    base=Image.new('RGB',(W,H)); 
    # per-pixel living/dead blend from diagonal distance
    yy,xx=np.mgrid[0:H,0:W]
    gx=xx/T-ML+ox; gy=yy/T-MT+oy
    t=np.clip(((gy-gx)/2.2+1)/2,0,1)[...,None]
    grass=dead*(1-t)+live*t
    grass=grass*(0.82+0.3*n1[...,None])*(0.9+0.15*n2[...,None])
    ground=Image.fromarray((np.clip(grass,0,1)*255).astype(np.uint8))
    out=Image.new('RGB',(W,H),(30,40,30))
    drawn=Image.new('RGBA',(W,H),(0,0,0,0))
    # paint row by row, back to front, so cliff faces of nearer rows cover farther tops
    canvas=Image.new('RGBA',(W,H),(0,0,0,255))
    rock=np.clip(np.array([0.42,0.38,0.34])*(0.7+0.5*n2[...,None])*(0.85+0.3*n3[...,None]),0,1)
    rockimg=Image.fromarray((rock*255).astype(np.uint8))
    slope=np.clip(grass*0.78,0,1); slopeimg=Image.fromarray((slope*255).astype(np.uint8))
    LIFT={2:Image.fromarray((np.clip(grass*1.10+0.02,0,1)*255).astype(np.uint8)),3:Image.fromarray((np.clip(grass*1.20+0.04,0,1)*255).astype(np.uint8))}
    for y in ys:
        row=[t_ for t_ in tiles if t_[0]==y]
        for (_,x,h,k,x0,y0) in row:
            m=Image.new('L',(W,H),0); ImageDraw.Draw(m).rectangle([x0,y0,x0+T-1,y0+T-1],fill=255)
            src=ground if h<=1 else LIFT[min(h,3)]
            canvas.paste(src,(0,0),m)
            if k=='o':  # clearing: worn mossy flagstones
                d=ImageDraw.Draw(canvas)
                for i in range(6):
                    sx=x0+(i%3)*T//3+4; sy=y0+(i//3)*T//2+4
                    d.rounded_rectangle([sx,sy,sx+T//3-8,sy+T//2-8],radius=8,fill=(118,116,104,140))
        # faces under this row (drop to the row below)
        for (_,x,h,k,x0,y0) in row:
            hb=lev(x,y+1)
            if hb<h:
                fh=int((h-hb)*LV*T); m=Image.new('L',(W,H),0)
                ImageDraw.Draw(m).rectangle([x0,y0+T,x0+T-1,y0+T+fh-1],fill=255)
                canvas.paste(rockimg if h-hb>=2 else slopeimg,(0,0),m)
                d=ImageDraw.Draw(canvas)
                if h-hb>=2:
                    for s in range(1,int(fh/14)+1): d.line([x0,y0+T+s*14,x0+T,y0+T+s*14+3],fill=(70,62,55,255),width=2)
                d.line([x0,y0+T,x0+T,y0+T],fill=(220,220,190,255) if h-hb>=2 else (150,170,110,255),width=3)
                sh=Image.new('RGBA',(T,18),(0,0,0,0)); ImageDraw.Draw(sh).rectangle([0,0,T,18],fill=(0,0,0,70))
                canvas.alpha_composite(sh.filter(ImageFilter.GaussianBlur(4)),(x0,y0+T+fh))
            # side edges where the neighbour is lower
            for dx in (-1,1):
                hs=lev(x+dx,y)
                if hs<h:
                    ex=x0 if dx<0 else x0+T-2
                    ImageDraw.Draw(canvas).line([ex,y0,ex,y0+T],fill=(40,36,30,255) if h-hs>=2 else (60,90,50,255),width=3)
    # water: rounded river surface over river/ford tiles
    for (y,x,h,k,x0,y0) in tiles:
        if k in ('river','ford'): dw.rectangle([x0-6,y0-6,x0+T+6,y0+T+6],fill=255)
    wm=water_mask.filter(ImageFilter.GaussianBlur(18)).point(lambda v:255 if v>128 else int(v*1.6) if v>80 else 0)
    wn=noise(W,H,30,9)
    wc=np.stack([0.16+0.08*wn,0.42+0.10*wn,0.52+0.08*wn],-1)
    water=Image.fromarray((np.clip(wc,0,1)*255).astype(np.uint8))
    canvas.paste(water,(0,0),wm)
    edge=wm.filter(ImageFilter.FIND_EDGES).filter(ImageFilter.GaussianBlur(2))
    canvas.paste((210,230,230),(0,0),edge.point(lambda v:min(255,v*3)))
    dc=ImageDraw.Draw(canvas)
    # ford stepping stones
    R=random.Random(5)
    for (y,x,h,k,x0,y0) in tiles:
        if k=='ford':
            for i in range(4):
                cx,cy=x0+R.randint(15,T-15),y0+R.randint(15,T-15); r=R.randint(9,14)
                dc.ellipse([cx-r,cy-r*0.7,cx+r,cy+r*0.7],fill=(150,146,136),outline=(90,86,80),width=2)
    # grass blades / flowers
    for (y,x,h,k,x0,y0) in tiles:
        if k in ('floor','slow','clearing','out','block'):
            lv=living(x,y)
            for i in range(9):
                bx,by=x0+R.randint(4,T-6),y0+R.randint(4,T-6)
                col=(90,150,70) if lv else (150,128,90)
                dc.line([bx,by,bx+R.choice([-2,2]),by-7],fill=col,width=2)
            if lv and R.random()<.5:
                bx,by=x0+R.randint(8,T-8),y0+R.randint(8,T-8); dc.ellipse([bx-3,by-3,bx+3,by+3],fill=R.choice([(240,220,90),(240,160,200),(190,200,255)]))
            if (not lv) and R.random()<.4:
                bx,by=x0+R.randint(8,T-8),y0+R.randint(8,T-8); dc.ellipse([bx-4,by-2,bx+4,by+2],fill=(170,95,45))
    # soft shadow of everything above: darken low tiles next to higher ones (ambient occlusion)
    canvas=canvas.convert('RGB')
    # props, back to front
    props=[]
    for (y,x,h,k,x0,y0) in tiles:
        lv=living(x,y); cx=x0+T//2; base=y0+int(T*0.78)
        canon=None
        inq = ox<=x<ox+12 and oy<=y<oy+12
        if k=='out' or (k=='block' and (x in (0,N-1) or y in (0,N-1))) or not inq:
            ring = (not inq) and max(ox-x, x-(ox+11), oy-y, y-(oy+11)) == 1
            if (not inq) and y == oy+12:          # just below the stage: keep it low so the last row stays visible
                props.append((base,('bush' if lv else 'bramble'),cx+R.randint(-15,15),1.05))
            elif ring:                             # first ring beside the stage: one tree pushed outward
                push = (30 if x > ox+11 else -30 if x < ox else 0)
                props.append((base-(25 if y < oy else 0),('oak' if lv else 'deadtree'),cx+push,1.15))
            else:
                for i in range(1 if (k=='block' and inq) else 2):
                    props.append((base+R.randint(-20,20),('oak' if lv else 'deadtree'),cx+R.randint(-28,28),R.uniform(1.25,1.55)))
        elif k=='block':
            c=None
            for a,b in ((x,y),(23-x,23-y),(y,x),(23-y,23-x)):
                if a<=b and a+b<=23: c=(a,b);break
            if c in {(1,1),(1,2),(2,2),(1,3),(1,7),(1,8)}: props.append((base,('boulder' if lv else 'deadrock'),cx,1.0))
            else: props.append((base,('oak' if lv else 'deadtree'),cx,1.2))
        elif k=='slow':
            props.append((base,('bush' if lv else 'bramble'),cx,0.95))
        elif k=='river' and R.random()<.18:
            props.append((base,'reeds',cx+R.randint(-25,25),0.6))
    # standing stones round the centre clearing (full-map centre 12,12)
    for i in range(10):
        a=6.283*i/10+.3; gx_,gy_=12+math.cos(a)*3.6,12+math.sin(a)*3.6
        tx,ty=int(gx_),int(gy_)
        if not (ox<=tx<ox+12 and oy<=ty<oy+12): continue
        px=int((ML+gx_-ox)*T); py=int((MT+gy_-oy-LV*lev(tx,ty))*T)
        props.append((py,'stone',px,0.55))
    props.sort()
    for (by,name,cx,s) in props:
        im=cells.get(name)
        if im is None: continue
        w=int(T*1.3*s); hh=int(w*im.height/im.width); im2=im.resize((w,hh),Image.LANCZOS)
        # cast a soft shadow first
        sh=Image.new('RGBA',(w,hh//3),(0,0,0,0)); ImageDraw.Draw(sh).ellipse([w*0.15,0,w*0.85,hh//3-1],fill=(0,0,0,90))
        canvas.paste(sh,(cx-w//2+8,by-hh//6),sh)
        canvas.paste(im2,(cx-w//2,by-int(hh*0.85)),im2)
    rect=[round(ML/(12+ML+MR)*100,3),round(MT/(12+MT+MB)*100,3),round(12/(12+ML+MR)*100,3),round(12/(12+MT+MB)*100,3)]
    return canvas,rect
if __name__=='__main__':
    load_cells()
    Q=json.load(open('quarters.json'))
    for name in (sys.argv[2:] or Q):
        im,rect=render(Q[name]); im.save(f'whisperwood-{name}.jpg',quality=88); print(name,im.size,rect)
