"""Blender 4.3, run from pilot with blender -b -t 2 -P art/creatures/sculpt.py.
Original Aurora study assets, dimensions in metres. Z up, face toward -Y.
Exported clips are visual cues only. Gameplay owns timing, paths and damage.
"""
import bpy as b, math, pathlib
from mathutils import Vector
out=pathlib.Path(__file__).resolve().parents[2] / 'public' / 'assets' / 'creatures'
out.mkdir(parents=True,exist_ok=True)
pi=math.pi
b.ops.wm.read_factory_settings(use_empty=True)
scene=b.context.scene
scene.render.fps=24
scene.frame_start=1
scene.frame_end=49
palette={}
for key,hexcode in dict(slate='36485d',obsidian='171c37',lilac='935ebc',ice='74cfdc',brass='cd903e',lime='a3ce61',moss='396b47',bark='84482e',pearl='efe0c9',ember='ffb347',mist='87a1cc').items():
 m=b.data.materials.new(key);m.use_nodes=True
 c=[(int(hexcode[i:i+2],16)/255)**2.2 for i in (0,2,4)]+[1]
 node=m.node_tree.nodes.get('Principled BSDF')
 node.inputs['Base Color'].default_value=c
 node.inputs['Roughness'].default_value=.34 if key in ('ice','brass','ember') else .78
 if key=='brass':node.inputs['Metallic'].default_value=.52
 if key in ('ice','ember','lime'):
  node.inputs['Emission Color'].default_value=c;node.inputs['Emission Strength'].default_value=.38
 m.diffuse_color=c;palette[key]=m

def piece(kind,c,p,size,rot=(0,0,0),parent=None):
 if kind=='ring':b.ops.mesh.primitive_torus_add(major_segments=24,minor_segments=5,major_radius=1,minor_radius=.047)
 elif kind=='gem':b.ops.mesh.primitive_cone_add(vertices=6,radius1=1,radius2=.025,depth=2)
 elif kind=='block':b.ops.mesh.primitive_cube_add(size=2)
 else:b.ops.mesh.primitive_ico_sphere_add(subdivisions=2 if kind=='round' else 1,radius=1)
 o=b.context.object;o.name=key+'_'+kind+'_'+c;o.parent=parent or root;o.location=p;o.scale=size;o.rotation_euler=rot
 o.data.materials.append(palette[c])
 return o

def pivot(name,p,parent=None):
 o=b.data.objects.new(name,None);scene.collection.objects.link(o);o.parent=parent;o.location=p
 return o

def loop(o,attr,axis,delta):
 vec=getattr(o,attr);base=vec[axis]
 for frame,s in [(1,0),(13,1),(25,0),(37,-1),(49,0)]:
  vec[axis]=base+delta*s;o.keyframe_insert(data_path=attr,index=axis,frame=frame)
 o.animation_data.action.name=key+'_'+o.name+'_cycle'

def twig(a,z,r,c,parent):
 d=Vector(z)-Vector(a)
 o=piece('gem',c,(Vector(a)+Vector(z))/2,(r,r,d.length/2),parent=parent)
 o.rotation_euler=d.to_track_quat('Z','Y').to_euler()

for key in ['coelho-de-cristal','vigia-de-ardosia','breuasa','raiz-errante','orbe-do-abismo']:
 scene.frame_set(1)
 root=pivot(key,(0,0,0))
 if key=='coelho-de-cristal':
  piece('round','mist',(0,.04,.26),(.225,.34,.225))
  piece('round','pearl',(0,-.224,.42),(.21,.18,.192))
  piece('facet','ice',(0,.345,.314),(.125,.135,.144))
  piece('facet','lilac',(0,-.41,.392),(.043,.025,.03))
  for s in [-1,1]:
   ear=pivot('ear',(s*.077,-.21,.532),root);ear.rotation_euler.y=s*.29
   piece('gem','ice',(0,0,.209),(.086,.061,.236),parent=ear)
   piece('gem','lilac',(0,-.038,.164),(.048,.027,.17),parent=ear)
   loop(ear,'rotation_euler',1,s*.14)
   piece('round','obsidian',(s*.097,-.373,.45),(.037,.024,.044))
   piece('facet','ice',(s*.101,-.395,.467),(.012,.009,.013))
   piece('round','mist',(s*.16,.113,.18),(.129,.177,.174))
   for y in [-.18,.084]:piece('round','pearl',(s*.135,y,.064),(.076,.131,.061))
   for j in range(3):piece('gem','ice',(s*.085,.08+j*.08,.47-j*.032),(.069,.085,.132-j*.015),(0,s*.48,0))
  for f,h in [(1,0),(14,0),(21,.21),(28,0),(49,0)]:
   root.location.z=h;root.keyframe_insert(data_path='location',index=2,frame=f)
 elif key=='vigia-de-ardosia':
  piece('facet','slate',(0,0,1.19),(.62,.364,.643))
  piece('block','obsidian',(0,0,1.842),(.285,.26,.249))
  piece('block','ember',(0,-.269,1.86),(.205,.02,.034))
  piece('ring','brass',(0,-.348,1.29),(.19,)*3,(pi/2,0,0))
  piece('facet','ice',(0,-.351,1.29),(.107,.065,.158))
  for s in [-1,1]:
   piece('block','slate',(s*.243,0,.443),(.17,.201,.316))
   piece('block','obsidian',(s*.261,-.08,.135),(.23,.326,.132))
   arm=pivot('gauntlet',(s*.617,0,1.52),root)
   for j in range(4):piece('facet','slate' if j!=2 else 'brass',(s*.04*j,-.026*j,-.21*j),(.295,.30,.27 if j!=2 else .12),parent=arm)
   loop(arm,'rotation_euler',0,.55)
   for j in range(3):piece('block','brass',(s*(.1+j*.055),-.27,1.74),(.012,.021,.049))
 elif key=='breuasa':
  piece('round','obsidian',(0,0,0),(.159,.189,.333))
  piece('facet','lilac',(0,-.138,.103),(.183,.115,.171))
  for s in [-1,1]:
   piece('gem','obsidian',(s*.113,-.087,.287),(.069,.047,.176),(0,s*.31,0))
   piece('facet','ember',(s*.075,-.247,.118),(.055,.021,.027))
   wing=pivot('sail',(s*.104,0,.063),root)
   for j in range(5):
    x=s*(.213+.139*j);z=.239+.063*j
    twig((0,0,0),(x,-.017,z),.043,'mist',wing)
    piece('gem','lilac' if j%2 else 'obsidian',(x*.85,0,z-.26),(.164,.052,.325),(.03,s*.37,0),wing)
   loop(wing,'rotation_euler',1,s*.59)
  loop(root,'location',2,.112)
 elif key=='raiz-errante':
  piece('facet','bark',(0,0,.55),(.277,.222,.36))
  for i in range(7):
   a=i*2*pi/7
   stem=pivot('tendril',(0,0,.37),root);stem.rotation_euler.z=a
   twig((0,0,0),(.56,0,-.31),.126,'bark',stem)
   twig((.337,0,-.196),(.585,.122,-.30),.057,'moss',stem)
   loop(stem,'rotation_euler',2,.16*(-1)**i)
   piece('facet','moss' if i%2 else 'lime',(.166*math.cos(a),.166*math.sin(a),.917),(.106,.066,.319),(0,.61,a))
  for s in [-1,1]:piece('facet','lime',(s*.084,-.201,.586),(.041,.031,.048))
 elif key=='orbe-do-abismo':
  piece('round','obsidian',(0,0,0),(.277,)*3)
  for j in range(3):
   frame=pivot('orbit',(0,0,0),root);frame.rotation_euler.x=pi*.27*j
   r=.347+.094*j
   piece('ring',['ice','lilac','brass'][j],(0,0,0),(r,)*3,parent=frame)
   for a in [0,pi*.5,pi,pi*1.5]:piece('facet','ember',(r*math.cos(a),r*math.sin(a),0),(.043,.043,.07),parent=frame)
   loop(frame,'rotation_euler',1,.93)
  piece('facet','ice',(0,-.266,0),(.057,.044,.17))
 b.ops.object.select_all(action='DESELECT');root.select_set(True)
 for o in root.children_recursive:o.select_set(True)
 b.context.view_layer.objects.active=root
 b.ops.export_scene.gltf(filepath=str(out/(key+'.glb')),use_selection=True,export_format='GLB',export_animation_mode='ACTIVE_ACTIONS',export_force_sampling=True)
 root.location.x=3*len([o for o in scene.objects if o.parent is None])
scene.frame_set(1)
