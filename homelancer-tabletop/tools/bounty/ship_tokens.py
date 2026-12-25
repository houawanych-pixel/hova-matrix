# Top-down ship tokens, nose up, from the game's fighter models. python3 top.py <out folder>
import bpy,sys,math; from mathutils import Vector
G='/home/claude/houawanych-pixel/homelancer-digital/assets/ships/fighters/HL_%s_Fighter_L%d.glb'
for f in('Unity','Imperium','Orion'):
    for l in(2,3):
        bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; bpy.ops.import_scene.gltf(filepath=G%(f,l)); bpy.context.view_layer.update()
        P=[o.matrix_world@Vector(c) for o in bpy.data.objects if o.type=='MESH' for c in o.bound_box]; lo=[min(p[k] for p in P) for k in range(3)]; hi=[max(p[k] for p in P) for k in range(3)]; m=max(hi[0]-lo[0],hi[1]-lo[1])*1.04
        c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=m; o=bpy.data.objects.new('c',c); S.collection.objects.link(o); o.location=((lo[0]+hi[0])/2,(lo[1]+hi[1])/2,hi[2]+m); c.clip_end=m*5+hi[2]-lo[2]; S.camera=o
        for rot,e in(((.5,-.4,0),4),((-.6,.5,0),1.6)): s=bpy.data.lights.new('s','SUN'); s.energy=e; s.angle=.2; q=bpy.data.objects.new('s',s); q.rotation_euler=rot; S.collection.objects.link(q)
        W=bpy.data.worlds.new('w'); S.world=W; W.use_nodes=True; W.node_tree.nodes['Background'].inputs[0].default_value=(.5,.6,.8,1); W.node_tree.nodes['Background'].inputs[1].default_value=.7
        R=S.render; R.engine='CYCLES'; S.cycles.samples=24; S.cycles.use_denoising=True; R.film_transparent=True; R.resolution_x=R.resolution_y=320; S.view_settings.view_transform='Khronos PBR Neutral'; R.image_settings.color_mode='RGBA'; R.filepath=f'{sys.argv[1]}/{f.lower()}-{l}.png'; bpy.ops.render.render(write_still=True)
