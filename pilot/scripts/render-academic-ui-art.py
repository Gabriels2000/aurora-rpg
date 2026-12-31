"""Original Aurora UI still lifes. Symbolic props, NOT gameplay screenshots.
Run: blender -b -t 2 --python render-academic-ui-art.py -- /tmp/aurora-icon-output
Then convert PNG to WebP (lossy q86, alpha retained) using Pillow.
No network, third-party assets, shaders, services or paid tools.
"""
import bpy, math, os, sys
from mathutils import Vector
from math import pi
out = sys.argv[sys.argv.index("--")+1] if "--" in sys.argv else "/tmp/aurora-icon-output"
os.makedirs(out, exist_ok=True)
names=("magia","pocoes","transfiguracao","historia","herbologia","defesa","astronomia","musica_arcana","criaturas","caligrafia_runica","quest","floor","exterior","library","tower","residence")
def material(name,c,metal=0,rough=.43,emission=0):
    m=bpy.data.materials.get(name)
    if m:return m
    m=bpy.data.materials.new(name);m.diffuse_color=(*c,1);m.use_nodes=True
    bs=m.node_tree.nodes.get("Principled BSDF");bs.inputs["Base Color"].default_value=(*c,1);bs.inputs["Metallic"].default_value=metal;bs.inputs["Roughness"].default_value=rough
    if emission:bs.inputs["Emission Color"].default_value=(*c,1);bs.inputs["Emission Strength"].default_value=emission
    return m
stone=material("Aurora stone",(.135,.20,.24),.15,.58)
gold=material("Aged brass",(.59,.34,.11),.72,.32)
gold2=material("Engraved gold",(.84,.58,.23),.6,.3)
teal=material("Petrol enamel",(.055,.25,.24),.25,.36)
wood=material("Walnut",(.24,.105,.045),.03,.57)
paper=material("Parchment",(.82,.68,.44),.02,.69)
green=material("Verdigris",(.15,.44,.21),.03,.49)
leaf=material("Botanic leaf",(.23,.58,.15),.04,.43)
leaf2=material("Young leaf",(.40,.72,.20),.02,.44)
clay=material("Terracotta",(.47,.18,.095),.04,.56)
blue=material("Glassy blue",(.09,.34,.59),.3,.23)
violet=material("Amethyst",(.26,.17,.5),.25,.28)
light=material("Light teal",(.28,.8,.8),.12,.3,1.0)
amber=material("Amber",(.9,.43,.13),.08,.35,.45)
black=material("Forged iron",(.035,.055,.065),.52,.37)
cream=material("Ivory",(.86,.8,.65),.05,.44)
def assign(o,m):o.data.materials.append(m);return o
def bevel(o,w=.04,n=2):
    mod=o.modifiers.new("Crafted edges","BEVEL");mod.width=w;mod.segments=n
    mod=o.modifiers.new("Weighted normals","WEIGHTED_NORMAL");return o
def box(loc,scale,mat,rot=(0,0,0),bev=.035):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=rot);o=bpy.context.object;o.dimensions=scale;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);assign(o,mat);return bevel(o,bev) if bev else o
def cyl(loc,r,depth,mat,v=32,bot=None,rot=(0,0,0),bev=.02):
    if bot is not None:bpy.ops.mesh.primitive_cone_add(vertices=v,radius1=bot,radius2=r,depth=depth,location=loc,rotation=rot)
    else:bpy.ops.mesh.primitive_cylinder_add(vertices=v,radius=r,depth=depth,location=loc,rotation=rot)
    o=assign(bpy.context.object,mat);return bevel(o,bev) if bev else o
def ico(loc,r,mat,scale=(1,1,1),sub=2,rot=(0,0,0)):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub,radius=r,location=loc,rotation=rot);o=assign(bpy.context.object,mat);o.scale=scale;return o
def sphere(loc,r,mat,scale=(1,1,1),rot=(0,0,0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=12,radius=r,location=loc,rotation=rot);o=assign(bpy.context.object,mat);o.scale=scale;return o
def torus(loc,major,minor,mat,rot=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_segments=32,minor_segments=8,location=loc,rotation=rot,major_radius=major,minor_radius=minor);return assign(bpy.context.object,mat)
def rod(a,b,r,mat,v=12):
    a,b=Vector(a),Vector(b);delta=b-a
    o=cyl((a+b)/2,r,delta.length,mat,v,bev=.008);o.rotation_euler=delta.to_track_quat("Z","Y").to_euler();return o
def curve(points,r,mat):
    cu=bpy.data.curves.new("arc",type="CURVE");cu.dimensions="3D";cu.bevel_depth=r;cu.bevel_resolution=1
    sp=cu.splines.new("POLY");sp.points.add(len(points)-1)
    for p,co in zip(sp.points,points):p.co=(*co,1)
    o=bpy.data.objects.new("Forged arc",cu);bpy.context.collection.objects.link(o);assign(o,mat);return o
def local(x,y,z,angle,ox=0,oy=0):
    return (ox+x*math.cos(angle)-y*math.sin(angle),oy+x*math.sin(angle)+y*math.cos(angle),z)
def book(x,y,z,w,d,h,angle=0,color=teal):
    rot=(0,0,angle)
    box((x,y,z+h*.5),(w,d,h*.72),paper,rot,.02)
    for bz in [z+.025,z+h-.025]:box((x,y,bz),(w+.08,d+.10,.05),color,rot,.025)
    box(local(-w*.5,0,z+h*.5,angle,x,y),(.09,d+.10,h),color,rot,.026)
    for yy in [-d*.32,d*.32]:box(local(-w*.46,yy,z+h*.52,angle,x,y),(.12,.04,h*.88),gold,rot,.01)
    for xx in [-w*.27,w*.27]:box(local(xx,0,z+h+.002,angle,x,y),(.025,d*.75,.015),gold2,rot,.004)
def bottle(x,y,z,r,c,ht=1):
    sphere((x,y,z+r*.82),r,c,(1,1,.88));cyl((x,y,z+r*1.62),r*.35,r*.55,c,v=20);cyl((x,y,z+r*1.93),r*.46,r*.16,gold,v=16)
    cyl((x,y,z+r*2.05),r*.36,r*.22,wood,v=12);torus((x,y,z+r*1.2),r*.89,.019,gold2)
def base():
    cyl((0,0,.08),1.13,.16,stone,12,bev=.065)
    cyl((0,0,.18),1.07,.055,gold,12,bev=.012)
    cyl((0,0,.225),1.02,.05,teal,12,bev=.02)
    torus((0,0,.257),.91,.014,gold2)
    for i in range(8):
        a=i*pi/4;ico((.97*math.cos(a),.97*math.sin(a),.248),.028,gold2,sub=1)
def stars(loc,r=.3):
    x,y,z=loc
    for i in range(7):
        a=i*2*pi/7;ico((x+r*math.cos(a),y+r*math.sin(a),z+.09*math.sin(a*2)),.036,light,sub=1)
def slab(x,y,z,w,h,mat=stone):
    box((x,y,z+h/2),(w,.16,h),mat,(0,0,0),.04)
    for dx in [-w/2+.05,w/2-.05]:box((x+dx,y-.10,z+h/2),(.025,.025,h*.88),gold2,bev=.006)
def scene(kind):
    base()
    if kind=="magia":
        book(-.20,.14,.27,1.22,.86,.22,-.15,wood)
        a=(-.76,-.41,.52);b=(.66,.36,1.52)
        rod(a,b,.07,wood);rod(a,Vector(a)+(Vector(b)-Vector(a))*.27,.105,teal);rod(Vector(a)+(Vector(b)-Vector(a))*.26,Vector(a)+(Vector(b)-Vector(a))*.31,.115,gold)
        ico(b,.16,light,(1,1,1.2),2);stars(b,.30);torus((.14,.16,.58),.48,.025,gold2)
    elif kind=="pocoes":
        sphere((-.25,.12,.62),.55,black,(1,1,.72));cyl((-.25,.12,.94),.46,.10,black,32);torus((-.25,.12,.99),.45,.055,gold)
        cyl((-.25,.12,.981),.39,.025,teal,32,bev=0)
        for i in range(3):
            a=i*2*pi/3;rod((-.25+.34*math.cos(a),.12+.34*math.sin(a),.45),(-.25+.43*math.cos(a),.12+.43*math.sin(a),.27),.065,black)
        for dx in [-.50,.50]:torus((-.25+dx,.12,.82),.14,.035,gold,rot=(pi/2,0,0))
        for i,(c,r) in enumerate([(blue,.20),(amber,.15),(violet,.16)]):bottle(.58-.35*i,-.42+.06*i,.265,r,c)
        for i,(x,y,z) in enumerate([(-.32,.02,1.14),(-.11,.18,1.35),(-.37,.25,1.55)]):sphere((x,y,z),.06+i*.017,light)
        rod((.1,.28,1.01),(.45,.47,1.49),.035,gold)
    elif kind=="transfiguracao":
        book(0,.15,.26,1.4,.9,.20,0,teal)
        box((-.48,-.1,.77),(.56,.56,.56),wood,(.08,.13,-.15),.045)
        for dx in [-.23,.23]:box((-.48+dx,-.385,.77),(.026,.025,.44),gold2,bev=.005)
        ico((.51,.1,.88),.39,blue,(.95,.95,1.22),1);torus((.50,.1,.87),.44,.025,gold2,(.2,.25,0))
        for i in range(5):ico((-.16+i*.15,-.12,.94+i*.07),.047,light,sub=1)
        curve([( -.63+.2*i,.17,1.25+.14*math.sin(i*pi/6)) for i in range(7)],.024,gold2)
    elif kind=="historia":
        book(.00,.08,.27,1.47,1.0,.25,.05,teal);book(-.02,.1,.52,1.22,.86,.22,-.18,wood);book(.03,.09,.74,1.11,.77,.21,.17,violet)
        cyl((.12,-.57,.39),.12,.94,paper,24,rot=(0,pi/2,0));torus((-.07,-.57,.39),.125,.019,wood,(0,pi/2,0))
        bottle(.63,.43,.27,.18,black);rod((.63,.43,.60),(.32,.35,1.38),.025,gold2)
        ico((.33,.35,1.25),.22,cream,(.28,.15,1.7),1,rot=(0,-.3,-.2))
    elif kind=="herbologia":
        cyl((-.14,.05,.52),.53,.51,clay,24,bot=.35);torus((-.14,.05,.79),.51,.055,gold);cyl((-.14,.05,.795),.44,.035,wood,24)
        rod((-.14,.05,.80),(-.12,.05,1.65),.04,green)
        for i in range(9):
            a=i*2.4;z=.91+(i%4)*.16;center=(-.14+.29*math.cos(a),.05+.29*math.sin(a),z+.14)
            rod((-.14,.05,z),center,.022,green);o=ico(center,.31,leaf if i%3 else leaf2,(.33,.24,1.00),2);o.rotation_euler=Vector((math.cos(a),math.sin(a),.55)).to_track_quat("Z","Y").to_euler()
        ico((-.12,.05,1.68),.12,amber,sub=2);bottle(.62,-.35,.27,.16,amber)
        box((.57,.39,.30),(.45,.68,.09),paper,(0,0,.4),.015)
    elif kind=="defesa":
        # Stand-mounted five-sided ward plate, strongly original silhouette.
        pts=[(-.56,0,1.53),(.56,0,1.53),(.62,0,.86),(0,0,.41),(-.62,0,.86)]
        verts=[(x,y-.07,z) for x,y,z in pts]+[(x,y+.07,z) for x,y,z in pts];faces=[(4,3,2,1,0),(5,6,7,8,9)]+[(i,(i+1)%5,(i+1)%5+5,i+5) for i in range(5)]
        mesh=bpy.data.meshes.new("Ward plate");mesh.from_pydata(verts,[],faces);o=bpy.data.objects.new("Ward plate",mesh);bpy.context.collection.objects.link(o);bevel(assign(o,teal),.05)
        for i,(x,_,z) in enumerate(pts):nx,_,nz=pts[(i+1)%5];rod((x,-.115,z),(nx,-.115,nz),.038,gold2)
        ico((0,-.18,1.08),.30,light,(.82,.45,1.23),1);rod((0,.22,.30),(0,.22,1.30),.06,wood)
        for x in [-.75,.75]:ico((x,-.33,.40),.13,blue,sub=1)
    elif kind=="astronomia":
        cyl((0,0,.41),.48,.28,wood,12);cyl((0,0,.57),.42,.07,gold,24);rod((0,0,.58),(0,0,.88),.07,gold2)
        sphere((0,0,1.02),.33,blue);torus((0,0,1.02),.59,.033,gold2,(pi/2,0,0));torus((0,0,1.02),.54,.032,gold,(.54,1.07,.42));torus((0,0,1.02),.56,.028,gold2,(0,.47,.73));sphere((.49,.20,1.3),.10,amber);ico((-.44,.34,.83),.08,cream)
    elif kind=="musica_arcana":
        book(0,.12,.26,1.25,.85,.15,0,teal)
        curve([(-.58,.10,.48),(-.64,.10,.98),(-.41,.10,1.51),(-.14,.10,1.67),(.60,.10,1.04),(.47,.10,.48),(-.58,.10,.48)],.085,wood)
        curve([(-.51,.10,.49),(-.56,.10,1.0),(-.33,.10,1.52),(-.12,.10,1.58),(.51,.10,1.01)],.026,gold2)
        for i in range(7):x=-.37+i*.125;z=1.53-(i*.086);rod((x,.10,.50),(x,.10,z),.012,gold2)
        for x,z in [(-.66,1.60),(.4,1.58),(.75,1.18)]:ico((x,-.13,z),.07,light,sub=1)
    elif kind=="criaturas":
        # A field station, not an invented creature or undiscovered species.
        book(.0,.25,.26,1.31,.82,.26,.06,teal)
        for i in range(12):
            a=i*pi/6;torus((-.35+.25*math.cos(a),-.38+.18*math.sin(a),.32),.17,.035,wood,rot=(.1,0,a))
        ico((-.35,-.38,.55),.22,cream,(.8,.8,1.32),2)
        torus((.45,-.07,.92),.27,.055,gold2,(1.28,.18,-.10));rod((.65,-.13,.72),(.89,-.27,.38),.06,wood);bottle(.57,.42,.27,.15,green)
        ico((-.63,.43,.76),.13,light,sub=1)
    elif kind=="caligrafia_runica":
        slab(0,.19,.27,1.25,1.24);slab(-.60,.39,.27,.40,.95,teal)
        for points in [[(-.35,.58),(-.12,.77),(-.35,.95),(-.35,1.20)],[(.11,.58),(.11,1.26),(.40,.94),(.11,.74)],[(.34,1.18),(.40,1.29),(.46,1.18)]]:
            curve([(x,.08,z) for x,z in points],.027,light)
        book(.07,-.46,.27,1.03,.60,.12,-.03,wood);bottle(.65,-.46,.27,.14,black);rod((.65,-.46,.55),(.45,-.45,1.20),.023,gold)
    elif kind=="floor":
        # Symbolic academy arch/façade diorama, never a physical map.
        for x in [-.64,.64]:
            cyl((x,.1,.72),.25,.95,stone,8);cyl((x,.1,1.22),.29,.10,gold,8)
            cyl((x,.1,1.45),.03,.39,teal,8,bot=.29);box((x,-.14,.78),(.13,.035,.27),amber,bev=.01)
        box((0,.18,.75),(.86,.43,.94),stone,bev=.045);box((0,.18,1.26),(1.08,.53,.12),gold,bev=.025)
        box((0,-.055,.65),(.36,.035,.60),black,bev=.025);torus((0,-.09,.91),.18,.028,gold2,(pi/2,0,0))
        for i in range(3):box((0,-.57+i*.16,.31+i*.06),(.70,.22,.12),stone,bev=.02)
    elif kind=="exterior":
        box((0,0,.32),(1.45,1.35,.11),green,bev=.04);box((0,0,.395),(.38,1.48,.07),blue,bev=.025)
        for x,y in [(-.61,-.42),(.61,.46),(.57,-.53)]:
            rod((x,y,.41),(x,y,1.12),.075,wood)
            ico((x,y,1.23),.34,leaf,(.96,.95,1.25),2);ico((x+.16,y-.10,1.32),.21,leaf2,sub=1)
        box((0,.04,.53),(.87,.32,.12),wood,bev=.035)
        for xx in [-.40,.40]:
            for yy in [-.12,.20]:rod((xx,yy,.53),(xx,yy,.78),.022,gold)
        rod((-.40,-.12,.78),(.40,-.12,.78),.025,gold);rod((-.40,.20,.78),(.40,.20,.78),.025,gold)
        for i in range(5):ico((-.59,.02+i*.13,.48),.07,amber,sub=1)
    elif kind=="library":
        for x in [-.48,.48]:
            box((x,.23,.89),(.70,.30,1.24),wood,bev=.04)
            for z in [.44,.80,1.16,1.48]:box((x,.02,z),(.72,.32,.06),gold,bev=.012)
            for r in range(3):
                for i in range(5):
                    bx=x-.26+i*.13;box((bx,-.035,.48+r*.35),(.10,.19,.24+(i%2)*.05),[teal,wood,violet,blue,green][i],bev=.009)
        book(-.15,-.40,.27,1.14,.61,.17,-.12,teal)
        book(.13,-.39,.45,.74,.50,.15,.20,wood)
    elif kind=="tower":
        cyl((0,.05,.90),.49,1.27,stone,8,bot=.60);cyl((0,.05,1.58),.58,.14,gold,8)
        cyl((0,.05,1.86),.03,.48,teal,8,bot=.61)
        for z in [.61,1.07]:box((0,-.43,z),(.22,.036,.30),amber,bev=.02)
        cyl((0,-.49,1.29),.16,.055,paper,24,rot=(pi/2,0,0));torus((0,-.53,1.29),.16,.025,gold,(pi/2,0,0))
        rod((0,-.54,1.29),(.06,-.54,1.33),.012,black)
    elif kind=="residence":
        box((0,.16,.76),(1.20,.75,.95),stone,bev=.05)
        box((-.33,.20,1.36),(.81,.84,.15),teal,(0,-.56,0),.03);box((.33,.20,1.36),(.81,.84,.15),teal,(0,.56,0),.03)
        box((0,-.24,.67),(.32,.06,.56),wood,bev=.025)
        for x in [-.42,.42]:box((x,-.23,.89),(.20,.06,.28),amber,bev=.025);rod((x-.10,-.28,.90),(x+.1,-.28,.90),.015,gold)
        box((0,-.55,.33),(.44,.47,.10),paper,bev=.01)
    else:
        book(.0,.12,.27,1.50,1.05,.23,-.07,teal);book(.02,.12,.50,1.28,.89,.18,.06,wood)
        cyl((-.40,-.37,.42),.25,.30,stone,12);cyl((-.40,-.37,.62),.26,.07,gold2,16)
        for i in range(4):
            a=i*pi/2;rod((-.40+.20*math.cos(a),-.37+.20*math.sin(a),.65),(-.40+.20*math.cos(a),-.37+.20*math.sin(a),1.09),.025,gold2)
        sphere((-.40,-.37,.86),.17,amber,(.92,.92,1.30));cyl((-.40,-.37,1.1),.26,.10,gold,12,bot=.16)
        torus((.42,.17,.84),.36,.038,gold2,(.27,.15,0));ico((.42,.17,.83),.22,light,(1,1,.4),1);stars((.42,.17,.98),.35)
def setup():
    s=bpy.context.scene;s.render.engine="CYCLES";s.cycles.samples=40;s.cycles.use_denoising=False;s.render.threads_mode="FIXED";s.render.threads=2
    s.render.resolution_x=s.render.resolution_y=320;s.render.resolution_percentage=100;s.render.film_transparent=True;s.render.image_settings.file_format="PNG";s.render.image_settings.color_mode="RGBA"
    s.world.color=(.17,.20,.25)
    def aim(o,p):o.rotation_euler=(Vector(p)-o.location).to_track_quat("-Z","Y").to_euler()
    bpy.ops.object.camera_add(location=(4.4,-6.4,4.0));cam=bpy.context.object;aim(cam,(0,0,.83));cam.data.type="ORTHO";cam.data.ortho_scale=3.35;s.camera=cam
    for loc,power,color,size in [((-3,-4,5),540,(1,.76,.49),4),((3,1,4),490,(.52,.80,1),3),((0,4,5),420,(1,.90,.7),2)]:
        bpy.ops.object.light_add(type="AREA",location=loc);o=bpy.context.object;o.data.energy=power;o.data.color=color;o.data.shape="DISK";o.data.size=size;aim(o,(0,0,.7))
    s.view_settings.view_transform="AgX"
for kind in names:
    bpy.ops.object.select_all(action="SELECT");bpy.ops.object.delete(use_global=False)
    scene(kind);setup();bpy.context.scene.render.filepath=os.path.join(out,kind+".png")
    bpy.ops.render.render(write_still=True)
    print("AURORA_ICON_RENDER",kind,flush=True)
