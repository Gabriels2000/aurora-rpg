"""blender -b -t 1 -P scripts/defense-cast.py -- original articulated study models"""
import bpy, json, math, pathlib
from mathutils import Euler
bpy.ops.wm.read_factory_settings(use_empty=True)
models={}
bronze='d69b4b'
iron='40536e'
ink='25213d'
cream='ffe5ae'
eye='6be8d9'
red='9d3850'
def part(label,color,x,y,z,w,h,d,angle=0,shape='box'):
    if shape=='box': bpy.ops.mesh.primitive_cube_add(size=1)
    if shape=='gem': bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=.5)
    if shape=='rim': bpy.ops.mesh.primitive_torus_add(major_segments=12,minor_segments=4,major_radius=.47,minor_radius=.03)
    o=bpy.context.object
    o.name=kind+' '+label
    o.location=(x,-z,y)
    o.scale=(w,d,h)
    o.rotation_euler=Euler((0,-angle,0))
    o.color=tuple((int(color[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
    bpy.context.view_layer.update()
    mesh=o.data
    mesh.calc_loop_triangles()
    points=[]
    for v in mesh.vertices:
        a,b,c=o.matrix_world@v.co
        points.extend(round(k,4) for k in (a,c,-b))
    indices=[i for t in mesh.loop_triangles for i in reversed(t.vertices)]
    models.setdefault(kind,[]).append([label,color,points,indices])
for kind in ['book','instrument','armor','winged']:
    if kind=='book':
        part('core',bronze,0,0,0,.105,.73,.16)
        for s in [-1,1]:
            k=str(s)
            part(k,red,s*.243,0,0,.46,.72,.10)
            part(k,cream,s*.244,0,.067,.407,.63,.067)
            for j in range(5):
                part(k,ink,s*.25,.21-j*.093,.104,.23+(j%2)*.074,.016,.009)
            for y in [-.32,.32]:
                part(k,bronze,s*.429,y,.062,.084,.08,.05)
        part('core',ink,0,0,.149,.24,.26,.084,.785)
        part('core',eye,0,0,.209,.12,.185,.12,0,'gem')
        part('core',red,0,-.433,0,.062,.22,.035,.17)
    if kind=='instrument':
        part('core',bronze,0,0,0,.93,.14,.93,0,'rim')
        part('core',eye,0,0,0,.38,.38,.38,0,'gem')
        part('core',ink,0,-.37,0,.18,.48,.18,.0,'gem')
        for s in [-1,1]:
            part(str(s),iron,s*.31,0,0,.1,.78,.1,s*.24)
            part(str(s),bronze,s*.41,.30,0,.14,.32,.15,-s*.4,'gem')
            part(str(s),cream,s*.27,-.34,0,.17,.16,.17,.78)
    if kind=='armor':
        part('core',iron,0,0,0,.68,.67,.42,0,'gem')
        part('core',iron,0,.42,0,.41,.36,.35)
        part('core',ink,0,.435,.185,.435,.11,.07)
        part('core',eye,0,.443,.226,.314,.034,.018)
        part('core',red,0,.68,0,.145,.44,.24,-.36,'gem')
        part('core',bronze,0,0,.205,.15,.15,.042,.785)
        for s in [-1,1]:
            part(str(s),bronze,s*.384,.192,0,.41,.31,.46,0,'gem')
            part(str(s),iron,s*.41,-.08,0,.162,.407,.19,s*.13)
            part(str(s),bronze,s*.42,-.29,.053,.24,.23,.25,0,'gem')
            part('core',iron,s*.16,-.42,0,.195,.38,.236,s*.09)
            part('core',ink,s*.174,-.63,.055,.23,.13,.34)
    if kind=='winged':
        part('core',ink,0,0,0,.42,.60,.54,0,'gem')
        part('core',bronze,0,.02,.22,.15,.25,.17,.0,'gem')
        for s in [-1,1]:
            part('core',eye,s*.09,.14,.19,.085,.095,.089,0,'gem')
            part('core',bronze,s*.12,.31,0,.084,.31,.1,-s*.33,'gem')
            for i,c in enumerate(['32647a','449391',eye]):
                part(str(s),c,s*(.53-i*.085),.19-i*.155,0,.98-i*.16,.28,.17,s*(.53-i*.32),'gem')
path=pathlib.Path(__file__).resolve().parents[1]
(path/'src/defense-cast.json').write_text(json.dumps(models,separators=(',',':'))+'\n')
bpy.ops.wm.save_as_mainfile(filepath='/tmp/aurora-cast.blend')
