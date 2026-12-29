# The Bio Weapon: our own alien, sculpted from swept muscle shapes, fused, wrinkled and rendered. python3 creature.py <out.png> <samples> <size>
import bpy,math,sys,random,os
FM=int(os.environ.get('BIO_FORM','1')); GL={1:(.1,.9,.3),2:(1,.42,.04),3:(1,.05,.03)}[FM]; EY={1:(.6,1,.3),2:(1,.7,.15),3:(1,.2,.1)}[FM]   # it changes when it gets away (owner, Dec 29, 2026): green, then orange with twice the spikes, then red with four great arms
from mathutils import Vector,Matrix,noise
OUT,SM,SZ=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene
def spline(P,n):                                                                # Catmull-Rom through (x,y,z,r)
    P=[P[0]]+P+[P[-1]]; o=[]
    for i in range(1,len(P)-2):
        for k in range(n):
            t=k/n; a,b,c,d=P[i-1:i+3]; o.append([.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t**3) for j in range(4)])
    return o+[list(P[-2])]
def sweep(P,n=8,seg=20,flat=1.0,V=None,F=None):
    Q=spline([list(p) for p in P],n); V=V if V is not None else []; F=F if F is not None else []; b=len(V); up=Vector((0,0,1))
    for i,q in enumerate(Q):
        a=Vector(Q[max(0,i-1)][:3]); c=Vector(Q[min(len(Q)-1,i+1)][:3]); t=(c-a).normalized(); s=t.cross(up)
        if s.length<.1: s=t.cross(Vector((0,1,0)))
        s.normalize(); u=s.cross(t).normalized()
        for k in range(seg): w=2*math.pi*k/seg; V.append(Vector(q[:3])+s*math.cos(w)*max(.002,q[3])*flat+u*math.sin(w)*max(.002,q[3]))
    m=len(Q)
    for i in range(m-1):
        for k in range(seg): k2=(k+1)%seg; F.append((b+i*seg+k,b+i*seg+k2,b+(i+1)*seg+k2,b+(i+1)*seg+k))
    F.append(tuple(b+k for k in reversed(range(seg)))); F.append(tuple(b+(m-1)*seg+k for k in range(seg))); return V,F
def obj(n,V,F,mat):
    me=bpy.data.meshes.new(n); me.from_pydata([tuple(v) for v in V],[],F); me.update(); o=bpy.data.objects.new(n,me); S.collection.objects.link(o); me.materials.append(mat)
    for p in me.polygons: p.use_smooth=True
    return o
def mat(n,c,r,m=0,em=None,sub=0,bump=0):
    a=bpy.data.materials.new(n); a.use_nodes=True; N=a.node_tree; b=N.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=m; b.inputs['Coat Weight'].default_value=.3 if not em else 0; b.inputs['Coat Roughness'].default_value=.12
    if em: b.inputs['Emission Color'].default_value=(*em[0],1); b.inputs['Emission Strength'].default_value=em[1]
    if bump:
        L=N.links; t=N.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=9; t.inputs['Detail'].default_value=8; v=N.nodes.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=22; g=N.nodes.new('ShaderNodeMath'); g.operation='MULTIPLY_ADD'; g.inputs[1].default_value=.7; L.new(v.outputs['Distance'],g.inputs[0]); L.new(t.outputs['Fac'],g.inputs[2]); u=N.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value=bump; u.inputs['Distance'].default_value=.035; L.new(g.outputs[0],u.inputs['Height']); L.new(u.outputs[0],b.inputs['Normal'])
        q=N.nodes.new('ShaderNodeValToRGB'); q.color_ramp.elements[0].position=.38; q.color_ramp.elements[0].color=(c[0]*.25,c[1]*.25,c[2]*.3,1); q.color_ramp.elements[1].position=.68; q.color_ramp.elements[1].color=(c[0]*1.9,c[1]*1.7,c[2]*1.6,1); L.new(t.outputs['Fac'],q.inputs[0]); L.new(q.outputs[0],b.inputs['Base Color'])
    return a
skin=mat('skin',{1:(.075,.05,.095),2:(.10,.05,.035),3:(.11,.018,.022)}[FM],.36,bump=.9); bone=mat('bone',(.42,.34,.26),.38,bump=.35); claw=mat('claw',(.05,.04,.045),.2,.1); glow=mat('glow',GL,.3,em=((.08,1,.22) if FM==1 else GL,2.6 if FM==1 else 4)); eye=mat('eye',EY,.2,em=((.35,1,.08) if FM==1 else GL,5)); gum=mat('gum',(.30,.03,.07),.2,bump=.4)
V,F=[],[]; add=lambda P,n=8,flat=1.0: sweep(P,n,20,flat,V,F)
# facing -Y, a little to its left. Spine from the tail to the neck, shoulders high, belly pulled in
add([(1.4,4.6,.5,.03),(2.1,3.9,.35,.10),(1.9,3.0,.7,.17),(1.0,2.4,1.4,.26),(.35,1.8,2.0,.42),(.05,1.1,2.35,.60),(0,.3,2.55,.62),(0,-.5,2.95,.92),(0,-1.1,3.0,.72),(0,-1.65,2.75,.48),(0,-2.1,2.5,.42)],10)
for s in(-1,1):
    add([(s*.25,1.4,2.2,.5),(s*.95,1.0,1.9,.42),(s*1.25,.35,1.35,.30),(s*1.2,1.25,.8,.17),(s*1.2,1.0,.28,.14),(s*1.25,.45,.12,.17)])                      # back leg
    add([(s*.2,-.55,3.1,.6),(s*1.05,-.75,3.15,.52),(s*1.65,-.55,2.55,.34),(s*1.85,-.75,1.75,.25),(s*1.75,-1.35,1.05,.27),(s*1.65,-1.75,.42,.17),(s*1.65,-2.0,.16,.2)])   # great front arm
    add([(s*.25,-.9,2.5,.34),(s*.75,-1.35,2.05,.2),(s*.95,-1.75,1.75,.14),(s*.7,-2.2,1.75,.13),(s*.5,-2.45,1.7,.12)])                                        # small grasping arm
    for i in range(5): y=-.75+i*.36; add([(s*.1,y,3.05-.1*i,.10),(s*.68,y-.05,2.75-.09*i,.12),(s*.72,y-.12,2.25-.02*i,.11),(s*.25,y-.12,1.95+.06*i,.07)],6)   # ribs
    add([(s*.12,-2.15,2.85,.30),(s*.32,-2.6,2.62,.24),(s*.36,-2.95,2.45,.17),(s*.24,-3.22,2.32,.12)])                                                            # brow, snout side
    add([(s*.3,-2.0,2.35,.24),(s*.46,-2.4,2.02,.17),(s*.44,-2.85,1.74,.13),(s*.30,-3.12,1.62,.09)])                                                             # split jaw
    add([(s*.4,-2.0,2.95,.2),(s*.72,-1.65,3.2,.15),(s*.95,-1.2,3.55,.09),(s*1.02,-.8,3.95,.02)])                                                              # swept horn crest
if FM>2:
    for s in(-1,1): add([(s*.2,.1,3.3,.55),(s*1.2,.25,3.95,.46),(s*2.1,-.1,3.9,.3),(s*2.65,-.95,3.3,.22),(s*2.6,-1.75,2.6,.24),(s*2.5,-2.15,2.15,.15)])   # the second pair of great arms, raised
if FM>1:
    for s in(-1,1): add([(s*.3,-.6,3.2,.7),(s*.9,-.4,3.45,.5),(s*1.35,-.3,3.3,.3)])                                          # heavier shoulders
add([(0,-1.9,2.9,.42),(0,-2.4,2.82,.32),(0,-2.95,2.52,.21),(0,-3.28,2.34,.12)])
def toes(cx,cy,cz,s,n,l,r,fan,turn=0):
    for i in range(n):
        a=math.radians(-90+turn+(i-(n-1)/2)*fan); dx,dy=math.cos(a),math.sin(a); add([(cx,cy,cz,r*1.1),(cx+dx*l*.5,cy+dy*l*.5,cz+.13,r),(cx+dx*l,cy+dy*l,cz-.02,r*.75)],6); K.append((cx+dx*l*.92,cy+dy*l*.92,cz,dx,dy,l))
K=[]
for s in(-1,1): toes(s*1.65,-2.0,.16,s,4,.5,.1,30,s*8); toes(s*1.25,.45,.12,s,3,.42,.1,32,s*10)
b=obj('body',V,F,skin); bpy.context.view_layer.objects.active=b; b.select_set(True)
m=b.modifiers.new('r','REMESH'); m.mode='VOXEL'; m.voxel_size=.026; m.use_smooth_shade=True; m=b.modifiers.new('s','SMOOTH'); m.factor=.6; m.iterations=9
for i,(sc,st) in enumerate(((.42,.10),(.13,.035))):
    t=bpy.data.textures.new(f't{i}','CLOUDS'); t.noise_scale=sc; t.noise_type='HARD_NOISE'; d=b.modifiers.new(f'd{i}','DISPLACE'); d.texture=t; d.strength=st; d.mid_level=.5
b.modifiers.new('e','SMOOTH').iterations=3
bpy.context.view_layer.update(); me=bpy.data.meshes.new_from_object(b.evaluated_get(bpy.context.evaluated_depsgraph_get())); b.modifiers.clear(); b.data=me; me.shade_smooth(); print('FACES',len(me.polygons),me.materials[:])
def horns(L,mt,seg=12):
    v,f=[],[]
    for P in L: sweep(P,8,seg,1,v,f)
    obj('h',v,f,mt).data.polygons.foreach_set('use_smooth',[True]*len(f))
L=[]
for x,y,z,dx,dy,l in K: L.append([(x,y,z+.02,.075),(x+dx*.16,y+dy*.16,z+.1,.06),(x+dx*.34,y+dy*.34,z+.02,.03),(x+dx*.42,y+dy*.42,z-.12,.004)])
for s in(-1,1):
    for i in range(3): L.append([(s*(.5-.09*i),-2.42,1.72,.05),(s*(.48-.12*i),-2.62,1.7,.035),(s*(.42-.12*i),-2.78,1.6,.004)])
horns(L,claw)
L=[]
for i in range(11):                                                             # the ridge down its back
    t=i/10; y=-1.25+t*3.3; z=[3.62,3.78,3.82,3.55,3.25,3.1,3.0,2.92,2.75,2.45,2.1][i]; h=(.85,1.05,1.1,.95,.8,.72,.65,.55,.45,.35,.25)[i]*(1,1.35,1.5)[FM-1]
    for s in(-1,1): x=s*(.16+.1*math.sin(t*3)); L.append([(x,y,z-.25,.12),(x+s*.1,y+.12,z+h*.35,.09),(x+s*.16,y+.42,z+h*.75,.045),(x+s*.12,y+.8,z+h,.004)])
for s in(-1,1): L.append([(s*1.35,-.55,3.35,.13),(s*1.7,-.3,3.75,.09),(s*1.85,.15,4.05,.004)]); L.append([(s*1.95,-.6,1.85,.09),(s*2.2,-.25,1.95,.06),(s*2.35,.15,2.2,.004)])
if FM>1:
    for s in(-1,1):
        for i in range(5): y=-1.0+i*.42; L.append([(s*(.62+.05*i),y,3.45-.16*i,.13),(s*(.95+.05*i),y+.15,3.95-.14*i,.085),(s*(1.2+.05*i),y+.5,4.45-.2*i,.004)])   # a second row of spikes
        L.append([(s*.55,-1.95,3.05,.12),(s*.85,-2.25,3.45,.08),(s*.8,-2.75,3.85,.004)])                                        # horns
if FM>2:
    for s in(-1,1):
        for k in range(4): a=-.55+k*.36; L.append([(s*2.5+a*.25,-2.15,2.1,.075),(s*2.5+a*.75,-2.55,1.85,.055),(s*2.5+a*.95,-2.75,1.4,.004)])       # claws on the raised arms
        L.append([(s*2.1,-.0,4.1,.12),(s*2.4,.25,4.5,.08),(s*2.5,.7,4.85,.004)])
horns(L,bone)
L=[]
for s in(-1,1):
    for i in range(7): t=i/6; x,y,z=s*(.34-.12*t),-2.55-.7*t,2.42-.2*t; q=.2+.12*math.sin(i*2.1); L.append([(x,y,z,.035),(x+s*.02,y-.03,z-q*.6,.026),(x-s*.01,y+.01,z-q,.003)])
    for i in range(6): t=i/5; x,y,z=s*(.45-.13*t),-2.42-.66*t,2.05-.33*t; q=.17+.09*math.sin(i*1.7+1); L.append([(x,y,z,.032),(x-s*.03,y-.03,z+q*.6,.022),(x-s*.05,y,z+q,.003)])
horns(L,bone,10)
v,f=[],[]; sweep([(0,-1.9,2.42,.3),(0,-2.4,2.22,.24),(0,-2.85,2.06,.1)],8,20,1.1,v,f); obj('gum',v,f,gum)
v,f=[],[]; sweep([(0,-2.1,2.1,.13),(.02,-2.7,1.98,.1),(.1,-3.15,1.75,.075),(.28,-3.4,1.45,.05),(.5,-3.45,1.3,.01)],8,14,1.5,v,f); obj('tongue',v,f,gum)
def ball(x,y,z,r,mt):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=(x,y,z),segments=20,ring_count=12); o=bpy.context.object; o.data.materials.append(mt); [setattr(p,'use_smooth',True) for p in o.data.polygons]
for s in(-1,1): ball(s*.385,-2.62,2.80,.075,eye); ball(s*.43,-2.38,2.93,.055,eye); ball(s*.33,-2.84,2.66,.045,eye)
v,f=[],[]                                                                       # tank fluid still glowing under the skin
for s in(-1,1):
    for i in range(4): y=-.57+i*.36; sweep([(s*.74,y-.02,2.72-.09*i,.012),(s*.84,y-.05,2.5-.07*i,.028),(s*.80,y-.08,2.28-.03*i,.012)],6,8,1,v,f)
    sweep([(s*1.42,-1.0,3.1,.008),(s*1.72,-.93,2.75,.02),(s*1.83,-.86,2.5,.016),(s*1.98,-.80,2.2,.02),(s*2.0,-.92,1.85,.014),(s*1.96,-1.25,1.35,.006)],8,8,1,v,f)
obj('veins',v,f,glow)
# light: a cold rim, a green tank glow from below, very little from the front
def lamp(p,c,e,s,t=(0,-.8,2)):
    l=bpy.data.lights.new('l','AREA'); l.energy=e; l.color=c; l.size=s; o=bpy.data.objects.new('l',l); S.collection.objects.link(o); o.location=p; o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler()
lamp((-5,3.5,6),(.45,.75,1),1500,2); lamp((5,3,5),(.2,1,.45) if FM==1 else GL,1500,2); lamp((-3.4,-6,1.1),(.3,1,.5) if FM==1 else EY,260,2); lamp((2.6,-6.5,6),(1,.9,.85),620,2.5)
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.03,.05,.07,1)
cam=bpy.data.cameras.new('c'); cam.lens=(62,58,50)[FM-1]; o=bpy.data.objects.new('c',cam); S.collection.objects.link(o); o.location=(-4.6,-10.6,2.5); o.rotation_euler=(Vector((.12,-.6,2.12))-o.location).to_track_quat('-Z','Y').to_euler(); S.camera=o
r=S.render; r.engine='CYCLES'; S.cycles.samples=SM; S.cycles.use_denoising=True; r.film_transparent=True; r.resolution_x=r.resolution_y=SZ; r.image_settings.color_mode='RGBA'; S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'; S.view_settings.exposure=.5; r.filepath=OUT; bpy.ops.render.render(write_still=True)
