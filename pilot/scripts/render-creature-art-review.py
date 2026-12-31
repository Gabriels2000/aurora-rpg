"""Studio only: render exact Babylon vertex/normal/index/colour exports."""
import bpy, json, sys
from mathutils import Vector
from pathlib import Path
args=sys.argv[sys.argv.index('--')+1:]
base=Path(args[0]);out=Path(args[1]);out.mkdir(parents=True,exist_ok=True)
s=bpy.context.scene
def aim(o,at):o.rotation_euler=(Vector(at)-o.location).to_track_quat('-Z','Y').to_euler()
def vec(a):return (a[0],-a[2],a[1])
for species in ('raposa','pirilampo'):
 for label in ('before','after'):
  bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
  data=json.loads((base/f'aurora-creature-{species}-{label}.json').read_text())
  p=data['positions'];n=data['normals'];c=data['colors'];ix=data['indices']
  verts=[vec(p[i:i+3]) for i in range(0,len(p),3)]
  faces=[(ix[i],ix[i+2],ix[i+1]) for i in range(0,len(ix),3)]
  mesh=bpy.data.meshes.new('Exact Babylon triangles');mesh.from_pydata(verts,[],faces);mesh.update()
  obj=bpy.data.objects.new(species,mesh);s.collection.objects.link(obj)
  cols=mesh.color_attributes.new(name='Paint',type='FLOAT_COLOR',domain='POINT')
  for j,col in enumerate(cols.data):col.color=tuple(c[j*4:j*4+4])
  for poly in mesh.polygons:poly.use_smooth=True
  mesh.normals_split_custom_set_from_vertices([vec(n[i:i+3]) for i in range(0,len(n),3)])
  mat=bpy.data.materials.new('Original vertex paint');mat.use_nodes=True
  bsdf=mat.node_tree.nodes.get('Principled BSDF');attr=mat.node_tree.nodes.new('ShaderNodeVertexColor');attr.layer_name='Paint'
  mat.node_tree.links.new(attr.outputs['Color'],bsdf.inputs['Base Color']);bsdf.inputs['Roughness'].default_value=.73
  mesh.materials.append(mat)
  target=(0,.12,.5) if species=='raposa' else (0,-.12,.92)
  cam=bpy.data.objects.new('Review camera',bpy.data.cameras.new('Review camera'));s.collection.objects.link(cam)
  cam.location=(2.8,-3.6,1.65) if species=='raposa' else (1.35,-3.8,2.05)
  aim(cam,target);cam.data.type='ORTHO';cam.data.ortho_scale=2.45 if species=='raposa' else 1.8;s.camera=cam
  for name,pos,color,power,size in [('Key',(-2,-3,4),(1,.88,.70),200,2.5),('Fill',(3,-1,2),(.75,.86,1),120,2.3),('Rim',(0,3,3),(.65,.85,1),130,2)]:
   light=bpy.data.lights.new(name,'AREA');light.color=color;light.energy=power;light.shape='DISK';light.size=size
   o=bpy.data.objects.new(name,light);s.collection.objects.link(o);o.location=pos;aim(o,target)
  s.world.color=(.10,.12,.15);s.render.engine='CYCLES';s.cycles.samples=16;s.cycles.use_denoising=False
  s.render.resolution_x=640;s.render.resolution_y=480;s.render.resolution_percentage=100;s.view_settings.view_transform='AgX'
  s.render.image_settings.file_format='PNG';s.render.filepath=str(out/f'{species}-{label}.png')
  bpy.ops.render.render(write_still=True)
