# The search-pile and reward pictures, modelled like the rooms and shot from an angle on a dark plate.
import sys,os,math; ONLY=sys.argv[1:]; sys.argv=['x','-','-']; A=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,A)
import render as R, bpy
from mathutils import Vector
def tri(a,r,z0,z1,m,bev=.05): a.prism([(r*math.cos(t),r*math.sin(t)) for t in(math.pi/2,math.pi*7/6,math.pi*11/6)],z0,z1,m,bev)
def piece(a,k):
    a.ring(0,0,0,2.1,0,.3,'dark',8,.08); a.ring(0,0,1.7,2.0,.3,.42,'steel',8)
    if k=='triangle': tri(a,1.55,.3,.62,'gun'); tri(a,1.25,.62,.7,'steel',.03); tri(a,1.0,.7,.76,'Lpurple',0); tri(a,.45,.76,.95,'steel',.05)
    else: a.ring(0,0,0,1.45,.3,.62,'gun',64,.05); a.ring(0,0,.85,1.2,.62,.7,'steel',64,.02); a.ring(0,0,.5,.85,.62,.68,'Lpurple',64,0); a.ring(0,0,0,.42,.62,.95,'steel',40,.05)
    for i in range(8): t=i*math.pi/4+math.pi/8; a.ring(1.85*math.cos(t),1.85*math.sin(t),0,.09,.42,.48,'amber',12,.01)
def care(a):
    a.cut(-2,-1.4,2,1.4,0,1.15,'white',.35,.12); a.cut(-2.05,-1.45,2.05,1.45,.5,.62,'dark',.36,.02); a.prism([(-.3,-1),(.3,-1),(.3,-.3),(1,-.3),(1,.3),(.3,.3),(.3,1),(-.3,1),(-.3,.3),(-1,.3),(-1,-.3),(-.3,-.3)],1.13,1.26,'Lcyan',.02)
    for s in(-1,1): a.cut(s*1.35-.18,-1.52,s*1.35+.18,-1.36,.35,.8,'steel',.03); 
    a.cut(-.6,-1.62,.6,-1.42,.62,.82,'dark',.05)
def grenade(a):
    a.ring(0,0,0,1.05,0,.25,'dark',8,.06); a.ring(0,0,0,.92,.25,2.3,'olive',32,.1)
    for i in range(4): a.ring(0,0,.9,.99,.5+i*.42,.68+i*.42,'dark',32,.02)
    a.ring(0,0,.93,.96,1.12,1.26,'Lcyan',32,0); a.ring(0,0,0,.6,2.3,2.7,'steel',24,.05); a.ring(0,0,0,.36,2.7,2.95,'gun',20,.04); a.cut(.1,-.16,1.2,.16,2.85,3.0,'amber',.05); a.cut(1.08,-.16,1.22,.16,1.4,3.0,'amber',.03)
def credits(a):
    for i,(x,y,n) in enumerate(((-1.2,-.4,5),(1.1,-.7,3),(.2,1.0,7))):
        for k in range(n): a.ring(x+.04*(k%2),y-.03*(k%3),0,.85,k*.2,k*.2+.17,'amber' if k%2 else 'steel',40,.03)
        z=(n-1)*.2+.17; a.ring(x,y,.5,.6,z,z+.03,'Lamber',40,0); a.ring(x,y,0,.28,z,z+.05,'gold' if 0 else 'amber',6,.01)
def alarm(a):
    a.cut(-1.6,-1.6,1.6,1.6,0,.35,'gun',.5,.08); a.ring(0,0,0,1.15,.35,.6,'dark',40,.05); a.ring(0,0,0,.9,.6,1.7,'Lred',40,.25)
    for i in range(6): t=i*math.pi/3; a.ring(1.02*math.cos(t),1.02*math.sin(t),0,.07,.6,1.85,'steel',10)
    a.ring(0,0,0,1.12,1.82,1.98,'steel',40,.05)
def empty(a):
    a.cut(-2,-1.3,2,1.3,0,.12,'dark',.15); [a.cut(*q,0,1.2,'gun',.04,.04) for q in((-2,-1.3,-1.8,1.3),(1.8,-1.3,2,1.3),(-2,1.1,2,1.3),(-2,-1.3,2,-1.1))]; a.cut(-2.05,1.3,2.05,1.5,1.0,3.2,'gun',.12,.05); a.cut(-1.6,1.24,1.6,1.3,1.4,2.8,'dark',.12,.02)
def rifle(a): R.glb('rifle',0,0,72,3,5.4)
def charge(a):
    a.cut(-1.7,-1.1,1.7,1.1,0,.5,'gun',.25,.07)
    for i in range(3): a.tube(-1.4,-.6+i*.6,1.4,-.6+i*.6,.72,.27,'red',24,.05); 
    for x in(-.95,.95): a.cut(x-.12,-1.12,x+.12,1.12,.4,1.06,'dark',.04)
    a.cut(-.6,-.5,.6,.5,.95,1.3,'dark',.12,.05); a.cut(-.42,-.05,.42,.34,1.3,1.33,'Lred',.05,0); [a.ring(x,-.27,0,.1,1.3,1.38,'steel',14,.02) for x in(-.3,0,.3)]
def belt(a):
    a.ring(0,0,1.75,2.0,0,.85,'dark',72,.05); a.ring(0,0,1.7,2.05,.33,.5,'steel',72,.02)
    for i in range(8):
        t=i*math.pi/4; b=R.At(1.98*math.cos(t),1.98*math.sin(t),math.degrees(t)-90,1,1); b.M=a.M@b.M; b.cut(-.42,-.2,.42,.22,.05,.95,'gun',.1,.05); b.cut(-.26,.2,.26,.26,.3,.7,'Lcyan',.05,0)
def ammo(a):
    a.cut(-1.5,-.95,1.5,.95,0,.5,'gun',.2,.07); a.cut(-1.38,-.83,1.38,.83,.5,.56,'dark',.14,.02); a.cut(-1.62,-.3,-1.42,.3,.1,.42,'amber',.05,.02); a.cut(1.42,-.3,1.62,.3,.1,.42,'amber',.05,.02)
    for j in range(3):
        for i in range(6): x=-1.12+i*.45; y=-.52+j*.52; a.ring(x,y,0,.19,.5,1.15,'amber',20,.02); a.ring(x,y,0,.17,1.15,1.35,'steel',20,.05); a.ring(x,y,0,.1,1.35,1.55,'Lcyan',16,.05)
def launcher(a): R.glb('rpg',0,0,72,3.6,5.4)
def rocket(a): R.glb('missile',0,0,60,1.6,5.4)
def laser(a): R.glb('lrifle',0,0,72,3,5.4)
def stealth(a):                                                                 # a sound-soaking emitter: a ringed dish on a clip, with the game's crossed eye for the cloak
    a.cut(-1.9,-1.45,1.9,1.45,0,.34,'dark',.5,.08); a.cut(-1.6,-1.18,1.6,1.18,.34,.52,'gun',.42,.05); a.ring(0,0,.92,1.06,.52,.72,'steel',56,.03); a.ring(0,0,.78,.92,.52,.6,'Lpurple',56,0); a.ring(0,0,0,.78,.52,.58,'dark',48,.02)
    n=24; t=[-1+2*i/n for i in range(n+1)]; up=[(.62*v,.34*(1-v*v)) for v in t]; a.prism(up+[(x,-y) for x,y in reversed(up)][1:-1],.58,.66,'Lcyan',0); a.ring(0,0,0,.2,.66,.76,'dark',24,.02); a.prism([(-.52,-.46),(-.42,-.55),(.55,.44),(.45,.53)],.66,.82,'steel',.02)
    for s in(-1,1): a.cut(s*1.75-.22,-.7,s*1.75+.22,.7,.2,.66,'gun',.1,.05); [a.cut(s*1.75-.12,-.5+i*.36,s*1.75+.12,-.3+i*.36,.66,.7,'Lpurple',.04,0) for i in range(3)]
def smg(a): R.glb('smg',0,0,68,3,4.6)
def gun(a): R.glb('rifle2',0,0,72,3,5.4)
I={'launcher':launcher,'rocket':rocket,'laser':laser,'stealth':stealth,'ammo':ammo,'smg':smg,'gun':gun,'triangle':lambda a:piece(a,'triangle'),'circle':lambda a:piece(a,'circle'),'care':care,'grenade':grenade,'credits':credits,'alarm':alarm,'empty':empty,'rifle':rifle,'charge':charge,'belt':belt}
G={'launcher':(255,120,40),'rocket':(255,120,40),'laser':(80,230,255),'stealth':(170,90,255),'ammo':(80,200,255),'smg':(255,170,60),'gun':(255,170,60),'triangle':(150,60,255),'circle':(150,60,255),'care':(70,230,130),'grenade':(60,190,255),'credits':(255,190,60),'alarm':(255,40,30),'empty':(120,140,165),'rifle':(255,150,40),'charge':(255,80,40),'belt':(60,200,255)}
os.makedirs(A+'/items',exist_ok=True)
for k,fn in I.items():
    if ONLY and k not in ONLY: continue
    bpy.ops.wm.read_factory_settings(use_empty=True); R.S=S=bpy.context.scene; R.mats.clear(); R.cache.clear(); R.std(); fn(R.At(0,0,18,1,1))
    from shapely.geometry import box
    lit=lambda x,y,z,c,e,s: R.lamp(x,y,z,c,e,s)
    P=[o.matrix_world@Vector(c) for o in S.objects if o.type=='MESH' for c in o.bound_box]; bpy.context.view_layer.update(); P=[o.matrix_world@Vector(c) for o in S.objects if o.type=='MESH' for c in o.bound_box]; lo=Vector([min(p[i] for p in P) for i in range(3)]); hi=Vector([max(p[i] for p in P) for i in range(3)]); c=(lo+hi)/2; rad=(hi-lo).length/2
    lit(-3,-4,6,(255,240,220),420,2.5); lit(5,2,4,G[k],380,2); lit(-5,4,3,G[k],300,2)
    for o in S.objects:
        if o.type=='LIGHT': o.rotation_euler=(c-o.location).to_track_quat('-Z','Y').to_euler()
    W=bpy.data.worlds.new('w'); S.world=W; W.use_nodes=True; W.node_tree.nodes['Background'].inputs[0].default_value=(.12,.16,.22,1)
    cam=bpy.data.cameras.new('c'); cam.lens=70; o=R.link(bpy.data.objects.new('c',cam)); d=Vector((.25,-1,.95)).normalized(); o.location=c+d*rad*4.6; o.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler(); S.camera=o
    r=S.render; r.engine='CYCLES'; S.cycles.samples=40; S.cycles.use_denoising=True; r.film_transparent=True; r.resolution_x=r.resolution_y=1000; r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; S.view_settings.view_transform='Khronos PBR Neutral'; S.view_settings.exposure=1.6 if k in('rifle','empty','smg','gun','launcher') else .5; r.filepath=f'{A}/items/{k}.png'; bpy.ops.render.render(write_still=True)
