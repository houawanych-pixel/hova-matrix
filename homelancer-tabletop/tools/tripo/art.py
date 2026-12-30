import sys;sys.path.insert(0,'/tmp/tri');from lib import *
from PIL import ImageFilter
def go(name,out,d=(1,.38,.42),res=(1400,800),post=None,roll=None):
    reset();bpy.ops.import_scene.gltf(filepath=f'/tmp/tri/out/{name}.glb')
    for m in bpy.data.materials:
        b=m.node_tree.nodes.get('Principled BSDF')
        if b:b.inputs['Metallic'].default_value=.15;b.inputs['Roughness'].default_value=.45
    if post:post()
    s=bpy.context.scene
    import lib;render(out,d,res=res)
    s.cycles.samples=48;s.render.filepath=out;bpy.ops.render.render(write_still=True)
if __name__=='__main__':
    for f in sys.argv[1:]:go(f,f'/tmp/tri/art_{f}.png')
