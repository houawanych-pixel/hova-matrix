import bpy,sys,os,math
from mathutils import Vector
A='/home/claude/houawanych-pixel/homelancer-digital/assets/'; J=[]
for f in('imperium','unity','orion'):
    for k in('frigate','destroyer','cruiser','capital'): J.append((f'{f}-{k}',f'ships/fleet/{f}_fleet_{k}.glb'))
    J.append((f'{f}-carrier',f'ships/fleet/{f}_fleet_resupply.glb'))
J+=[('st-customs','stations3d/st3d_veranthos_customs.glb'),('st-senate','stations3d/st3d_veranthos_senate.glb'),('st-fleethq','stations3d/st3d_veranthos_fleethq.glb'),('st-summit','stations3d/st3d_veranthos_summit.glb'),('st-libcap','stations3d/HL_Station_Liberator_Capital_retopo.glb'),('st-libmil','stations3d/HL_Station_Liberator_Military_retopo.glb'),('st-unitytrade','stations3d/HL_Station_Unity_Trade_retopo.glb'),('st-unitymil','stations3d/HL_Station_Unity_Military_retopo.glb'),('st-unitycap','stations3d/HL_Station_Unity_Capital_retopo.glb'),
 ('fc-crystal','bases3d/HL_Base_Elyza_CrystalCourt.glb'),('fc-elcc','buildings3d/HL_Elyza_CommandCenter_v01_retopo.glb'),('fc-elhg','buildings3d/HL_Elyza_Hangar_v01_retopo.glb'),('fc-dome','bases3d/HL_Base_Unity_ResearchDome.glb'),('fc-capitol','bases3d/HL_Base_Unity_Capitol.glb'),('fc-unhg','bases3d/HL_Base_Unity_Hangar.glb'),('fc-uncc','buildings3d/HL_Unity_CommandCenter_v01_retopo.glb'),('fc-ring','bases3d/HL_Base_Orion_RingSpire.glb'),('fc-bastion','bases3d/HL_Base_Imperium_Bastion.glb')]
only=sys.argv[1:]
for n,p in J:
    if only and n not in only: continue
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=A+p); S=bpy.context.scene
    O=[o for o in S.objects if o.type=='MESH']; C=[o.matrix_world@Vector(c) for o in O for c in o.bound_box]; lo=Vector(map(min,*C)); hi=Vector(map(max,*C)); mid=(lo+hi)/2; sz=max(hi.x-lo.x,hi.y-lo.y)*1.04
    cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=sz; cam.clip_end=1e5; cam.clip_start=.001; co=bpy.data.objects.new('c',cam); S.collection.objects.link(co); co.location=(mid.x,mid.y,hi.z+1+sz); S.camera=co
    r=S.render; r.engine='CYCLES'; S.cycles.samples=4; S.cycles.use_denoising=False; r.resolution_x=r.resolution_y=1400; r.film_transparent=True; S.view_settings.view_transform='Raw'; r.image_settings.color_mode='RGBA'; r.image_settings.color_depth='16'
    base={m:m for m in bpy.data.materials}; tex={}
    for m in bpy.data.materials:
        t=None
        if m.use_nodes:
            for l in m.node_tree.links:
                if l.to_socket.name=='Base Color' and l.from_node.type in('TEX_IMAGE','MIX','MIX_RGB'): t=l.from_node
        tex[m]=t
    for w in('nrm','z','col'):
        for m in list(bpy.data.materials):
            m.use_nodes=True; N=m.node_tree.nodes; K=m.node_tree.links; out=next((q for q in N if q.type=='OUTPUT_MATERIAL'),None) or N.new('ShaderNodeOutputMaterial'); e=N.new('ShaderNodeEmission'); K.new(e.outputs[0],out.inputs[0]); g=N.new('ShaderNodeNewGeometry')
            if w=='nrm': v=N.new('ShaderNodeVectorMath'); v.operation='MULTIPLY_ADD'; v.inputs[1].default_value=(.5,.5,.5); v.inputs[2].default_value=(.5,.5,.5); K.new(g.outputs['True Normal'],v.inputs[0]); K.new(v.outputs[0],e.inputs[0])
            elif w=='z': v=N.new('ShaderNodeSeparateXYZ'); q=N.new('ShaderNodeMapRange'); q.inputs[1].default_value=lo.z; q.inputs[2].default_value=hi.z; K.new(g.outputs['Position'],v.inputs[0]); K.new(v.outputs[2],q.inputs[0]); K.new(q.outputs[0],e.inputs[0])
            elif tex[m]: K.new(tex[m].outputs[0],e.inputs[0])
        r.filepath=f'/tmp/sil/{n}-{w}.png'; bpy.ops.render.render(write_still=True)
    print('DONE',n,[round(v,2) for v in hi-lo],flush=True)
