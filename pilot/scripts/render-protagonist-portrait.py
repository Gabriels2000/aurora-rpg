"""Render a local ID portrait from the exact shipped protagonist GLB.
Run: blender -b -t 2 --python scripts/render-protagonist-portrait.py
No new model, animation, network resource or runtime render pass."""
import bpy
from pathlib import Path
from mathutils import Vector
root=Path(__file__).resolve().parent.parent
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
bpy.ops.import_scene.gltf(filepath=str(root/'public/assets/aurora_protagonist_rig.glb'))
scene=bpy.context.scene
def aim(o,at):
    o.rotation_euler=(Vector(at)-o.location).to_track_quat('-Z','Y').to_euler()
cam=bpy.data.objects.new('Portrait camera',bpy.data.cameras.new('Portrait camera'));scene.collection.objects.link(cam);cam.location=(0,-5,1.80);aim(cam,(0,0,1.75));cam.data.type='ORTHO';cam.data.ortho_scale=1.48;scene.camera=cam
def area(name,pos,color,power,size):
    light=bpy.data.lights.new(name,'AREA');light.color=color;light.energy=power;light.shape='DISK';light.size=size
    obj=bpy.data.objects.new(name,light);scene.collection.objects.link(obj);obj.location=pos;aim(obj,(0,0,1.8))
area('Warm key',(-2.6,-3.8,4.5),(1,.86,.65),240,3.4)
area('Soft fill',(2.3,-3,2.6),(.65,.84,1),135,3)
area('Rim',(1.3,2,3.2),(.7,.82,1),190,2.4)
scene.world.color=(.10,.17,.19)
scene.render.engine='CYCLES';scene.cycles.samples=48;scene.cycles.use_denoising=False
scene.render.resolution_x=240;scene.render.resolution_y=320;scene.render.resolution_percentage=100
scene.render.film_transparent=True
scene.render.image_settings.file_format='PNG';scene.render.filepath=str(root/'public/assets/aurora_protagonist_portrait.png')
scene.view_settings.view_transform='AgX'
bpy.ops.render.render(write_still=True)
