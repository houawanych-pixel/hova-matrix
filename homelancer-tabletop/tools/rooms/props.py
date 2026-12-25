# Furniture the game has no model for. Every one is drawn as cut-corner parts, not plain boxes. Local +y is the back (wall) side.
import math
def crate(a,r,m=None):
    w,h=a.w/2-.06,a.h/2-.06; m=m or r.choice(['amber','olive','gun','rust','blue']); z=r.choice([.7,.85,1]); a.cut(-w,-h,w,h,0,z,m,.1,.04)
    for s in(-1,1): a.cut(-w-.02,s*h*.62-.06,w+.02,s*h*.62+.06,0,z+.04,'dark',.02,.015); a.cut(s*w*.62-.06,-h-.02,s*w*.62+.06,h+.02,0,z+.04,'dark',.02,.015)
    a.cut(-w*.3,-h*.2,w*.3,h*.2,z,z+.05,'steel',.05,.01)
def crates(a,r,m=None):
    W,H=round(a.w),round(a.h)
    from render import At
    for i in range(W):
        for j in range(H):
            if r.random()<.88: b=At(0,0,0,.98,.98); b.M=a.M@__import__('mathutils').Matrix.Translation((i+.5-a.w/2,j+.5-a.h/2,0)); crate(b,r,m)
def bed(a,r,m='sheet'):
    w,h=a.w/2-.08,a.h/2-.05; a.cut(-w,-h,w,h,0,.35,'steel',.12); a.cut(-w+.07,-h+.07,w-.07,h-.1,.35,.5,'white',.1,.06); a.cut(-w+.05,-h+.05,w-.05,h*.38,.45,.57,m,.08,.05); a.cut(-w+.16,h*.52,w-.16,h-.18,.5,.64,'pillow',.1,.07); a.cut(-w,h-.12,w,h,0,.8,'dark',.03); a.cut(-w+.05,h*.3,w-.05,h*.42,.55,.6,'pillow',.03,.02)
def locker(a,r,g='Lcyan'):
    n=max(1,round(a.w)); s=a.w/n
    for i in range(n): x=-a.w/2+i*s; a.cut(x+.04,-a.h/2+.12,x+s-.04,a.h/2,0,1.3,'gun',.06); a.cut(x+.12,-a.h/2+.2,x+s-.12,a.h/2-.12,1.3,1.35,'dark',.04,.015); a.cut(x+.2,-a.h/2+.06,x+s-.2,-a.h/2+.13,.8,1.0,g,.01,0)
def servers(a,r,g='Lcyan'):
    n=max(1,round(a.w)); s=a.w/n
    for i in range(n):
        x=-a.w/2+i*s; a.cut(x+.05,-a.h/2+.05,x+s-.05,a.h/2-.02,0,1.35,'black',.06)
        for k in range(3): y=-a.h/2+.2+k*(a.h-.4)/3; a.cut(x+.16,y,x+s-.16,y+.09,1.35,1.38,g if r.random()<.8 else 'Lamber',.01,0)
        a.cut(x+.12,a.h/2-.22,x+s-.12,a.h/2-.1,1.35,1.4,'steel',.02,.01)
def chair(a,r,m='leather'): a.cut(-.3,-.28,.3,.28,.25,.42,m,.12,.05); a.cut(-.3,.2,.3,.36,.3,.85,'dark',.06,.03); a.cut(-.4,-.18,-.3,.2,.4,.56,'steel',.03,.02); a.cut(.3,-.18,.4,.2,.4,.56,'steel',.03,.02)
def throne(a,r):
    w,h=a.w/2,a.h/2; a.cut(-w,-h,w,h,0,.12,'dark',.45); a.cut(-w+.1,-h+.1,w-.1,h-.1,.12,.16,'steel',.4); a.cut(-.62,-.5,.62,.55,.16,.5,'leather',.2,.08); a.cut(-.62,.35,.62,.72,.2,1.15,'red',.18,.06); a.cut(-.3,.42,.3,.62,1.15,1.2,'Lred',.08,0)
    for s in(-1,1): a.cut(min(s*.62,s*.88),-.55,max(s*.62,s*.88),.5,.16,.72,'steel',.06); a.cut(min(s*.67,s*.83),-.45,max(s*.67,s*.83),-.1,.72,.75,'Lcyan',.02,0)
def holo(a,r,g='Lcyan'):
    R=min(a.w,a.h)/2-.1; a.ring(0,0,0,R,0,.5,'dark',8,.06); a.ring(0,0,R*.82,R,.5,.62,'steel',8); a.ring(0,0,0,R*.78,.5,.54,'black',8,0)
    for q in(.72,.5,.28): a.ring(0,0,R*q-.05,R*q,.55,.58,g,40,0)
    for i in range(4): t=math.pi/4+i*math.pi/2; a.tube(R*.28*math.cos(t),R*.28*math.sin(t),R*.72*math.cos(t),R*.72*math.sin(t),.57,.02,g,6)
    a.ring(0,0,0,R*.16,.55,.9,g,24,0)
def table(a,r,m='steel',seats=True):
    w,h=a.w/2-.1,a.h/2-(.42 if seats else .08); a.cut(-w,-h,w,h,.45,.6,m,.18,.04); a.cut(-w+.12,-h+.12,w-.12,h-.12,.6,.62,'dark',.12,.01); a.cut(-w*.8,-.12,w*.8,.12,0,.45,'dark')
    if seats:
        n=max(1,int(a.w*.8))
        for s in(-1,1):
            for i in range(n): x=-w+(i+.5)*2*w/n; a.ring(x,s*(h+.22),0,.19,0,.36,'gun',16,.04)
    for i in range(int(a.w)): x,y=r.uniform(-w+.3,w-.3),r.uniform(-h+.2,h-.2); r.random()<.8 and (a.cut(x-.16,y-.11,x+.16,y+.11,.62,.65,'white',.03,.01),a.ring(x+.24,y,0,.05,.62,.74,r.choice(['amber','blue','red']),12,0))
def counter(a,r,m='steel'):
    w,h=a.w/2,a.h/2; a.cut(-w+.03,-h+.08,w-.03,h,0,.72,m,.06,.04); n=max(1,round(a.w))
    for i in range(n):
        x=-w+i*a.w/n+a.w/n/2; k=r.randrange(4)
        if k==0: [a.ring(x+q,0+z,.07,.13,.72,.75,'Lamber' if r.random()<.4 else 'black',20,0) for q in(-.18,.18) for z in(-.15,.17)]
        elif k==1: a.cut(x-.3,-.2,x+.3,.25,.68,.74,'black',.08,.02); a.ring(x,.28,0,.05,.72,.9,'white',10,0)
        elif k==2: a.cut(x-.28,-.12,x+.28,.3,.72,1.05,'gun',.05); a.cut(x-.2,-.02,x+.2,.2,1.05,1.07,'Lcyan',.03,0)
        else: a.cut(x-.3,-.22,x+.3,.2,.72,.75,'dark',.05,.01); a.ring(x-.1,0,0,.13,.75,.86,'white',18,.02)
def bench(a,r,m='red'): w,h=a.w/2-.05,a.h/2-.12; a.cut(-w,-h,w,h,0,.35,'dark',.1); n=max(1,round(a.w)); [a.cut(-w+i*2*w/n+.04,-h+.04,-w+(i+1)*2*w/n-.04,h-.04,.35,.45,m,.08,.05) for i in range(n)]
def sofa(a,r,m='blue'):
    w,h=a.w/2-.05,a.h/2-.05; a.cut(-w,-h,w,h,0,.3,'dark',.12); a.cut(-w,h-.28,w,h,.3,.75,m,.1,.06); [a.cut(min(s*w,s*(w-.22)),-h,max(s*w,s*(w-.22)),h-.1,.3,.6,m,.08,.06) for s in(-1,1)]; n=max(1,round(a.w-.4)); [a.cut(-w+.24+i*(2*w-.48)/n,-h+.02,-w+.24+(i+1)*(2*w-.48)/n-.03,h-.3,.3,.48,m,.08,.07) for i in range(n)]
def tank(a,r,g='Lteal'):                                                        # lies along its long side
    R=min(a.w,a.h)/2-.14; L=a.w/2; a.cut(-L+.05,-R*.7,L-.05,R*.7,0,.3,'dark',.1); a.tube(-L+.12,0,L-.12,0,R+.15,R,'gun',28,.08); 
    for x in(-L+.3,-L*.38,L*.38,L-.3): a.tube(x-.09,0,x+.09,0,R+.15,R+.06,'steel',28,.02)
    a.tube(-L*.26,0,L*.26,0,R+.17,R+.03,g,28); [a.tube(q*L*.13-.04,0,q*L*.13+.04,0,R+.18,R+.05,'dark',28) for q in(-1,0,1)]; a.cut(-L*.7,-.09,L*.7,.09,2*R+.1,2*R+.24,'steel',.04)
def vat(a,r,g='Lteal'):
    R=min(a.w,a.h)/2-.08; a.ring(0,0,0,R,0,.7,'dark',32,.06); a.ring(0,0,R*.8,R,.7,.95,'steel',32); a.ring(0,0,0,R*.78,.7,.74,g,32,0); a.ring(0,0,0,R*.3,.7,1.1,'gun',24); [a.tube(R*.3*math.cos(t),R*.3*math.sin(t),R*.9*math.cos(t),R*.9*math.sin(t),.95,.06,'steel',8) for t in(0,math.pi*2/3,math.pi*4/3)]
def broken(a,r):                                                                # a tank that something climbed out of: open rim, glass on the floor
    R=min(a.w,a.h)/2-.08; a.ring(0,0,0,R,0,.5,'dark',32,.06); a.ring(0,0,0,R*.78,.5,.52,'black',32,0)
    for p,q in((20,120),(150,200),(300,350)): a.ring(0,0,R*.8,R,.5,.92,'steel',10,0,p,q)
    a.ring(.1,-.1,0,R*.3,.5,.62,'gun',24); a.tube(R*.2,-R*.1,R*.95,-R*.75,.7,.07,'steel',8)
    for i in range(26):
        t=math.radians(r.uniform(195,335)); d=r.uniform(R*.55,R*1.75); x,y=d*math.cos(t),d*math.sin(t); q=r.uniform(.06,.2); u=r.uniform(0,6.28); a.prism([(x+q*math.cos(u+k),y+q*math.sin(u+k)) for k in(0,1.7+r.random(),3.6+r.random())],.0 if d>R else .52,.03 if d>R else .55,'Lcyan' if i%3 else 'glass',0)
def claw(a,r):                                                                  # four long scratches
    for i in range(4):
        y=-a.h/2+(i+.5)*a.h/4; x0=-a.w/2+r.uniform(0,.35); x1=a.w/2-r.uniform(0,.5); w=.055+.02*(i in(1,2)); a.prism([(x0,y),(x0+(x1-x0)*.3,y-w),(x1,y+.12),(x0+(x1-x0)*.35,y+w)],0,.016,'black',0); a.prism([(x0,y+w*.9),(x0+(x1-x0)*.35,y+w*1.05),(x1,y+.14),(x0+(x1-x0)*.35,y+w*1.7)],0,.017,'steel',0)
def reactor(a,r,g='Lcore'):
    R=min(a.w,a.h)/2-.1; a.ring(0,0,0,R,0,.2,'dark',64,.05); a.ring(0,0,R*.93,R,.2,.4,'steel',64); a.ring(0,0,R*.86,R*.9,.2,.26,'Lred',64,0)
    for i in range(12): a.ring(0,0,R*.62,R*.84,.2,.75+.12*(i%2),'gun' if i%3 else 'steel',6,.05,i*30+3,i*30+27); t=math.radians(i*30+15); a.ring(R*.73*math.cos(t),R*.73*math.sin(t),0,.13,.7,.98,'dark',14,.02); a.ring(R*.73*math.cos(t),R*.73*math.sin(t),0,.07,.98,1.0,g if i%2 else 'Lamber',12,0)
    a.ring(0,0,R*.5,R*.58,.2,.5,g,64,0); [a.ring(0,0,R*.3,R*.62,.5,.95,'dark',5,.05,i*45+6,i*45+30) for i in range(8)]; a.ring(0,0,R*.25,R*.32,.4,1.05,'steel',48); a.ring(0,0,0,R*.24,.4,.9,g,48,.1)
    for i in range(4): t=i*math.pi/2; a.tube(R*.32*math.cos(t),R*.32*math.sin(t),R*.98*math.cos(t),R*.98*math.sin(t),.85,.2,'steel',18,.03); a.tube(R*.45*math.cos(t),R*.45*math.sin(t),R*.62*math.cos(t),R*.62*math.sin(t),.87,.21,g,18)
def engine(a,r,g='Lcore'):
    R=min(a.w,a.h)/2-.12; L=a.w/2; a.cut(-L+.05,-R*.8,L-.05,R*.8,0,.25,'dark',.12); a.tube(-L+.1,0,L*.45,0,R*.9+.1,R*.9,'gun',32,.08); a.tube(L*.45,0,L*.6,0,R*.9+.1,R*.75,g,32); a.tube(L*.6,0,L-.08,0,R*.9+.1,R*.95,'steel',32,.06)
    for i in range(5): x=-L+.35+i*L*.26; a.tube(x-.06,0,x+.06,0,R*.9+.1,R*.98,'steel' if i%2 else 'dark',32,.02)
    [a.tube(-L*.8,s*R*.55,L*.42,s*R*.55,R*1.65,.08,'amber',10) for s in(-1,1)]
def pipe(a,r,m='steel'): R=.14; [ (a.tube(-a.w/2,y,a.w/2,y,.4,R,m if i%2 else 'gun',14),[a.tube(x-.05,y,x+.05,y,.4,R+.05,'dark',14) for x in [ -a.w/2+.5+k*1.5 for k in range(int(a.w/1.5)) ]]) for i,y in enumerate([ -a.h/2+.25+k*.36 for k in range(int((a.h-.2)/.36))])]
def cell(a,r,on=False):                                                         # barred cell: bars on the open (-y) side
    w,h=a.w/2,a.h/2; [a.cut(min(s*w,s*(w-.16)),-h,max(s*w,s*(w-.16)),h,0,1.35,'steel',.03) for s in(-1,1)]; a.cut(-w,h-.12,w,h,0,1.35,'steel',.03); n=int(a.w*3)
    a.cut(-w,-h-.05,w,-h+.05,1.2,1.32,'gun',.02); [a.ring(-w+.16+i*(2*w-.32)/n,-h,0,.045,0,1.36,'Lred' if on else 'white',8,0) for i in range(n+1)]
    a.cut(-w+.22,h-.95,w-.7,h-.18,0,.35,'dark',.06); a.cut(-w+.26,h-.9,w-.75,h-.22,.35,.45,'sheetred' if on else 'olive',.06,.04); a.cut(-w+.3,h-.85,-w+.62,h-.3,.45,.54,'pillow',.06,.04); a.ring(w-.42,h-.42,.09,.19,0,.4,'white',18,.03)
def safe(a,r):
    w,h=a.w/2-.05,a.h/2-.05; a.cut(-w,-h,w,h,0,1.2,'gun',.22,.07); a.cut(-w+.16,-h+.16,w-.16,h-.16,1.2,1.28,'steel',.16,.03); R=min(w,h)*.55; a.ring(0,0,R*.8,R,1.28,1.4,'amber',40,.03); a.ring(0,0,0,R*.62,1.28,1.36,'dark',40); [a.tube(R*.15*math.cos(t),R*.15*math.sin(t),R*.9*math.cos(t),R*.9*math.sin(t),1.4,.06,'white',10) for t in [math.pi/2+k*2*math.pi/3 for k in range(3)]]; a.ring(0,0,0,R*.2,1.36,1.48,'amber',20); [a.ring(x,y,0,.08,1.28,1.34,'Lpurple',14,0) for x in(-w+.32,w-.32) for y in(-h+.32,h-.32)]
def rack(a,r,g='Lred',guns=('rifle','rifle2','smg','lance')):
    from render import glb; w,h=a.w/2,a.h/2; a.cut(-w+.03,-h+.1,w-.03,h,0,.5,'dark',.08); a.cut(-w+.1,h-.16,w-.1,h-.08,.5,.56,g,.02,0); n=max(1,round(a.w/1.0)); import math as M
    t=M.degrees(a.M.to_euler().z)
    for i in range(n): q=a.pt(-w+(i+.5)*a.w/n,-.04,0); glb(r.choice(guns),q.x,q.y,t+90,a.h*.74,a.w/n*.8,.5)
def pad(a,r,g='amber'):                                                         # painted landing pad
    w,h=a.w/2,a.h/2; mk=lambda x0,y0,x1,y1,m=g: a.cut(min(x0,x1),min(y0,y1),max(x0,x1),max(y0,y1),0,.012,m,.0001,0); c=1
    for sx in(-1,1):
        for sy in(-1,1): mk(sx*w,sy*h,sx*(w-c),sy*(h-.12)); mk(sx*w,sy*h,sx*(w-.12),sy*(h-c))
    a.ring(0,0,min(w,h)*.7,min(w,h)*.7+.08,0,.012,g,64,0); [a.ring(math.cos(t)*min(w,h)*.74,math.sin(t)*min(w,h)*.74,0,.09,0,.05,'Lamber',12,0) for t in [k*math.pi/4 for k in range(8)]]
def hazard(a,r):
    n=int(a.w/.35); 
    for i in range(n): x=-a.w/2+i*.35; a.prism([(x,-a.h/2),(x+.17,-a.h/2),(x+.17+a.h*.6,a.h/2),(x+a.h*.6,a.h/2)],0,.012,'amber' if 1 else 'black',0)
def way(a,r,g='Lwhite'): [a.cut(-a.w/2,s*a.h/2-.03,a.w/2,s*a.h/2+.03,0,.02,g,.0001,0) for s in(-1,1)]
def screens(a,r,g='Lcyan'):
    n=max(1,round(a.w/1.6)); s=a.w/n
    for i in range(n):
        x=-a.w/2+i*s; a.cut(x+.03,-a.h/2+.1,x+s-.03,a.h/2,0,.6,'dark',.1); a.prism([(x+.1,-a.h/2+.18),(x+s-.1,-a.h/2+.18),(x+s-.2,a.h/2-.12),(x+.2,a.h/2-.12)],.6,.72,'black',.02); a.cut(x+.2,-a.h/2+.24,x+s-.2,a.h/2-.2,.72,.73,'glass',.06,0)
        for k in range(4): y=-a.h/2+.32+k*(a.h-.62)/4; q=r.uniform(.3,.95)*(s-.6); a.cut(x+.3,y,x+.3+q,y+.05,.73,.74,g if r.random()<.8 else 'Lamber',.001,0)
def stairs(a,r):
    n=int(a.h/.25); [a.cut(-a.w/2+.12,-a.h/2+i*.25,a.w/2-.12,-a.h/2+i*.25+.24,0,.06+i*.09,'steel',.02,.02) for i in range(n)]; [a.cut(min(s*a.w/2,s*(a.w/2-.1)),-a.h/2,max(s*a.w/2,s*(a.w/2-.1)),a.h/2,0,1.2,'amber',.03) for s in(-1,1)]
def liftpad(a,r,g='Lamber'):
    w,h=a.w/2-.05,a.h/2-.05; a.cut(-w,-h,w,h,0,.1,'dark',.35); a.cut(-w+.12,-h+.12,w-.12,h-.12,.1,.13,'gun',.32); a.cut(-w+.3,-h+.3,w-.3,h-.3,.13,.145,g,.3,0); a.cut(-w+.36,-h+.36,w-.36,h-.36,.13,.16,'dark',.28,0)
    for s in(-1,1): a.prism([(-.35,s*.2),(.35,s*.2),(0,s*.75)][::s],.16,.17,g,0)
def rocks(a,r):
    from mathutils import noise,Vector
    import bpy
    for _ in range(max(2,int(a.w*a.h*1.6))):
        R=r.uniform(.25,.62); x,y=r.uniform(-a.w/2+R*.6,a.w/2-R*.6),r.uniform(-a.h/2+R*.6,a.h/2-R*.6); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3,radius=R); o=bpy.context.object; s=r.random()*99
        for v in o.data.vertices: v.co*=1+.38*noise.noise(v.co*2.2/R*.6+Vector((s,s,s)))
        o.location=a.pt(x,y,.05); o.data.materials.append(bpy.data.materials['rock']); o.scale=(1,r.uniform(.7,1.1),.7)
def crystal(a,r,g='Lpurple'): [a.ring(r.uniform(-a.w/3,a.w/3),r.uniform(-a.h/3,a.h/3),0,r.uniform(.1,.24),0,r.uniform(.5,1.2),g,5,.03) for _ in range(6)]
def plant(a,r):
    a.ring(0,0,0,.3,0,.3,'white',20,.04); [a.prism([(.05*math.cos(t+1.57),.05*math.sin(t+1.57)),(.3*math.cos(t-.25),.3*math.sin(t-.25)),(.46*math.cos(t),.46*math.sin(t)),(.3*math.cos(t+.25),.3*math.sin(t+.25))],.4,.44+.02*i,'olive',.01) for i,t in enumerate([k*math.pi/4 for k in range(8)])]
def bed2(a,r): bed(a,r,'sheetred')
def ammo(a,r):
    from render import glb; w,h=a.w/2-.05,a.h/2-.05; a.cut(-w,-h,w,h,0,.4,'olive',.1); n=max(2,int(a.w*2)); [ (a.tube(-w+.2+i*(2*w-.4)/(n-1),-h+.12,-w+.2+i*(2*w-.4)/(n-1),h-.3,.5,.13,'white',14,.02),a.tube(-w+.2+i*(2*w-.4)/(n-1),h-.32,-w+.2+i*(2*w-.4)/(n-1),h-.12,.5,.1,'red',14,.03)) for i in range(n)]
def coil(a,r,g='Lcyan'): R=min(a.w,a.h)/2-.1; a.ring(0,0,0,R,0,.4,'dark',8,.05); [a.ring(0,0,R*.45,R*.8,.4+i*.18,.5+i*.18,'amber' if i%2 else 'steel',32,.02) for i in range(4)]; a.ring(0,0,0,R*.36,.4,1.3,g,24,.03)
def mechbay(a,r,g='Lcyan'):
    w,h=a.w/2,a.h/2; a.cut(-w,-h,w,h,0,.1,'dark',.4); a.cut(-w+.2,-h+.2,w-.2,h-.2,.1,.13,'steel',.35); [a.cut(min(s*w,s*(w-.45)),-h*.6,max(s*w,s*(w-.45)),h*.7,.1,1.3,'gun',.12) for s in(-1,1)]; a.cut(-w,h-.4,w,h,.1,1.4,'gun',.15); [a.cut(min(s*(w-.3),s*(w-.18)),-h*.5,max(s*(w-.3),s*(w-.18)),h*.6,1.3,1.33,g,.02,0) for s in(-1,1)]
PROPS={k:v for k,v in list(globals().items()) if callable(v) and k not in('lift',)}
