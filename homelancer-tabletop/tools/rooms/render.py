# Overhead room cards, built in 3D from the game's own props and floor plates. One unit = one quarter-inch square; a card is 24 x 16.
import bpy, sys, os, math, json, random, time
from mathutils import Vector, Matrix
from shapely.geometry import box as sbox, Polygon
from shapely.ops import unary_union
import mapbox_earcut as ec, numpy as np
A=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,A)
G=os.environ.get('HL_GAME','/home/claude/houawanych-pixel/homelancer-digital')+'/assets/'
import layouts as L
GLB={'desk':'props_tripo/hl_prop_consoles_01','desk2':'props_tripo/hl_prop_consoles_02','panel':'props_tripo/hl_prop_consoles_03','panel2':'props_tripo/hl_prop_consoles_04','scan':'props_tripo/hl_prop_devices_01','scope':'props_tripo/hl_prop_devices_02',
 'dev3':'props_tripo/hl_prop_devices_03','term':'props_tripo/hl_prop_terminals_01','term2':'props_tripo/hl_prop_terminals_02','term3':'props_tripo/hl_prop_terminals_03','term4':'props_tripo/hl_prop_terminals_04','gen':'bases3d/HL_Asset_Generator','pillar':'bases3d/HL_Asset_BunkerPillar','battery':'bases3d/HL_Asset_GunBattery',
 'fighter':'ships/fighters/HL_Imperium_Fighter_L2','fighter3':'ships/fighters/HL_Imperium_Fighter_L3','rifle':'weapons/wpn_rail_rifle','rifle2':'weapons/wpn_gunnar_rifle','smg':'weapons/wpn_shell_smg','rpg':'weapons/HL_WPN_DarkGunSet_01','lrifle':'pilot/pilot_rifle','cannon':'weapons/wpn_hv_cannon_turret','missile':'weapons/missile','gatling':'weapons/gatling','lance':'weapons/wpn_rail_lance','launcher':'weapons/wpn_hv_quad_launcher','arm':'weapons/wpn_mech_arm_cannon'}
S=None; cache={}; mats={}
def srgb(c): return tuple(((v/255)/12.92 if v/255<=.04045 else ((v/255+.055)/1.055)**2.4) for v in c)
def mat(n,col=(90,96,106),metal=.7,rough=.45,emit=None,power=0,tex=None,scale=6,bump=.25,tint=1):
    if n in mats: return mats[n]
    m=bpy.data.materials.new(n); m.use_nodes=True; T=m.node_tree; b=T.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*srgb(col),1); b.inputs['Metallic'].default_value=metal; b.inputs['Roughness'].default_value=rough
    if emit: b.inputs['Emission Color'].default_value=(*srgb(emit),1); b.inputs['Emission Strength'].default_value=power
    c=T.nodes.new('ShaderNodeTexCoord'); g=T.nodes.new('ShaderNodeNewGeometry')
    if tex:
        i=T.nodes.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(f'{A}/tex/{tex}',check_existing=True); mp=T.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1/scale,)*3
        T.links.new(g.outputs['Position'],mp.inputs[0]); T.links.new(mp.outputs[0],i.inputs[0]); x=T.nodes.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs[0].default_value=1; x.inputs[7].default_value=(tint*col[0]/128,tint*col[1]/128,tint*col[2]/128,1)
        T.links.new(i.outputs[0],x.inputs[6]); T.links.new(x.outputs[2],b.inputs['Base Color']); bp=T.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.08; T.links.new(i.outputs[0],bp.inputs['Height']); T.links.new(bp.outputs[0],b.inputs['Normal'])
    elif not emit:                                                              # worn metal: a little grime so nothing looks plastic
        nz=T.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=2.2; nz.inputs['Detail'].default_value=8; T.links.new(g.outputs['Position'],nz.inputs['Vector']); r=T.nodes.new('ShaderNodeMapRange'); r.inputs[1].default_value=.3; r.inputs[2].default_value=.7; r.inputs[3].default_value=.55; r.inputs[4].default_value=1.2; T.links.new(nz.outputs[0],r.inputs[0])
        x=T.nodes.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs[0].default_value=1; x.inputs[6].default_value=(*srgb(col),1); T.links.new(r.outputs[0],x.inputs[7]); T.links.new(x.outputs[2],b.inputs['Base Color'])
    mats[n]=m; return m
def std():
    mat('steel',(122,128,138)); mat('dark',(46,50,58),.6,.5); mat('black',(22,24,28),.4,.6); mat('gun',(74,80,92)); mat('white',(196,202,208),.1,.5); mat('sheet',(70,100,150),0,.9); mat('sheetred',(138,46,44),0,.9); mat('pillow',(210,214,218),0,.95)
    mat('amber',(190,128,40),.3,.5); mat('olive',(94,104,70),.2,.7); mat('rust',(134,84,44),.4,.7); mat('blue',(52,92,136),.4,.5); mat('red',(140,34,32),.4,.5); mat('wood',(92,64,44),0,.6); mat('leather',(56,34,30),0,.6); mat('rock',(92,80,70),0,.95); mat('glass',(120,190,220),0,.1)
    for n,c,p in(('Lcyan',(50,190,255),2.2),('Lamber',(255,150,30),2.2),('Lred',(255,30,20),2.2),('Lgreen',(60,255,110),2),('Lwhite',(225,238,255),1.6),('Lcore',(255,90,10),4),('Lpurple',(150,50,255),2.4),('Lteal',(20,230,205),2.4)): mat(n,c,0,.4,c,p)
def link(o): S.collection.objects.link(o); return o
def mesh(name,V,F,m,bev=0,seg=2):
    me=bpy.data.meshes.new(name); me.from_pydata(V,[],F); me.validate(); me.materials.append(mats[m]); o=link(bpy.data.objects.new(name,me))
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=seg; b.limit_method='ANGLE'; o.modifiers.new('n','WEIGHTED_NORMAL')
    return o
def extrude(P,z0,z1,m,bev=0):
    """a shapely shape pulled up from z0 to z1"""
    for g in getattr(P,'geoms',[P]):
        if g.is_empty or g.area<1e-4: continue
        g=g.simplify(.001); rings=[list(g.exterior.coords)[:-1]]+[list(r.coords)[:-1] for r in g.interiors]; v=[p[:2] for r in rings for p in r]; ends=np.cumsum([len(r) for r in rings]).astype(np.uint32); t=ec.triangulate_float64(np.array(v,float),ends).reshape(-1,3); n=len(v)
        V=[(x,y,z0) for x,y in v]+[(x,y,z1) for x,y in v]; F=[tuple(int(q)+n for q in a) for a in t]; s=0
        for r in rings:
            k=len(r); F+=[(s+i,s+(i+1)%k,n+s+(i+1)%k,n+s+i) for i in range(k)]; s+=k
        o=mesh('x',V,F,m); bm=__import__('bmesh').new(); bm.from_mesh(o.data); __import__('bmesh').ops.recalc_face_normals(bm,faces=bm.faces); 
        __import__('bmesh').ops.dissolve_limit(bm,angle_limit=.01,verts=bm.verts,edges=bm.edges); bm.to_mesh(o.data); bm.free()
        if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=2; b.limit_method='ANGLE'
class At:                                                                       # a local frame for one prop: centre, turn, size
    def __init__(s,x,y,r,w,h): s.M=Matrix.Translation((x,y,0))@Matrix.Rotation(math.radians(r),4,'Z'); s.w,s.h=w,h
    def pt(s,x,y,z): return s.M@Vector((x,y,z))
    def cut(s,x0,y0,x1,y1,z0,z1,m,c=.08,bev=.03):                               # cut-corner block
        c=min(c,(x1-x0)*.45,(y1-y0)*.45); P=[(x0+c,y0),(x1-c,y0),(x1,y0+c),(x1,y1-c),(x1-c,y1),(x0+c,y1),(x0,y1-c),(x0,y0+c)]; return s.prism(P,z0,z1,m,bev)
    def prism(s,P,z0,z1,m,bev=.03):
        n=len(P); V=[s.pt(x,y,z0) for x,y in P]+[s.pt(x,y,z1) for x,y in P]; return mesh('p',V,[tuple(range(n,2*n)),tuple(range(n-1,-1,-1))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)],m,bev)
    def ring(s,x,y,r0,r1,z0,z1,m,n=48,bev=.03,a0=0,a1=360):
        k=n if a1-a0>=360 else n+1; an=[math.radians(a0+(a1-a0)*i/n) for i in range(k)]
        if r0<=0: return s.prism([(x+r1*math.cos(a),y+r1*math.sin(a)) for a in an],z0,z1,m,bev)
        V=[s.pt(x+r*math.cos(a),y+r*math.sin(a),z) for r,z in((r0,z0),(r1,z0),(r1,z1),(r0,z1)) for a in an]; F=[]
        for i in range(k if a1-a0>=360 else k-1):
            j=(i+1)%k
            for q in range(4): F.append((q*k+i,q*k+j,((q+1)%4)*k+j,((q+1)%4)*k+i))
        if a1-a0<360: F+=[(0,k,2*k,3*k),(k-1,4*k-1,3*k-1,2*k-1)]
        return mesh('r',V,F,m,bev)
    def tube(s,x0,y0,x1,y1,z,r,m,n=20,bev=0):                                   # a lying cylinder
        a,b=s.pt(x0,y0,z),s.pt(x1,y1,z); d=(b-a).normalized(); u=d.cross(Vector((0,0,1))).normalized(); w=Vector((0,0,1)); V=[p+(u*math.cos(t)+w*math.sin(t))*r for p in(a,b) for t in[2*math.pi*i/n for i in range(n)]]
        o=mesh('t',V,[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)],m,bev); o.data.polygons.foreach_set('use_smooth',[len(p.vertices)==4 for p in o.data.polygons]); return o
def glb(name,x,y,r,w,h,z=.02):
    if name not in cache:
        b=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=next(f for f in(G+GLB[name]+'.glb',G+GLB[name].replace('weapons/','wing_guns/')+'.glb') if os.path.exists(f))); o=[q for q in bpy.data.objects if q not in b]; bpy.context.view_layer.update(); ms=[q for q in o if q.type=='MESH' and len(q.data.vertices)>20]
        P=[q.matrix_world@Vector(c) for q in ms for c in q.bound_box]; lo=Vector([min(q[k] for q in P) for k in range(3)]); hi=Vector([max(q[k] for q in P) for k in range(3)]); cache[name]=([(q.data,q.matrix_world.copy()) for q in ms],lo,hi)
        for q in o: bpy.data.objects.remove(q)
    ms,lo,hi=cache[name]; d=hi-lo; s=min(w/d.x,h/d.y); c=(lo+hi)/2; M=Matrix.Translation((x,y,z))@Matrix.Rotation(math.radians(r),4,'Z')@Matrix.Scale(s,4)@Matrix.Translation((-c.x,-c.y,-lo.z))
    if d.z*s>1.6: M=Matrix.Translation((0,0,.02))@Matrix.Scale(1.6/(d.z*s),4,(0,0,1))@Matrix.Translation((0,0,-.02))@M
    for me,mw in ms: q=link(bpy.data.objects.new(name,me)); q.matrix_world=M@mw
sys.modules['render']=sys.modules[__name__]
from props import PROPS
def lamp(x,y,z,col,e,size=.8):
    l=bpy.data.lights.new('l','AREA'); l.energy=e; l.color=srgb(col); l.size=size; o=link(bpy.data.objects.new('l',l)); o.location=(x,y,z)
def render(card,path,scale=100,samples=48):
    global S,mats,cache; bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; mats={}; cache={}; th=L.THEME[card['deck']]; mat('sheetred',th.get('sheet',(138,46,44)),0,.9); std(); GLB['fighter'],GLB['fighter3']=th.get('fighter',('ships/fighters/HL_Imperium_Fighter_L2','ships/fighters/HL_Imperium_Fighter_L3')); rnd=random.Random(card['id']); acc=card.get('glow',th['glow'])
    mat('floor',card.get('tint',th['tint']),.35,.5,tex=card.get('floor',th['floor']),scale=card.get('fscale',th['fscale']),bump=.35,tint=1.5); mat('hull',th['hull'],.5,.55,tex=th['hulltex'],scale=10,bump=.6,tint=.62); mat('wall',th['wall'],.8,.38); mat('rim',acc,0,.4,acc,1.6); mat('walk',(150,156,166),.4,.5,tex='imperial_mech_floor.png',scale=8,bump=.35,tint=1.2)
    F=L.floor(card); card_=sbox(0,0,24,16); flip=lambda P: __import__('shapely').affinity.affine_transform(P,[1,0,0,-1,0,16]); F=flip(F)
    extrude(card_.buffer(2),-.3,0,'floor'); band=F.buffer(.42,join_style=2).intersection(card_).difference(F); extrude(card_.difference(F.buffer(.40,join_style=2)),0,1.25,'hull'); extrude(band,0,1.5,'wall',.05); extrude(F.buffer(.10,join_style=2).difference(F.buffer(.03,join_style=2)).intersection(card_),1.5,1.53,'rim')
    # structure on the hull so the space outside the room isn't bare: plates, pipes and vents
    H=card_.buffer(-.15).difference(F.buffer(.62,join_style=2))
    for _ in range(120):                                                        # vents, hatches, pipe runs and lamps, all on the plate grid
        k=rnd.choice('vvhppt'); w,h={'v':(1.5,1),'h':(1.5,1.5),'p':(rnd.choice([3,4.5,6]),1),'t':(1,1)}[k]; 
        if rnd.random()<.5: w,h=h,w
        x,y=rnd.randrange(0,int((24-w)*2)+1)/2,rnd.randrange(0,int((16-h)*2)+1)/2; b=sbox(x,y,x+w,y+h)
        if not H.contains(b): continue
        H=H.difference(b.buffer(.2)); up=w<h; a=At(x+w/2,y+h/2,90 if up else 0,max(w,h),min(w,h)); q=max(w,h)/2; e=min(w,h)/2
        if k=='v': a.cut(-q+.05,-e+.05,q-.05,e-.05,1.25,1.42,'gun',.12,.04); [a.cut(-q+.22,-e+.2+i*.17,q-.22,-e+.29+i*.17,1.42,1.45,'black',.01,0) for i in range(int((2*e-.35)/.17))]
        elif k=='h': a.cut(-q+.05,-e+.05,q-.05,e-.05,1.25,1.36,'gun',.35,.04); a.cut(-q+.24,-e+.24,q-.24,e-.24,1.36,1.46,'dark',.28,.04); a.cut(-.3,-.06,.3,.06,1.46,1.54,'steel',.04,.02)
        elif k=='p': [(a.tube(-q,z,q,z,1.42,.11,m,14),[a.cut(u-.07,z-.16,u+.07,z+.16,1.25,1.6,'black',.02,.01) for u in(-q+.3,0,q-.3)]) for z,m in((-.28,'steel'),(0,'gun'),(.28,rnd.choice(['rust','red','blue','gun'])))]
        else: a.cut(-q+.1,-e+.1,q-.1,e-.1,1.25,1.4,'dark',.2,.04); a.cut(-q+.3,-.09,q-.3,.09,1.4,1.42,'Lwhite' if rnd.random()<.6 else 'Lamber',.04,0)
    for d in L.DOORS:                                                           # the wall beside each door, and the door itself on the card's edge
        if d not in card['doors']: continue
        cx,cy,r={'N':(12,16,0),'S':(12,0,180),'E':(24,8,-90),'W':(0,8,90)}[d]; a=At(cx,cy,r,2,1); k=card['doors'][d]; c={'plain':'Lplain','Y':'Lyel','O':'Lorg','R':'Lredk','P':'Lpur','start':'Lstart'}[k]
        for n,q in(('Lyel',(255,200,0)),('Lorg',(255,96,0)),('Lredk',(255,10,10)),('Lpur',(140,20,255)),('Lplain',(190,215,240)),('Lstart',(30,255,90))): mat(n,q,0,.5,q,1.7 if n!='Lplain' else .5)
        for s in(-1,1): a.cut(min(s*1,s*1.55),-1.0,max(s*1,s*1.55),0,0,1.72,'steel',.1); a.cut(min(s*1.1,s*1.42),-.72,max(s*1.1,s*1.42),-.28,1.72,1.76,c,.05,0)
        a.cut(-1,-.42,1,0,0,.9,'dark',.02); a.cut(-.92,-.34,-.04,-.1,.9,.98,c,.05,.01); a.cut(.04,-.34,.92,-.1,.9,.98,c,.05,.01); lamp(*a.pt(0,-1.4,2.6),{'Y':(255,205,60),'O':(255,130,40),'R':(255,50,40),'P':(170,80,255),'start':(110,255,140)}.get(k,(215,232,255)),22)
    for p in card['props']:
        n,x,y,w,h=p[:5]; r=p[5] if len(p)>5 else 0; o=p[6] if len(p)>6 else {}; cx,cy=x+w/2,16-(y+h/2); a,b=(h,w) if r%180==90 else (w,h)
        if n in GLB: glb(n,cx,cy,r,a*.94,b*.94)
        else: PROPS[n](At(cx,cy,r,a,b),rnd,**o)
    for x,y,*q in card.get('lamps',[]): lamp(x,16-y,3.4,q[0] if q else th['lamp'],q[1] if len(q)>1 else 90,1.5)
    sun=bpy.data.lights.new('s','SUN'); sun.energy=1.25; sun.angle=.12; sun.color=(.86,.93,1); o=link(bpy.data.objects.new('s',sun)); o.rotation_euler=(.62,-.5,0)
    W=bpy.data.worlds.new('w'); S.world=W; W.use_nodes=True; W.node_tree.nodes['Background'].inputs[0].default_value=(.16,.2,.27,1); W.node_tree.nodes['Background'].inputs[1].default_value=.8
    c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=24; o=link(bpy.data.objects.new('c',c)); o.location=(12,8,30); S.camera=o
    R=S.render; R.engine='CYCLES'; S.cycles.samples=samples; S.cycles.use_denoising=True; S.cycles.max_bounces=4; R.resolution_x=1800; R.resolution_y=1200; R.resolution_percentage=scale; S.view_settings.view_transform='Khronos PBR Neutral'; S.view_settings.exposure=.7 if card['deck']=='ship' else .55 if card['deck']=='orion' else .4; R.image_settings.file_format='PNG'; R.image_settings.color_mode='RGB'; R.filepath=path; R.threads_mode='AUTO'
    if card.get('tile'): R.use_border=R.use_crop_to_border=True; R.border_min_x,R.border_max_x,R.border_min_y,R.border_max_y=1/3,2/3,1/4,3/4
    t=time.time(); bpy.ops.render.render(write_still=True); print('DONE',card['id'],round(time.time()-t),'s',flush=True)
if __name__=='__main__':
    ids=sys.argv[1].split(','); sc=int(sys.argv[2]) if len(sys.argv)>2 else 100; sm=int(sys.argv[3]) if len(sys.argv)>3 else 48; os.makedirs(A+'/art',exist_ok=True)
    for c in L.CARDS:
        if c['id'] in ids or ids==['all']: render(c,f"{A}/art/{c['id']}{'' if sc>=75 else '-s'}.png",sc,sm)
