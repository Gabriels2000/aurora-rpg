"""Aurora fixed student — tailored coat rig, separated boots, planted clips and two-view QA."""
# Contact QA is sampled on every Walk frame; the exported root lift is clip-local.
import bpy, math, sys
from pathlib import Path
from mathutils import Vector
args=sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else []
OUT=Path(args[0]).resolve() if args else Path.cwd()/"exports";OUT.mkdir(parents=True,exist_ok=True)
bpy.ops.object.select_all(action="SELECT");bpy.ops.object.delete(use_global=False)
S=bpy.context.scene;S.render.engine="BLENDER_EEVEE_NEXT";S.render.resolution_x=640;S.render.resolution_y=640;S.view_settings.view_transform="AgX"
def mat(n,c,metal=0,rough=.7):
    m=bpy.data.materials.new(n);m.diffuse_color=(*c,1);m.use_nodes=True;p=m.node_tree.nodes.get("Principled BSDF");p.inputs["Base Color"].default_value=(*c,1);p.inputs["Metallic"].default_value=metal;p.inputs["Roughness"].default_value=rough;return m
COAT=mat("Coat | vivid Aurora teal",(.025,.34,.32));GOLD=mat("Trim | warm gold",(.72,.48,.16),.55,.38);SCARF=mat("HouseScarf | runtime recolor",(.95,.58,.12));CREST=mat("HouseEmblem | runtime recolor",(.95,.67,.18),.3);HAIR=mat("Hair | warm honey",(.83,.49,.2));SKIN=mat("Face | warm porcelain",(.83,.58,.45));BOOT=mat("Boots | dark structured leather",(.055,.07,.085),.1,.45);DARK=mat("Gloves | deep teal",(.015,.12,.13));EYE=mat("Eyes | dark umber",(.05,.02,.01))
def ell(n,p,s,m):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=12,location=p);o=bpy.context.object;o.name=n;o.scale=s;o.data.materials.append(m)
    for f in o.data.polygons:f.use_smooth=True
    return o
def loft(n,levels,m,seg=20):
    vs=[];fs=[]
    for z,rx,ry,cx,cy in levels:
        for i in range(seg):
            a=math.tau*i/seg;vs.append((cx+math.cos(a)*rx,cy+math.sin(a)*ry,z))
    for j in range(len(levels)-1):
        for i in range(seg):
            a=j*seg+i;b=j*seg+(i+1)%seg;fs.append((a,b,b+seg,a+seg))
    fs += [tuple(range(seg-1,-1,-1)),tuple((len(levels)-1)*seg+i for i in range(seg))]
    me=bpy.data.meshes.new(n);me.from_pydata(vs,[],fs);me.materials.append(m);me.update();o=bpy.data.objects.new(n,me);bpy.context.collection.objects.link(o)
    for f in me.polygons:f.use_smooth=True
    sub=o.modifiers.new("Tailored smooth silhouette","SUBSURF");sub.levels=1
    return o
def rod(n,a,b,r,m):
    a,b=Vector(a),Vector(b);d=b-a;bpy.ops.mesh.primitive_cylinder_add(vertices=12,radius=r,depth=d.length,location=(a+b)/2);o=bpy.context.object;o.name=n;o.rotation_mode="QUATERNION";o.rotation_quaternion=d.to_track_quat("Z","Y");o.data.materials.append(m);return o
# continuous tailored torso and flowing coat, not stacked primitive spheres
body=loft("Student | continuous long academic coat",[(.48,.48,.31,0,0),(.62,.56,.34,0,0),(.9,.49,.3,0,0),(1.2,.39,.25,0,0),(1.48,.43,.27,0,0),(1.66,.34,.23,0,0)],COAT,28)
for x in (-.13,.13):rod("Coat gold piping",(x,-.29,.62),(x,-.24,1.55),.018,GOLD)
for z in (.78,.99,1.2):ell("Coat brass button",(0,-.30,z),(.035,.02,.035),GOLD)
parts=[body]
for side in (-1,1):
    arm=loft("Student | shaped sleeve "+str(side),[(.88,.13,.13,side*.62,-.03),(1.08,.15,.15,side*.58,-.02),(1.3,.17,.16,side*.46,0),(1.48,.19,.18,side*.34,0)],COAT,16);parts.append(arm)
    ell("Student glove",(side*.62,-.05,.82),(.14,.13,.13),DARK)
    x=side*.26
    parts.append(loft("Student trouser leg "+str(side),[(.12,.17,.18,x,0),(.35,.16,.17,x,0),(.62,.17,.18,x,0),(.72,.18,.18,x,0)],DARK,16))
    parts.append(loft("Student structured boot "+str(side),[(0,.19,.27,x,-.08),(.13,.19,.26,x,-.07),(.25,.17,.2,x,0)],BOOT,16))
parts.append(loft("Student neck",[(1.5,.12,.12,0,0),(1.73,.12,.12,0,0)],SKIN,16))
parts.append(ell("Student clean stylized face",(0,-.015,1.91),(.29,.27,.34),SKIN))
for side in (-1,1):
    ell("Student ear",(side*.28,-.01,1.91),(.06,.07,.1),SKIN);ell("Student eye",(side*.105,-.265,1.96),(.034,.022,.044),EYE)
ell("Student nose",(0,-.28,1.88),(.04,.05,.06),SKIN)
ell("Student voluminous hair crown",(0,.02,2.12),(.34,.3,.22),HAIR)
for side in (-1,0,1):ell("Student swept fringe",(side*.15,-.21,2.1),(.13,.1,.17),HAIR)
for i in range(10):
    a=math.tau*i/10;rod("Student individual hair lock",(math.cos(a)*.22,.02+math.sin(a)*.19,2.14),(math.cos(a)*.29,.02+math.sin(a)*.23,1.99),.035,HAIR)
ell("HouseScarf | wrapped collar",(0,-.01,1.62),(.39,.29,.12),SCARF)
scarf=loft("HouseScarf | flowing tail",[(1.58,.13,.09,.18,-.2),(1.46,.14,.08,.24,-.24),(1.31,.12,.07,.32,-.29),(1.16,.09,.06,.42,-.34)],SCARF,12)
scarf.modifiers.new("Scarf smoothness","SUBSURF").levels=2
ell("HouseEmblem | separate crest",(0,-.315,1.4),(.105,.035,.13),CREST)
# skeleton
ad=bpy.data.armatures.new("Aurora student skeleton");arm=bpy.data.objects.new("Aurora Student | Rig",ad);S.collection.objects.link(arm);bpy.context.view_layer.objects.active=arm;arm.select_set(True);bpy.ops.object.mode_set(mode="EDIT")
def bone(n,h,t,parent=None):
    b=ad.edit_bones.new(n);b.head=h;b.tail=t
    if parent:b.parent=ad.edit_bones[parent]
bone("root",(0,0,0),(0,0,.18));bone("pelvis",(0,0,.58),(0,0,.82),"root");bone("spine",(0,0,.82),(0,0,1.42),"pelvis");bone("neck",(0,0,1.42),(0,0,1.68),"spine");bone("head",(0,0,1.68),(0,0,2.12),"neck")
# Dedicated lower-coat controls prevent the long front panel from inheriting leg twist.
bone("coat_skirt.front",(0,-.04,.98),(0,-.04,.45),"pelvis")
bone("coat_skirt.back",(0,.22,.98),(0,.22,.45),"pelvis")
bone("coat_skirt.L",(-.22,0,.98),(-.42,0,.45),"pelvis")
bone("coat_skirt.R",(.22,0,.98),(.42,0,.45),"pelvis")
for s,l in [(-1,"L"),(1,"R")]:
    bone("thigh."+l,(s*.26,0,.68),(s*.26,0,.38),"pelvis");bone("shin."+l,(s*.26,0,.38),(s*.26,-.02,.14),"thigh."+l);bone("foot."+l,(s*.26,-.02,.14),(s*.26,-.26,.1),"shin."+l)
    bone("upper_arm."+l,(s*.28,0,1.42),(s*.53,0,1.12),"spine");bone("forearm."+l,(s*.53,0,1.12),(s*.62,-.02,.9),"upper_arm."+l);bone("hand."+l,(s*.62,-.02,.9),(s*.62,-.05,.78),"forearm."+l)
bpy.ops.object.mode_set(mode="OBJECT")
segments={b.name:(Vector(b.head_local),Vector(b.tail_local)) for b in ad.bones}
SKIRT_BONES={"coat_skirt.front","coat_skirt.back","coat_skirt.L","coat_skirt.R"}
def nearest(p,allowed=None):
    out=[]
    for n,(a,b) in segments.items():
        if allowed is not None and n not in allowed: continue
        d=b-a;t=max(0,min(1,(p-a).dot(d)/(d.length_squared or 1)));out.append(((p-(a+d*t)).length,n))
    return sorted(out)[:2]
for o in [o for o in S.objects if o.type=="MESH" and o!=arm]:
    groups={n:o.vertex_groups.new(name=n) for n in segments}
    for v in o.data.vertices:
        p=o.matrix_world@v.co
        low=o.name.lower()
        if "structured boot" in low:
            side="L" if low.endswith("-1") else "R"
            groups["foot."+side].add([v.index],1.0,"REPLACE")
        elif "hair" in low or "fringe" in low:
            groups["head"].add([v.index],1.0,"REPLACE")
        elif "scarf" in low:
            # Scarf collar and tail follow the torso, never the left arm.
            groups["spine"].add([v.index],1.0,"REPLACE")
        elif o.name=="Student | continuous long academic coat" and p.z<1.04:
            if p.y < -.12: skirt="coat_skirt.front"
            elif p.y > .12: skirt="coat_skirt.back"
            elif p.x < -.04: skirt="coat_skirt.L"
            else: skirt="coat_skirt.R"
            blend=max(0.0,min(1.0,(1.04-p.z)/.16))
            if blend>0: groups[skirt].add([v.index],blend,"REPLACE")
            if blend<1: groups["pelvis"].add([v.index],1.0-blend,"REPLACE")
        else:
            allowed=set(segments)-SKIRT_BONES
            if o.name=="Student | continuous long academic coat":
                # Isolate the left shoulder seam from the left-arm deformation arc.
                allowed -= {"upper_arm.L","forearm.L","hand.L"}
            near=nearest(p,allowed);d0,d1=near[0][0],near[1][0]
            w=.75 if d0+d1<1e-6 else max(.55,min(.92,d1/(d0+d1)))
            groups[near[0][1]].add([v.index],w,"REPLACE")
            groups[near[1][1]].add([v.index],1-w,"ADD")
    mod=o.modifiers.new("Smooth deformation","ARMATURE");mod.object=arm;o.parent=arm;parts.append(o)
# actions are separate named animation clips, all in-place (root never translated)
def action(name,keys):
    arm.animation_data_create();arm.animation_data.action=None
    bpy.ops.object.mode_set(mode="POSE")
    for p in arm.pose.bones:p.rotation_mode="XYZ"
    for frame,values in keys:
        S.frame_set(frame)
        # Every clip owns every joint channel; no residual pose may leak from a previous action.
        for p in arm.pose.bones:
            p.rotation_euler=values.get(p.name,(0,0,0))
            p.keyframe_insert(data_path="rotation_euler",frame=frame,group=p.name)
    bpy.ops.object.mode_set(mode="OBJECT");act=arm.animation_data.action;act.name=name
    for fc in act.fcurves:
        for kp in fc.keyframe_points:kp.interpolation="BEZIER"
    track=arm.animation_data.nla_tracks.new();track.name=name
    track.strips.new(name,int(act.frame_range[0]),act)
    arm.animation_data.action=None
    return act
action("Idle",[(1,{}),(24,{"spine":(.015,0,0),"head":(-.02,0,.01)}),(48,{})])
action("Walk",[(1,{"thigh.L":(-.32,0,0),"thigh.R":(.32,0,0),"upper_arm.L":(.2,0,0),"upper_arm.R":(-.2,0,0)}),(13,{"thigh.L":(.32,0,0),"thigh.R":(-.32,0,0),"upper_arm.L":(-.2,0,0),"upper_arm.R":(.2,0,0)}),(25,{"thigh.L":(-.32,0,0),"thigh.R":(.32,0,0),"upper_arm.L":(.2,0,0),"upper_arm.R":(-.2,0,0)}),(37,{"thigh.L":(.32,0,0),"thigh.R":(-.32,0,0),"upper_arm.L":(-.2,0,0),"upper_arm.R":(.2,0,0)}),(49,{"thigh.L":(-.32,0,0),"thigh.R":(.32,0,0),"upper_arm.L":(.2,0,0),"upper_arm.R":(-.2,0,0)})])
action("CastLume",[(1,{"upper_arm.R":(-.2,0,0)}),(12,{"upper_arm.R":(-1.0,0,0),"forearm.R":(-.45,0,0),"spine":(-.08,0,0)}),(24,{"upper_arm.R":(-.85,0,0),"forearm.R":(-.35,0,0)}),(36,{"upper_arm.R":(-.2,0,0)})])

def select_clip(name):
    found=False
    for track in arm.animation_data.nla_tracks:
        track.mute=(track.name!=name)
        if track.name==name: found=True
    if not found: raise RuntimeError("Missing NLA clip "+name)
    bpy.context.view_layer.update()

# Keep the boot sole on z=0 through all three actions. The original rig animated
# the thighs without a foot-contact solve, so one boot could penetrate the floor.
boot_names={"L":"Student structured boot -1","R":"Student structured boot 1"}
def boot_floor(name):
    dg=bpy.context.evaluated_depsgraph_get()
    obj=bpy.data.objects[name].evaluated_get(dg)
    mesh=obj.to_mesh()
    try:
        return min((obj.matrix_world @ vertex.co).z for vertex in mesh.vertices)
    finally:
        obj.to_mesh_clear()

def fit_floor_contact(clip,frames):
    select_clip(clip)
    samples=[]
    for frame in frames:
        arm.location=(0,0,0)
        S.frame_set(frame);bpy.context.view_layer.update()
        before={side:boot_floor(name) for side,name in boot_names.items()}
        lift=-min(before.values())
        samples.append((frame,lift,before))
    track=next(t for t in arm.animation_data.nla_tracks if t.name==clip)
    action_data=track.strips[0].action
    for t in arm.animation_data.nla_tracks:t.mute=True
    arm.animation_data.action=action_data
    for frame,lift,_ in samples:
        S.frame_set(frame)
        arm.location=(0,0,lift)
        arm.keyframe_insert(data_path="location",frame=frame,group="Ground contact")
    arm.animation_data.action=None
    for t in arm.animation_data.nla_tracks:t.mute=(t.name!=clip)
    verified=[]
    for frame,lift,before in samples:
        S.frame_set(frame);bpy.context.view_layer.update()
        after={side:boot_floor(name) for side,name in boot_names.items()}
        if min(after.values()) < -0.002:
            raise RuntimeError(f"{clip} frame {frame}: boot penetrates ground: {after}")
        if clip in ("Idle","CastLume") and max(abs(z) for z in after.values()) > 0.025:
            raise RuntimeError(f"{clip} frame {frame}: both boots must contact z=0: {after}")
        if clip=="Walk" and min(after.values()) > 0.003:
            raise RuntimeError(f"{clip} frame {frame}: no planted boot at z=0: {after}")
        verified.append({"frame":frame,"before":before,"after":after,"rootLift":lift})
    return verified

contact_report={}
contact_report["Idle"]=fit_floor_contact("Idle",[1,12,24,36,48])
contact_report["Walk"]=fit_floor_contact("Walk",list(range(1,50)))
contact_report["CastLume"]=fit_floor_contact("CastLume",[1,8,12,18,24,30,36])

# Validate normalized, bounded vertex influences and record the exact evaluated mesh budget.
# Ensure the two boot shells have a real lateral gap in the neutral pose.
def boot_x_bounds(name):
    obj=bpy.data.objects[name]
    values=[(obj.matrix_world @ vertex.co).x for vertex in obj.data.vertices]
    return (min(values),max(values))
left_bounds=boot_x_bounds(boot_names["L"])
right_bounds=boot_x_bounds(boot_names["R"])
boot_gap=right_bounds[0]-left_bounds[1]
if boot_gap<=0.02:
    raise RuntimeError(f"Boots visually overlap in the neutral pose: gap={boot_gap:.4f}")
weight_report={"bootSeparation":{"left":left_bounds,"right":right_bounds,"gap":boot_gap}}
for obj in [o for o in S.objects if o.type=="MESH" and o!=arm]:
    max_influences=0
    for vertex in obj.data.vertices:
        weights=[g.weight for g in vertex.groups if g.weight>1e-6]
        if not weights or abs(sum(weights)-1.0)>1e-3:
            raise RuntimeError(f"{obj.name} vertex {vertex.index}: invalid vertex weights {weights}")
        max_influences=max(max_influences,len(weights))
        if len(weights)>2:
            raise RuntimeError(f"{obj.name} vertex {vertex.index}: more than two bone influences")
    weight_report[obj.name]={"vertices":len(obj.data.vertices),"maxInfluences":max_influences}
triangles=0
for obj in [o for o in S.objects if o.type=="MESH" and o!=arm]:
    evaluated=obj.evaluated_get(bpy.context.evaluated_depsgraph_get())
    mesh=evaluated.to_mesh()
    try: triangles+=sum(max(0,len(poly.vertices)-2) for poly in mesh.polygons)
    finally: evaluated.to_mesh_clear()
# Render isolated clips: the original NLA tracks overlap in time, so mute every
# non-target strip during review instead of accidentally compositing all three actions.
def shot(clip,frame,file,angle):
    select_clip(clip)
    S.frame_set(frame);bpy.context.view_layer.update()
    if angle=="front":
        cam.location=(0,-5.6,1.12)
    else:
        cam.location=(3.7,-4.7,2.6)
    cam.rotation_euler=(Vector((0,0,1.05))-cam.location).to_track_quat("-Z","Y").to_euler()
    S.render.filepath=str(OUT/file);bpy.ops.render.render(write_still=True)
bpy.ops.object.camera_add(location=(0,-5.6,1.12));cam=bpy.context.object;cam.name="Character review";cam.rotation_euler=(Vector((0,0,1.05))-cam.location).to_track_quat("-Z","Y").to_euler();cam.data.type="ORTHO";cam.data.ortho_scale=3;S.camera=cam
bpy.ops.object.light_add(type="AREA",location=(-3,-4,5));light=bpy.context.object;light.data.energy=850;light.data.size=4;light.rotation_euler=(Vector((0,0,1))-light.location).to_track_quat("-Z","Y").to_euler()
# Critical frames: neutral idle, maximum alternating stride, and raised-hand CastLume.
shot("Idle",24,"idle_front.png","front")
shot("Idle",24,"idle_threequarter.png","threequarter")
shot("Walk",13,"walk_front.png","front")
shot("Walk",13,"protagonist_threequarter_walk.png","threequarter")
shot("CastLume",12,"castlume_front.png","front")
shot("CastLume",12,"castlume_threequarter.png","threequarter")
# Keep every authored clip enabled for the GLB exporter and NLA-strip export.
for track in arm.animation_data.nla_tracks: track.mute=False
S.frame_start=1;S.frame_end=49
(OUT/"RIG_QA.json").write_text(__import__("json").dumps({
    "contacts":contact_report,"weights":weight_report,"evaluatedTriangles":triangles,
    "clips":["Idle","Walk","CastLume"],"previewFrames":{"Idle":24,"Walk":13,"CastLume":12},
    "previewAngles":["front","threequarter"]
},indent=2))
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/"aurora_protagonist_rig.blend"))
bpy.ops.object.select_all(action="DESELECT");arm.select_set(True)
for o in S.objects:
    if o.type=="MESH":o.select_set(True)
bpy.context.view_layer.objects.active=arm
bpy.ops.export_scene.gltf(filepath=str(OUT/"aurora_protagonist_rig.glb"),export_format="GLB",use_selection=True,export_apply=True,export_yup=True,export_skins=True,export_animations=True,export_force_sampling=True,export_frame_range=True,export_nla_strips=True)
glb_path=OUT/"aurora_protagonist_rig.glb"
print("RIG_EXPORT",OUT,"clips Idle Walk CastLume","materials",SCARF.name,CREST.name,
      "bytes",glb_path.stat().st_size,"evaluatedTriangles",triangles)
