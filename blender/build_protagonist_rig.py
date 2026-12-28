"""Aurora fixed student — stylized continuous coat silhouette, rig and three in-place actions."""
import bpy, math, sys, os, atexit, struct, traceback, json
from pathlib import Path
from mathutils import Vector
args=sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else []
OUT=Path(args[0]).resolve() if args else Path.cwd()/"exports";OUT.mkdir(parents=True,exist_ok=True)
# Blender exits 0 after a Python exception unless --python-exit-code is set;
# fail the process if the GLB export never completed or is incomplete.
_EXPORT_DONE=[False]
def _norm_name(name):
    return "-".join(str(name).lower().replace("_", " ").replace("|", " ").split())
def _validate_glb(path, label, min_bytes, node_fragments, material_fragments):
    """Fail loudly on a missing, truncated or structurally incomplete GLB.

    Mesh/node presence and material presence are checked separately: a merged
    mesh keeps its node name while its material keeps the descriptive name
    (e.g. node 'elowen-illuminated-book' vs material
    'Elowen illuminated amber book'), so neither may stand in for the other.
    """
    data = path.read_bytes() if path.is_file() else b""
    if len(data) < min_bytes:
        raise RuntimeError("%s GLB missing or truncated: %s (%d bytes, minimum %d)" % (label, path, len(data), min_bytes))
    magic, version, total = struct.unpack_from("<4sII", data, 0)
    if magic != b"glTF" or version != 2 or total != len(data):
        raise RuntimeError("%s GLB header invalid: magic=%r version=%r declared=%d actual=%d" % (label, magic, version, total, len(data)))
    chunk_len, chunk_type = struct.unpack_from("<I4s", data, 12)
    if chunk_type != b"JSON" or 20 + chunk_len > len(data):
        raise RuntimeError("%s GLB JSON chunk missing or truncated" % label)
    gltf = json.loads(data[20:20 + chunk_len].decode("utf-8").rstrip(" \t\r\n\0"))
    nodes = [_norm_name(n.get("name", "")) for n in gltf.get("nodes", [])]
    meshes = gltf.get("meshes", [])
    materials = [_norm_name(m.get("name", "")) for m in gltf.get("materials", [])]
    if not nodes or not meshes or not materials:
        raise RuntimeError("%s GLB incomplete: nodes=%d meshes=%d materials=%d" % (label, len(nodes), len(meshes), len(materials)))
    for node in gltf.get("nodes", []):
        if "mesh" in node and not 0 <= node["mesh"] < len(meshes):
            raise RuntimeError("%s GLB node references missing mesh %r" % (label, node.get("mesh")))
    for mesh in meshes:
        for prim in mesh.get("primitives", []):
            if "POSITION" not in prim.get("attributes", {}):
                raise RuntimeError("%s GLB mesh %r has a primitive without POSITION" % (label, mesh.get("name")))
            if "material" in prim and not 0 <= prim["material"] < len(materials):
                raise RuntimeError("%s GLB mesh %r references missing material %r" % (label, mesh.get("name"), prim.get("material")))
    missing_nodes = [f for f in node_fragments if not any(f in n for n in nodes)]
    missing_materials = [f for f in material_fragments if not any(f in m for m in materials)]
    if missing_nodes or missing_materials:
        raise RuntimeError("%s GLB essential content missing: nodes=%r materials=%r (node names=%r, material names=%r)" % (label, missing_nodes, missing_materials, nodes, materials))
    return {"bytes": len(data), "nodes": nodes, "meshCount": len(meshes), "materialCount": len(materials),
            "animations": [a.get("name") for a in gltf.get("animations", [])]}

def _validate_rig_export():
    info = _validate_glb(OUT / "aurora_protagonist_rig.glb", "protagonist", 16384,
        ["aurora-student"], ["face-warm-porcelain"])
    missing_clips = [c for c in ("Idle", "Walk", "CastLume") if c not in info["animations"]]
    if missing_clips:
        raise RuntimeError("protagonist GLB animation clips missing: %r (found %r)" % (missing_clips, info["animations"]))
    if info["meshCount"] > 9:
        raise RuntimeError("protagonist draw-group budget exceeded: %d meshes (maximum 9, one per material)" % info["meshCount"])
    for extra in ("aurora_protagonist_preview.png", "protagonist_threequarter_walk.png", "protagonist_castlume.png"):
        artifact = OUT / extra
        if not artifact.is_file() or artifact.stat().st_size == 0:
            raise RuntimeError("protagonist artifact missing or empty: %s" % artifact)
    print("PROTAGONIST_GLB_OK", {"bytes": info["bytes"], "meshes": info["meshCount"],
          "materials": info["materialCount"], "animations": info["animations"]}, flush=True)
    return info
def _require_export():
    try:
        if not _EXPORT_DONE[0]:
            raise RuntimeError("protagonist GLB export never completed")
        _validate_rig_export()
    except Exception:
        traceback.print_exc()
        print("PROTAGONIST_EXPORT_MISSING_OR_INVALID", OUT / "aurora_protagonist_rig.glb", flush=True)
        os._exit(1)
atexit.register(_require_export)

bpy.ops.object.select_all(action="SELECT");bpy.ops.object.delete(use_global=False)
S=bpy.context.scene;S.render.engine="BLENDER_EEVEE_NEXT";S.render.resolution_x=640;S.render.resolution_y=640;S.view_settings.view_transform="AgX"
def mat(n,c,metal=0,rough=.7):
    m=bpy.data.materials.new(n);m.diffuse_color=(*c,1);m.use_nodes=True;p=m.node_tree.nodes.get("Principled BSDF");p.inputs["Base Color"].default_value=(*c,1);p.inputs["Metallic"].default_value=metal;p.inputs["Roughness"].default_value=rough;return m
COAT=mat("Coat | vivid Aurora teal",(.025,.34,.32));GOLD=mat("Trim | warm gold",(.72,.48,.16),.55,.38);SCARF=mat("HouseScarf | runtime recolor",(.95,.58,.12));CREST=mat("HouseEmblem | runtime recolor",(.95,.67,.18),.3);HAIR=mat("Hair | warm honey",(.91,.72,.43));FACE_TONE=mat("Face | warm porcelain",(.83,.58,.45));BOOT=mat("Boots | dark structured leather",(.055,.07,.085),.1,.45);DARK=mat("Gloves | deep teal",(.015,.12,.13));EYE=mat("Eyes | dark umber",(.05,.02,.01))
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
    x=side*.19
    parts.append(loft("Student trouser leg "+str(side),[(.12,.17,.18,x,0),(.35,.16,.17,x,0),(.62,.17,.18,x,0),(.72,.18,.18,x,0)],DARK,16))
    parts.append(loft("Student structured boot "+str(side),[(.025,.19,.27,x,-.08),(.13,.19,.26,x,-.07),(.25,.17,.2,x,0)],BOOT,16))
parts.append(loft("Student neck",[(1.5,.12,.12,0,0),(1.73,.12,.12,0,0)],FACE_TONE,16))
parts.append(ell("Student clean stylized face",(0,-.015,1.91),(.29,.27,.34),FACE_TONE))
for side in (-1,1):
    ell("Student ear",(side*.28,-.01,1.91),(.06,.07,.1),FACE_TONE);ell("Student eye",(side*.105,-.265,1.96),(.034,.022,.044),EYE)
ell("Student nose",(0,-.28,1.88),(.04,.05,.06),FACE_TONE)
ell("Student voluminous hair crown",(0,.02,2.12),(.34,.3,.22),HAIR)
# One continuous swept fringe sits into the crown; avoid detached lock volumes.
ell("Student swept fringe",(0,-.205,2.085),(.30,.105,.135),HAIR)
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
for s,l in [(-1,"L"),(1,"R")]:
    bone("thigh."+l,(s*.18,0,.68),(s*.18,0,.38),"pelvis");bone("shin."+l,(s*.18,0,.38),(s*.18,-.02,.14),"thigh."+l);bone("foot."+l,(s*.18,-.02,.14),(s*.18,-.26,.1),"shin."+l)
    bone("upper_arm."+l,(s*.28,0,1.42),(s*.53,0,1.12),"spine");bone("forearm."+l,(s*.53,0,1.12),(s*.62,-.02,.9),"upper_arm."+l);bone("hand."+l,(s*.62,-.02,.9),(s*.62,-.05,.78),"forearm."+l)
bpy.ops.object.mode_set(mode="OBJECT")
segments={b.name:(Vector(b.head_local),Vector(b.tail_local)) for b in ad.bones}
def nearest(p):
    out=[]
    for n,(a,b) in segments.items():
        d=b-a;t=max(0,min(1,(p-a).dot(d)/(d.length_squared or 1)));out.append(((p-(a+d*t)).length,n))
    return sorted(out)[:2]
def assign_pair(groups, vertex_index, point, bone_names):
    ranked=[]
    for bone_name in bone_names:
        a,b=segments[bone_name];direction=b-a
        t=max(0,min(1,(point-a).dot(direction)/(direction.length_squared or 1)))
        ranked.append(((point-(a+direction*t)).length,bone_name))
    ranked.sort()
    if len(ranked)==1:
        groups[ranked[0][1]].add([vertex_index],1.0,"REPLACE")
        return
    d0,n0=ranked[0];d1,n1=ranked[1]
    w=.75 if d0+d1<1e-6 else max(.55,min(.92,d1/(d0+d1)))
    groups[n0].add([vertex_index],w,"REPLACE")
    groups[n1].add([vertex_index],1-w,"ADD")

for o in [o for o in S.objects if o.type=="MESH" and o!=arm]:
    groups={n:o.vertex_groups.new(name=n) for n in segments}
    mesh_name=o.name.lower()
    for v in o.data.vertices:
        point=o.matrix_world@v.co
        if "continuous long academic coat" in mesh_name or "coat gold piping" in mesh_name or "coat brass button" in mesh_name:
            # The coat body follows pelvis/spine only. Never bind its hem or
            # side panels to thigh/arm bones: that caused stretched inner folds.
            spine_weight=max(0.0,min(1.0,(point.z-.62)/.86))
            spine_weight=spine_weight*spine_weight*(3-2*spine_weight)
            groups["pelvis"].add([v.index],1.0-spine_weight,"REPLACE")
            groups["spine"].add([v.index],spine_weight,"ADD")
        elif "shaped sleeve" in mesh_name:
            side="L" if mesh_name.endswith("-1") else "R"
            assign_pair(groups,v.index,point,["upper_arm."+side,"forearm."+side])
        elif "trouser leg" in mesh_name:
            side="L" if mesh_name.endswith("-1") else "R"
            assign_pair(groups,v.index,point,["thigh."+side,"shin."+side])
        elif "structured boot" in mesh_name:
            side="L" if mesh_name.endswith("-1") else "R"
            assign_pair(groups,v.index,point,["shin."+side,"foot."+side])
        elif "student glove" in mesh_name:
            groups["hand.L" if point.x<0 else "hand.R"].add([v.index],1.0,"REPLACE")
        elif "student neck" in mesh_name:
            groups["neck" if point.z<1.66 else "head"].add([v.index],1.0,"REPLACE")
        elif any(token in mesh_name for token in ("student clean stylized face","student ear","student eye","student nose","hair","swept fringe")):
            groups["head"].add([v.index],1.0,"REPLACE")
        elif "housesc arf" in mesh_name or "housesc arf" in mesh_name:
            groups["spine"].add([v.index],1.0,"REPLACE")
        elif "housesc arf" in mesh_name or "housesc arf" in mesh_name:
            groups["spine"].add([v.index],1.0,"REPLACE")
        elif "housesc" in mesh_name or "houseemblem" in mesh_name:
            groups["spine"].add([v.index],1.0,"REPLACE")
        else:
            near=nearest(point);d0,d1=near[0][0],near[1][0];w=.75 if d0+d1<1e-6 else max(.55,min(.92,d1/(d0+d1)))
            groups[near[0][1]].add([v.index],w,"REPLACE")
            groups[near[1][1]].add([v.index],1-w,"ADD")
    mod=o.modifiers.new("Smooth deformation","ARMATURE");mod.object=arm;o.parent=arm;parts.append(o)
# Merge skinned character parts by material after weight assignment. Every part
# shares the same armature and vertex-group names, so weights and animation remain.
source_meshes=[o for o in S.objects if o.type=="MESH"]
material_groups={}
for ob in source_meshes:
    if len(ob.data.materials)!=1 or ob.data.materials[0] is None:
        raise RuntimeError("Character mesh must have exactly one assigned material: %s" % ob.name)
    material_groups.setdefault(ob.data.materials[0].name,[]).append(ob)
for material_name, objects in material_groups.items():
    if len(objects)<2:
        continue
    bpy.ops.object.select_all(action="DESELECT")
    for ob in objects:
        ob.select_set(True)
    bpy.context.view_layer.objects.active=objects[0]
    bpy.ops.object.join()
    joined=objects[0]
    joined.name="AuroraStudent | "+material_name
    joined.data.name=joined.name+" mesh"
    joined.parent=arm
    armature_modifiers=[mod for mod in joined.modifiers if mod.type=="ARMATURE"]
    if len(armature_modifiers)!=1 or armature_modifiers[0].object!=arm:
        raise RuntimeError("Merged character mesh lost its single Aurora armature modifier: %s" % joined.name)
    missing_groups=[bone_name for bone_name in segments if joined.vertex_groups.get(bone_name) is None]
    if missing_groups:
        raise RuntimeError("Merged character mesh lost bone vertex groups: %s %r" % (joined.name,missing_groups))
merged_meshes=[o for o in S.objects if o.type=="MESH"]
if len(merged_meshes)>9:
    raise RuntimeError("Character batching failed: %d meshes remain for %d materials" % (len(merged_meshes),len(material_groups)))
print("PROTAGONIST_BATCHING",{"sourceMeshes":len(source_meshes),"mergedMeshes":len(merged_meshes),"materials":len(material_groups),"armature":"preserved","vertexGroups":"preserved"},flush=True)
# Joining mesh groups changes Blender's active object; restore the armature
# as the active pose object before keyframing the existing animation clips.
bpy.ops.object.select_all(action="DESELECT")
arm.select_set(True)
bpy.context.view_layer.objects.active=arm

# actions are separate named animation clips, all in-place (root never translated)
def action(name,keys):
    arm.animation_data_create();arm.animation_data.action=None
    bpy.ops.object.mode_set(mode="POSE")
    for p in arm.pose.bones:p.rotation_mode="XYZ"
    for frame,values in keys:
        S.frame_set(frame)
        for n,r in values.items():
            p=arm.pose.bones[n];p.rotation_euler=r;p.keyframe_insert(data_path="rotation_euler",frame=frame,group=n)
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
# review renders: front, three-quarter walk, cast
bpy.ops.object.camera_add(location=(3.2,-5.5,2.65));cam=bpy.context.object;cam.name="Character review";cam.rotation_euler=(Vector((0,0,1.05))-cam.location).to_track_quat("-Z","Y").to_euler();cam.data.type="ORTHO";cam.data.ortho_scale=3;S.camera=cam
bpy.ops.object.light_add(type="AREA",location=(-3,-4,5));light=bpy.context.object;light.data.energy=850;light.data.size=4;light.rotation_euler=(Vector((0,0,1))-light.location).to_track_quat("-Z","Y").to_euler()
def shot(frame,file):
    S.frame_set(frame);S.render.filepath=str(OUT/file);bpy.ops.render.render(write_still=True)
shot(1,"aurora_protagonist_preview.png");cam.location=(3.7,-4.7,2.6);cam.rotation_euler=(Vector((0,0,1.05))-cam.location).to_track_quat("-Z","Y").to_euler();shot(13,"protagonist_threequarter_walk.png");shot(12,"protagonist_castlume.png")
S.frame_start=1;S.frame_end=49;bpy.ops.wm.save_as_mainfile(filepath=str(OUT/"aurora_protagonist_rig.blend"))
bpy.ops.object.select_all(action="DESELECT");arm.select_set(True)
for o in S.objects:
    if o.type=="MESH":o.select_set(True)
bpy.context.view_layer.objects.active=arm
try:
    bpy.ops.export_scene.gltf(filepath=str(OUT/"aurora_protagonist_rig.glb"),export_format="GLB",use_selection=True,export_apply=True,export_yup=True,export_skins=True,export_animations=True,export_force_sampling=True,export_frame_range=True,export_nla_strips=True)
    _validate_rig_export()
except Exception:
    traceback.print_exc()
    raise
_EXPORT_DONE[0]=True
print("RIG_EXPORT",OUT,"clips Idle Walk CastLume","materials",SCARF.name,CREST.name)
