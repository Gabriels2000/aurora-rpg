"""Actual Blender render, isolated from game; identical camera and light per pair."""
import bpy,sys
from pathlib import Path
from mathutils import Vector
args=sys.argv[sys.argv.index('--')+1:]
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
bpy.ops.import_scene.gltf(filepath=args[0])
s=bpy.context.scene
def aim(o,at):o.rotation_euler=(Vector(at)-o.location).to_track_quat('-Z','Y').to_euler()
for name,pos,col,power,size in [('Key',(-2.6,-3.8,4.5),(1,.86,.65),260,3.4),('Fill',(2.3,-3,2.6),(.65,.84,1),145,3),('Rim',(1.3,2,3.2),(.7,.82,1),210,2.4)]:
    light=bpy.data.lights.new(name,'AREA');light.color=col;light.energy=power;light.size=size
    obj=bpy.data.objects.new(name,light);s.collection.objects.link(obj);obj.location=pos;aim(obj,(0,0,1.15))
s.world.color=(.1,.17,.19)
cam=bpy.data.objects.new('Audit camera',bpy.data.cameras.new('Audit camera'));s.collection.objects.link(cam);cam.data.type='ORTHO';cam.data.ortho_scale=2.6;s.camera=cam
s.render.engine='CYCLES';s.cycles.samples=24;s.cycles.use_denoising=False;s.render.resolution_x=640;s.render.resolution_y=640;s.render.resolution_percentage=100
s.view_settings.view_transform='AgX';s.render.film_transparent=False
s.render.image_settings.file_format='PNG'
for label,pos in [('front',(0,-5,1.45)),('threequarter',(3,-5,1.45))]:
    cam.location=pos;aim(cam,(0,0,1.15));s.render.filepath=args[1]+'-'+label+'.png'
    bpy.ops.render.render(write_still=True)
