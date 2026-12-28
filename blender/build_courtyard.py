"""Autumn-twilight moss courtyard for Aurora RPG, Blender 4.2.9."""
# Final art pass: moss ground, organic slate path, layered firs, amber foliage and emissive gothic details.
import bpy, math, sys, json, random, os, atexit, struct, traceback
from pathlib import Path
from mathutils import Vector
import numpy as np
random.seed(41)
args=sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else []
OUT=Path(args[0]).resolve() if args else Path.cwd()/"exports"
OUT.mkdir(parents=True,exist_ok=True)
# Blender exits 0 after a Python exception unless --python-exit-code is set;
# fail the process if the GLB export never completed (run #721 silent loss).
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

def _validate_courtyard_export():
    # Essential nodes: Elowen's merged detail meshes (book mesh included).
    # The noticeboard/mural is merged into the static material groups, so its
    # GLB evidence is its parchment/cedar materials plus the meta obstacle.
    info = _validate_glb(OUT / "aurora_academy_courtyard.glb", "courtyard", 32768,
        ["elowen-illuminated-book", "elowen-layered-robe", "elowen-warm-complexion"],
        ["elowen-illuminated-amber-book", "old-parchment", "aged-red-cedar"])
    elowen_nodes = [n for n in info["nodes"] if n.startswith("elowen-")]
    if len(elowen_nodes) < 9:
        raise RuntimeError("courtyard GLB Elowen detail meshes missing: %r" % elowen_nodes)
    for extra in ("courtyard_meta.json", "courtyard_preview.png", "courtyard_facade_medallion.png"):
        artifact = OUT / extra
        if not artifact.is_file() or artifact.stat().st_size == 0:
            raise RuntimeError("courtyard artifact missing or empty: %s" % artifact)
    meta = json.loads((OUT / "courtyard_meta.json").read_text(encoding="utf8"))
    required_obstacles = {o["id"] for o in [{"id": "entrance-stairs", "minX": -3.4, "maxX": 3.4, "minZ": -12.3, "maxZ": -9.18}, {"id": "academy", "minX": -10.4, "maxX": 10.4, "minZ": -16, "maxZ": -11.85}, {"id": "cart", "minX": -10.75, "maxX": -7.25, "minZ": 1.55, "maxZ": 3.26}, {"id": "noticeboard", "minX": 7.4, "maxX": 9.8, "minZ": 0.7, "maxZ": 1.18}, {"id": "lantern1", "minX": -6.94, "maxX": -6.66, "minZ": -4.84, "maxZ": -4.56}, {"id": "lantern2", "minX": 6.66, "maxX": 6.94, "minZ": -4.84, "maxZ": -4.56}, {"id": "lantern3", "minX": 3.66, "maxX": 3.94, "minZ": 7.26, "maxZ": 7.54}, {"id": "bench-west", "minX": -9.3, "maxX": -6.7, "minZ": 6.69, "maxZ": 7.32}, {"id": "bench-east", "minX": 6.7, "maxX": 9.3, "minZ": 6.69, "maxZ": 7.32}, {"id": "elowen", "minX": -0.55, "maxX": 0.55, "minZ": -2.05, "maxZ": -0.95}, {"id": "pine-1", "minX": -19.397, "maxX": -16.603, "minZ": -13.397, "maxZ": -10.603}, {"id": "pine-2", "minX": -16.27, "maxX": -13.73, "minZ": -6.27, "maxZ": -3.73}, {"id": "pine-3", "minX": -19.397, "maxX": -16.603, "minZ": 2.603, "maxZ": 5.397}, {"id": "pine-4", "minX": -15.143, "maxX": -12.857, "minZ": 10.857, "maxZ": 13.143}, {"id": "pine-5", "minX": 12.857, "maxX": 15.143, "minZ": 10.857, "maxZ": 13.143}, {"id": "pine-6", "minX": 16.603, "maxX": 19.397, "minZ": 2.603, "maxZ": 5.397}, {"id": "pine-7", "minX": 13.73, "maxX": 16.27, "minZ": -6.27, "maxZ": -3.73}, {"id": "pine-8", "minX": 16.603, "maxX": 19.397, "minZ": -13.397, "maxZ": -10.603}, {"id": "pine-9", "minX": -12.016, "maxX": -9.984, "minZ": 7.984, "maxZ": 10.016}, {"id": "pine-10", "minX": 9.984, "maxX": 12.016, "minZ": 7.984, "maxZ": 10.016}, {"id": "deciduous-1", "minX": -16.419999999999998, "maxX": -15.979999999999999, "minZ": 8.28, "maxZ": 8.72}, {"id": "deciduous-2", "minX": 15.88, "maxX": 16.32, "minZ": -1.42, "maxZ": -0.98}, {"id": "deciduous-3", "minX": -16.72, "maxX": -16.28, "minZ": -3.4200000000000004, "maxZ": -2.98}, {"id": "deciduous-4", "minX": 13.28, "maxX": 13.72, "minZ": 10.28, "maxZ": 10.72}, {"id": "barrel", "minX": -15.53, "maxX": -14.47, "minZ": -0.53, "maxZ": 0.53}, {"id": "carriage", "minX": -15.42, "maxX": -11.58, "minZ": 13.25, "maxZ": 14.75}, {"id": "east-wall", "minX": 17.25, "maxX": 18.15, "minZ": -15.5, "maxZ": 15.5}, {"id": "west-wall", "minX": -18.15, "maxX": -17.25, "minZ": -15.5, "maxZ": 15.5}]}
    if {o.get("id") for o in meta.get("obstacles", [])} != required_obstacles:
        raise RuntimeError("courtyard meta obstacle set mismatch")
    print("COURTYARD_GLB_OK", {"bytes": info["bytes"], "meshes": info["meshCount"],
          "materials": info["materialCount"], "elowenNodes": elowen_nodes}, flush=True)
    return info
def _require_export():
    try:
        if not _EXPORT_DONE[0]:
            raise RuntimeError("courtyard GLB export never completed")
        _validate_courtyard_export()
    except Exception:
        traceback.print_exc()
        print("COURTYARD_EXPORT_MISSING_OR_INVALID", OUT / "aurora_academy_courtyard.glb", flush=True)
        os._exit(1)
atexit.register(_require_export)
bpy.ops.object.select_all(action="SELECT");bpy.ops.object.delete(use_global=False)
S=bpy.context.scene;S.render.engine="BLENDER_EEVEE_NEXT";S.render.resolution_x=1280;S.render.resolution_y=720;S.render.resolution_percentage=100;S.render.image_settings.file_format="PNG";S.view_settings.view_transform="AgX";S.world.color=(.08,.12,.19);S.world.use_nodes=True;world_bg=S.world.node_tree.nodes.get("Background");world_bg.inputs["Color"].default_value=(.025,.045,.085,1);world_bg.inputs["Strength"].default_value=.42
def image(name,size,kind):
    rng=np.random.default_rng(sum(map(ord,name)));noise=rng.normal(0,1,(size,size)).astype(np.float32)
    coarse=rng.normal(0,1,(size//16,size//16)).astype(np.float32);coarse=np.repeat(np.repeat(coarse,16,0),16,1)
    y,x=np.mgrid[0:size,0:size].astype(np.float32);x/=size;y/=size
    if kind=="ground":
        moss=np.stack([.105+noise*.018+coarse*.016,.17+noise*.024+coarse*.018,.105+noise*.014+coarse*.012],axis=-1)
        center=.5+.082*np.sin(y*math.tau*1.12)+.022*np.sin(y*math.tau*3.1)
        width=.13+.016*np.sin(y*math.tau*2.1)
        edge=np.clip((width-np.abs(x-center))/.04,0,1)
        path=edge*edge*(3-2*edge)
        slate=np.stack([.22+noise*.018+coarse*.01,.255+noise*.018+coarse*.012,.27+noise*.02+coarse*.012],axis=-1)
        a=moss*(1-path[...,None])+slate*path[...,None]
    else:
        base={"stone":(.43,.47,.49),"slate":(.10,.145,.20),"wood":(.29,.11,.065),"brass":(.58,.39,.15),"iron":(.065,.08,.095)}[kind]
        a=np.stack([np.full((size,size),c)+noise*.025+coarse*.012 for c in base],axis=-1)
    rgba=np.dstack([np.clip(a,0,1),np.ones((size,size),np.float32)])
    im=bpy.data.images.new(name,width=size,height=size,alpha=True);im.pixels.foreach_set(rgba.astype(np.float32).ravel());im.pack();return im
def mat(n,c,kind=None,metal=0,emit=None):
    m=bpy.data.materials.new(n);m.diffuse_color=(*c,1);m.use_nodes=True;p=m.node_tree.nodes.get("Principled BSDF");p.inputs["Base Color"].default_value=(*c,1);p.inputs["Roughness"].default_value=.78;p.inputs["Metallic"].default_value=metal
    if emit:p.inputs["Emission Color"].default_value=(*emit,1);p.inputs["Emission Strength"].default_value=.7
    if kind:
        t=m.node_tree.nodes.new("ShaderNodeTexImage");t.image=image(n+" procedural",512 if kind=="ground" else 256,kind);m.node_tree.links.new(t.outputs["Color"],p.inputs["Base Color"])
    return m
MOSS=mat("Deep moss ground",(.086,.135,.070),"ground");ST=mat("Academy stone",(.135,.170,.200),"stone");SL=mat("Slate roofing",(.10,.15,.21),"slate");WD=mat("Aged red cedar",(.270,.090,.020),"wood");BR=mat("Brushed brass",(.680,.330,.060),"brass",.65);IR=mat("Forged dark iron",(.065,.08,.095),"iron",.8);PN=mat("Deep evergreen",(.025,.14,.10));PN2=mat("Evergreen highlight",(.045,.21,.14));AM=mat("Autumn amber foliage",(.48,.22,.055));GL=mat("Amber window glass",(.95,.38,.08),None,0,(1,.25,.035));GL.node_tree.nodes.get("Principled BSDF").inputs["Emission Strength"].default_value=1.4;TE=mat("Neutral rune stone",(.34,.33,.27),None,.05);PAPER=mat("Old parchment",(.82,.72,.53));RED=mat("Oxblood cloth",(.38,.035,.05));EL=mat("Elowen layered robe",(.055,.13,.22));EL2=mat("Elowen teal mantle",(.055,.26,.28));ELHAIR=mat("Elowen chestnut hair",(.25,.085,.045));ELFACE=mat("Elowen warm complexion",(.72,.43,.31));BOOK=mat("Elowen illuminated amber book",(.82,.48,.13),None,.2,(1,.48,.14));BOOK.node_tree.nodes.get("Principled BSDF").inputs["Emission Strength"].default_value=2.2
EYEIVORY=mat("Elowen ivory sclera",(.90,.84,.72))
EYES=mat("Elowen deep eyes",(.055,.035,.026))
LIPS=mat("Elowen soft lips",(.48,.22,.20))
def finish(o,m,b=.035):
    o.data.materials.append(m)
    if b:
        q=o.modifiers.new("Soft bevel","BEVEL");q.width=b;q.segments=2;o.modifiers.new("Weighted normals","WEIGHTED_NORMAL")
    return o
def box(n,p,s,m,b=.04):
    bpy.ops.mesh.primitive_cube_add(size=1,location=p);o=bpy.context.object;o.name=n;o.dimensions=s;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);return finish(o,m,b)
def ball(n,p,s,m):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=8,location=p);o=bpy.context.object;o.name=n;o.scale=s;return finish(o,m,0)
def rod(n,a,b,r,m):
    a,b=Vector(a),Vector(b);d=b-a;bpy.ops.mesh.primitive_cylinder_add(vertices=8,radius=r,depth=d.length,location=(a+b)/2);o=bpy.context.object;o.name=n;o.rotation_mode="QUATERNION";o.rotation_quaternion=d.to_track_quat("Z","Y");return finish(o,m,0)
def cyl(n,p,r,d,m,v=16):
    bpy.ops.mesh.primitive_cylinder_add(vertices=v,radius=r,depth=d,location=p);o=bpy.context.object;o.name=n;return finish(o,m,.018)
# Moss ground and winding slate path texture.
box("Moss ground",(0,0,-.2),(42,34,.4),MOSS,.1)
bpy.ops.mesh.primitive_plane_add(size=2,location=(0,0,.012));g=bpy.context.object;g.name="Ground hero 1024";g.scale=(21,17,1);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);g.data.materials.append(MOSS)
# Hand-cut irregular pavers follow a single winding route; each outline is organic.
def paver(x,y,z,rx,ry):
    sides=random.randint(6,8);phase=random.random()*math.tau;outline=[]
    for i in range(sides):
        a=phase+math.tau*i/sides;scale=random.uniform(.82,1.12)
        outline.append((x+math.cos(a)*rx*scale,y+math.sin(a)*ry*scale))
    verts=[(px,py,z) for px,py in outline]+[(px,py,z+.095) for px,py in outline]
    faces=[tuple(range(sides-1,-1,-1)),tuple(range(sides,2*sides))]
    for i in range(sides):faces.append((i,(i+1)%sides,(i+1)%sides+sides,i+sides))
    me=bpy.data.meshes.new("Organic paver mesh");me.from_pydata(verts,[],faces);me.materials.append(ST);me.update()
    ob=bpy.data.objects.new("Organic slate paver",me);S.collection.objects.link(ob)
    bevel=ob.modifiers.new("Soft worn stone edge","BEVEL");bevel.width=.035;bevel.segments=2
    ob.modifiers.new("Paver weighted normals","WEIGHTED_NORMAL")
    return ob
for row in range(24):
    y=-14+row*1.2+random.uniform(-.12,.12)
    center=1.8*math.sin(y*.17)+.38*math.sin(y*.43)
    for col in range(-2,3):
        offset=col*1.28+random.uniform(-.22,.22)
        if abs(offset)<3.35:
            paver(center+offset,y,.025,random.uniform(.58,.86),random.uniform(.39,.62))
# Two-level academy, recessed portal, pointed amber windows, mansard slate roofs
box("Academy facade",(0,-14.2,4.1),(20,2,8.2),ST,.18);box("Academy foundation",(0,-13.1,.55),(20.8,2.5,1.1),SL,.08)
for x in (-9.3,-5.2,5.2,9.3):
    box("Carved pilaster",(x,-13.1,4),(.42,.45,7.8),SL,.05);box("Pilaster capital",(x,-13.2,7.9),(.8,.5,.25),BR,.04)
box("Portal recess",(0,-13.1,2.55),(4.7,.18,5.1),SL,.04);box("Portal timber doors",(0,-13.24,2.45),(3.35,.1,4.4),WD,.04)
for x in (-2.4,2.4):box("Portal brass jamb",(x,-13.35,2.6),(.3,.38,5.2),BR,.04)
box("Portal lintel",(0,-13.35,5.2),(5.1,.4,.4),BR,.05)
for i in range(5):box("Broad entrance stair",(0,-11.9+i*.58,.13+i*.13),(6.8,.8,.25+i*.035),SL,.04)
for z in (2.55,5.8):
    for x in (-7.4,-3.8,3.8,7.4):
        box("Lancet deep reveal",(x,-13.28,z),(1.35,.16,2.0),SL,.04);box("Amber pointed window",(x,-13.4,z),(1.0,.07,1.68),GL,.07)
        rod("Lancet arch",(x-.5,-13.43,z+.65),(x,-13.43,z+1.25),.06,BR);rod("Lancet arch",(x,-13.43,z+1.25),(x+.5,-13.43,z+.65),.06,BR)
for x in (-6.8,6.8):
    box("Mansard lower slate",(x,-14.2,8.45),(7,3.5,.4),SL,.12);box("Mansard upper slate",(x,-14.2,9.3),(7,2,.35),SL,.12)
    for dx in (-2.2,0,2.2):
        box("Dormer stone",(x+dx,-15.25,9.2),(1.2,.4,1.35),ST,.04);box("Dormer amber pane",(x+dx,-15.48,9.28),(.7,.05,.8),GL,.04)
for x in (-10.2,10.2):
    cyl("Academy tower shaft",(x,-13.8,5),1.25,10,ST);cyl("Tower slate crown",(x,-13.8,10.2),1.5,.4,SL)
    bpy.ops.mesh.primitive_cone_add(vertices=12,radius1=1.05,radius2=.04,depth=2.6,location=(x,-13.8,12));finish(bpy.context.object,SL,0)
# neutral stone and gold medallion inlaid into paving
# Entrance medallion is embedded into the threshold approach, not under the teacher.
cyl("Medallion outer brass",(0,-8.4,.12),1.5,.14,BR,48);cyl("Medallion neutral inlay",(0,-8.4,.21),1.27,.07,TE,48);cyl("Medallion inner ring",(0,-8.4,.26),.9,.035,BR,48)
for i in range(8):
    a=i*math.tau/8;ball("Medallion star",(math.cos(a)*1.05,-8.4+math.sin(a)*1.05,.29),(.07,.07,.04),GL)
def needle_mass(name,center,axis,length,width,material):
    direction=Vector(axis).normalized()
    side=direction.cross(Vector((0,0,1)))
    if side.length<.01:side=direction.cross(Vector((0,1,0)))
    side.normalize();up=side.cross(direction).normalized()
    profiles=[(0,.08),(.18,.68),(.46,1.0),(.73,.62),(1,0)]
    verts=[];faces=[];segments=6
    for t,radius in profiles:
        c=Vector(center)+direction*length*t
        for j in range(segments):
            a=math.tau*j/segments
            verts.append(tuple(c+side*(math.cos(a)*width*radius)+up*(math.sin(a)*width*.48*radius)))
    for ring in range(len(profiles)-1):
        for j in range(segments):
            a=ring*segments+j;b=ring*segments+(j+1)%segments
            faces.append((a,b,b+segments,a+segments))
    faces.extend([tuple(range(segments-1,-1,-1)),tuple((len(profiles)-1)*segments+j for j in range(segments))])
    me=bpy.data.meshes.new(name+" mesh");me.from_pydata(verts,[],faces);me.materials.append(material);me.update()
    ob=bpy.data.objects.new(name,me);S.collection.objects.link(ob)
    for poly in me.polygons:poly.use_smooth=True
    return ob
def pine(x,y,s):
    rod("Pine trunk",(x,y,0),(x+.12*s,y,3.5*s),.15*s,WD)
    for level in range(5):
        z=(.62+level*.54)*s
        count=5 if level<3 else 4
        for k in range(count):
            a=math.tau*k/count+level*.37+random.uniform(-.12,.12)
            L=(1.62-level*.16)*s*random.uniform(.82,1.18)
            start=(x+.08*s,y,z-.08*s)
            end=(x+math.cos(a)*L,y+math.sin(a)*L,z+.34*s)
            axis=Vector(end)-Vector(start)
            rod("Swept fir branch",start,end,.045*s,WD if level==0 else PN)
            center=(Vector(start)+Vector(end))*.52
            needle_mass("Layered evergreen spray",center,axis,L*.9,.38*s,PN if k%3 else PN2)
            # Exposed evergreen sprays keep their clean silhouette.
for x,y,s in [(-18,-12,1.1),(-15,-5,1),(-18,4,1.1),(-14,12,.9),(14,12,.9),(18,4,1.1),(15,-5,1),(18,-12,1.1),(-11,9,.8),(11,9,.8)]:pine(x,y,s)
def deciduous(x,y,s):
    rod("Autumn tree trunk",(x,y,0),(x+.22*s,y,4.2*s),.16*s,WD)
    for i in range(5):
        side=-1 if i%2 else 1
        a=(x+.22*s,y,2.0*s+i*.28*s);b=(x+side*(.85+i*.08)*s,y+.12*s,(2.9+i*.34)*s)
        rod("Autumn branch",a,b,.07*s,WD)
        ball("Amber autumn canopy",(b[0]+side*.22*s,b[1],b[2]+.18*s),(.58*s,.48*s,.56*s),AM)
for x,y,s in [(-16.2,8.5,1.05),(16.1,-1.2,1.0),(-16.5,-3.2,.92),(13.5,10.5,.9)]:
    deciduous(x,y,s)
for side in (-1,1):
    x=side*17.7;box("Low perimeter wall",(x,0,.52),(.6,31,1.04),ST,.06)
    for y in range(-15,16,3):
        box("Carved stone pillar",(x,y,1.15),(.9,.9,2.1),ST,.08);box("Brass pillar cap",(x,y,2.23),(.72,.72,.12),BR,.025)
        for yy in (y-.9,y,y+.9):rod("Forged fence picket",(x-side*.3,yy,.3),(x-side*.3,yy,1.65),.035,IR)
        rod("Fence rail",(x-side*.3,y-.95,.85),(x-side*.3,y+.95,.85),.05,IR)
# exactly three interactive lantern props
lanterns=[(-6.8,-4.7),(6.8,-4.7),(3.8,7.4)]
for i,(x,y) in enumerate(lanterns,1):
    cyl("Lantern%d iron post"%i,(x,y,1.55),.09,3.1,IR);cyl("Lantern%d brass collar"%i,(x,y,2.9),.22,.12,BR)
    box("Lantern%d amber glass"%i,(x,y,3.25),(.45,.45,.7),GL,.07)
    for dx in (-.22,.22):
        for dy in (-.22,.22):
            rod("Lantern%d brass cage upright"%i,(x+dx,y+dy,2.94),(x+dx,y+dy,3.57),.022,BR)
    for z in (2.98,3.54):
        for dx in (-.22,.22):rod("Lantern%d brass cage rail"%i,(x+dx,y-.22,z),(x+dx,y+.22,z),.022,BR)
        for dy in (-.22,.22):rod("Lantern%d brass cage rail"%i,(x-.22,y+dy,z),(x+.22,y+dy,z),.022,BR)
    cyl("Lantern%d brass crown"%i,(x,y,3.61),.34,.12,BR,8)
    cyl("Lantern%d brass crown"%i,(x,y,3.68),.34,.12,BR,8)
    bpy.ops.object.light_add(type="POINT",location=(x,y,3.25));lamp_light=bpy.context.object;lamp_light.name="Lantern%d warm pool"%i;lamp_light.data.energy=70;lamp_light.data.color=(1,.38,.12);lamp_light.data.shadow_soft_size=1.25
# story props: noticeboard, cart with parcels/books, benches, barrel, distant carriage
box("Noticeboard timber kiosk",(8.6,1,1.5),(2.4,.35,2.6),WD,.06);box("Noticeboard parchment",(8.6,.79,1.6),(2,.07,2.05),PAPER,.02)
for i in range(4):box("Pinned parchment scroll",(8.0+i*.38,.72,1.15+(i%2)*.6),(.26,.035,.5),PAPER,.015)
box("Noticeboard slate canopy",(8.6,.98,2.95),(2.8,.8,.16),SL,.04)
box("Cart red cedar bed",(-9,2.5,.6),(3.2,1.5,.28),WD,.05)
for x in (-10.2,-7.8):cyl("Cart iron wheel",(x,2.5,.42),.55,.15,IR,16)
for x,y in [(-9.7,2.2),(-8.7,2.3),(-9.1,2.9)]:box("Cart packed crate",(x,y,1.15),(.85,.72,.85),WD,.04)
box("Cart oxblood blanket",(-9,2,1.62),(2.3,.9,.12),RED,.04)
for i in range(3):box("Cart book",(-9.6+i*.48,1.8,1.75),(.38,.52,.1),BR,.015)
for x,y in [(-8,7),(8,7)]:
    box("Bench wooden seat",(x,y,.6),(2.6,.62,.16),WD,.04);box("Bench back",(x,y+.25,1.02),(2.6,.14,.8),WD,.04)
    for dx in (-.9,.9):box("Bench iron leg",(x+dx,y,.3),(.14,.45,.58),IR,.02)
    box("Bench book",(x+.4,y-.15,.81),(.4,.28,.08),BR,.01)
cyl("Barrel wood body",(-15,0,.52),.5,1.04,WD,12)
for z in (.12,.5,.92):cyl("Barrel iron hoop",(-15,0,z),.53,.06,IR,12)
box("Distant carriage",(-13.5,14,.9),(3.5,1.5,1.35),WD,.08)
for x in (-14.8,-12.2):cyl("Carriage wheel",(x,14,.55),.62,.13,IR,16)
# Blender-authored Elowen: layered robe, gold collar, chestnut hair and illuminated field book.
cyl("Rune dais",(0,-1.5,.05),1.7,.08,TE,32)
cyl("elowen-layered-robe",(0,-1.5,1.02),.50,1.82,EL,24)
cyl("elowen-outer-mantle",(0,-1.52,1.04),.43,1.56,EL2,24)
cyl("elowen-gold-robe-hem",(0,-1.5,.20),.51,.09,BR,32)
bpy.ops.mesh.primitive_torus_add(major_radius=.28,minor_radius=.055,major_segments=24,minor_segments=8,location=(0,-1.5,1.68),rotation=(math.pi/2,0,0));finish(bpy.context.object,BR,.008);bpy.context.object.name="elowen-gold-collar"
cyl("elowen-neck",(0,-1.52,1.68),.13,.27,ELFACE,16)
ball("elowen-face",(0,-1.52,1.95),(.27,.25,.32),ELFACE)
ball("elowen-swept-hair",(0,-1.49,2.16),(.32,.29,.23),ELHAIR)
# Distinct facial landmarks make Elowen readable at the normal gameplay camera.
for side in (-1,1):
    ball("elowen-ear",(side*.255,-1.55,1.94),(.06,.075,.085),ELFACE)
    ball("elowen-eye-ivory",(side*.095,-1.754,1.985),(.056,.035,.039),EYEIVORY)
    ball("elowen-eye-iris",(side*.095,-1.785,1.985),(.027,.018,.028),EYES)
    ball("elowen-eye-highlight",(side*.085,-1.802,1.999),(.009,.006,.009),EYEIVORY)
    rod("elowen-eyebrow",(side*.05,-1.765,2.055),(side*.145,-1.75,2.072),.018,ELHAIR)
    ball("elowen-cheek-blush",(side*.17,-1.766,1.89),(.045,.012,.026),LIPS)
    ball("elowen-long-hair-lock",(side*.24,-1.54,1.83),(.10,.13,.34),ELHAIR)
    ball("elowen-swept-bang",(side*.105,-1.72,2.12),(.14,.075,.095),ELHAIR)
    rod("elowen-robe-sleeve",(side*.31,-1.52,1.48),(side*.55,-1.83,1.08),.12,EL2)
    ball("elowen-hand",(side*.56,-1.86,1.06),(.105,.085,.12),ELFACE)
    ball("elowen-boot",(side*.19,-2.05,.12),(.16,.25,.11),IR)
ball("elowen-nose",(0,-1.79,1.93),(.035,.045,.058),ELFACE)
rod("elowen-mouth",(-.058,-1.782,1.842),(.058,-1.782,1.842),.012,LIPS)
# Fine gold details define the uniform without competing with the face or book.
bpy.ops.mesh.primitive_torus_add(major_radius=.49,minor_radius=.022,major_segments=32,minor_segments=6,location=(0,-1.5,.82));finish(bpy.context.object,BR,.004);bpy.context.object.name="elowen-gold-waist-sash"
for button_z in (.92,1.16,1.40):
    ball("elowen-gold-robe-button",(0,-2.025,button_z),(.032,.018,.032),BR)
box("elowen-illuminated-book",(.56,-1.92,1.18),(.34,.12,.42),BOOK,.025)
box("elowen-book-pages",(.56,-2.0,1.18),(.28,.035,.34),PAPER,.012)
rod("elowen-book-gold-spine",(.39,-2.0,.99),(.39,-2.0,1.37),.018,BR)
ball("elowen-book-clasp",(.56,-2.005,1.18),(.045,.014,.055),BR)
# Ambient occlusion is baked after static material merging, directly into the active
# vertex-color layer exported as glTF COLOR_0. Warm/cool contrast is already in
# the moss/slate ground texture and emissive amber material textures.
# Exportable single source of truth for navigation/collision anchors.
meta={"buildRevision":"aurora-final-performance-art-v1","visualStyle":"autumn-twilight-moss","geometryBudget":{"minTriangles":40000,"maxTriangles":60000,"maxDrawGroups":25},"bounds":{"minX":-18.15,"maxX":18.15,"minZ":-15.5,"maxZ":15.5},"walkable":[{"minX":-12,"maxX":12,"minZ":-12,"maxZ":13}],
"obstacles":[{"id":"entrance-stairs","minX":-3.4,"maxX":3.4,"minZ":-12.3,"maxZ":-9.18},{"id":"academy","minX":-10.4,"maxX":10.4,"minZ":-16,"maxZ":-11.85},{"id":"cart","minX":-10.75,"maxX":-7.25,"minZ":1.55,"maxZ":3.26},{"id":"noticeboard","minX":7.4,"maxX":9.8,"minZ":0.7,"maxZ":1.18},{"id":"lantern1","minX":-6.94,"maxX":-6.66,"minZ":-4.84,"maxZ":-4.56},{"id":"lantern2","minX":6.66,"maxX":6.94,"minZ":-4.84,"maxZ":-4.56},{"id":"lantern3","minX":3.66,"maxX":3.94,"minZ":7.26,"maxZ":7.54},{"id":"bench-west","minX":-9.3,"maxX":-6.7,"minZ":6.69,"maxZ":7.32},{"id":"bench-east","minX":6.7,"maxX":9.3,"minZ":6.69,"maxZ":7.32},{"id":"elowen","minX":-0.55,"maxX":0.55,"minZ":-2.05,"maxZ":-0.95},{"id":"pine-1","minX":-19.397,"maxX":-16.603,"minZ":-13.397,"maxZ":-10.603},{"id":"pine-2","minX":-16.27,"maxX":-13.73,"minZ":-6.27,"maxZ":-3.73},{"id":"pine-3","minX":-19.397,"maxX":-16.603,"minZ":2.603,"maxZ":5.397},{"id":"pine-4","minX":-15.143,"maxX":-12.857,"minZ":10.857,"maxZ":13.143},{"id":"pine-5","minX":12.857,"maxX":15.143,"minZ":10.857,"maxZ":13.143},{"id":"pine-6","minX":16.603,"maxX":19.397,"minZ":2.603,"maxZ":5.397},{"id":"pine-7","minX":13.73,"maxX":16.27,"minZ":-6.27,"maxZ":-3.73},{"id":"pine-8","minX":16.603,"maxX":19.397,"minZ":-13.397,"maxZ":-10.603},{"id":"pine-9","minX":-12.016,"maxX":-9.984,"minZ":7.984,"maxZ":10.016},{"id":"pine-10","minX":9.984,"maxX":12.016,"minZ":7.984,"maxZ":10.016},{"id":"deciduous-1","minX":-16.419999999999998,"maxX":-15.979999999999999,"minZ":8.28,"maxZ":8.72},{"id":"deciduous-2","minX":15.88,"maxX":16.32,"minZ":-1.42,"maxZ":-0.98},{"id":"deciduous-3","minX":-16.72,"maxX":-16.28,"minZ":-3.4200000000000004,"maxZ":-2.98},{"id":"deciduous-4","minX":13.28,"maxX":13.72,"minZ":10.28,"maxZ":10.72},{"id":"barrel","minX":-15.53,"maxX":-14.47,"minZ":-0.53,"maxZ":0.53},{"id":"carriage","minX":-15.42,"maxX":-11.58,"minZ":13.25,"maxZ":14.75},{"id":"east-wall","minX":17.25,"maxX":18.15,"minZ":-15.5,"maxZ":15.5},{"id":"west-wall","minX":-18.15,"maxX":-17.25,"minZ":-15.5,"maxZ":15.5}],
"anchors":{"spawn":{"x":1.5,"z":8},"elowen":{"x":0,"z":-1.5},"portal":{"x":0,"z":-10.8},"noticeboard":{"x":8.6,"z":1.8},"lantern1":{"x":-6.8,"z":-4.7},"lantern2":{"x":6.8,"z":-4.7},"lantern3":{"x":3.8,"z":7.4}}}
(OUT/"courtyard_meta.json").write_text(json.dumps(meta,indent=2),encoding="utf8")
# geometric review renders: game iso + facade/medallion close
def cam(name,loc,target,scale):
    bpy.ops.object.camera_add(location=loc);c=bpy.context.object;c.name=name;c.rotation_euler=(Vector(target)-c.location).to_track_quat("-Z","Y").to_euler();c.data.type="ORTHO";c.data.ortho_scale=scale;return c
bpy.ops.object.light_add(type="AREA",location=(-8,-5,22));L=bpy.context.object;L.data.energy=6200;L.data.shape="DISK";L.data.size=18;L.data.color=(.72,.82,1.0);L.rotation_euler=(Vector((0,0,0))-L.location).to_track_quat("-Z","Y").to_euler()
for wx in (-7.4,-3.8,3.8,7.4):
    bpy.ops.object.light_add(type="POINT",location=(wx,-12.9,4.2));window_light=bpy.context.object;window_light.name="Amber lancet window glow";window_light.data.energy=95;window_light.data.color=(1,.34,.1);window_light.data.shadow_soft_size=1.8
S.camera=cam("Review | isometric game",(27,-32,27),(0,-1,2),43);S.render.filepath=str(OUT/"courtyard_preview.png");bpy.ops.render.render(write_still=True)
S.camera=cam("Review | courtyard looking south to facade",(0,6,10),(0,-11,4.5),28);S.render.filepath=str(OUT/"courtyard_facade_medallion.png");bpy.ops.render.render(write_still=True)
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/"aurora_academy_courtyard.blend"))
# Export-only consolidation: apply per-object modifiers, then join static geometry
# by material. Preserve material slots and point-domain vertex colors.
groups={}
for ob in [o for o in S.objects if o.type=="MESH"]:
    bpy.context.view_layer.objects.active=ob
    ob.select_set(True)
    for mod in list(ob.modifiers):
        try: bpy.ops.object.modifier_apply(modifier=mod.name)
        except Exception: pass
    ob.select_set(False)
    if ob.name.lower().startswith("elowen"):
        key=("__ELOWEN__",)+tuple(sorted(m.name for m in ob.data.materials if m))
    else:
        key=tuple(sorted(m.name for m in ob.data.materials if m))
    groups.setdefault(key,[]).append(ob)
for key, objects in groups.items():
    if len(objects)<2:
        if objects and key and key[0]=="__ELOWEN__":
            raw_name=objects[0].name.lower().replace(" ","-")
            objects[0].name=raw_name if raw_name.startswith("elowen-") else "elowen-"+raw_name
        continue
    bpy.ops.object.select_all(action="DESELECT")
    for ob in objects: ob.select_set(True)
    bpy.context.view_layer.objects.active=objects[0]
    bpy.ops.object.join()
    joined=objects[0]
    if key and key[0]=="__ELOWEN__":
        material_name=joined.data.materials[0].name.lower().replace(" ","-") if joined.data.materials else "teacher-detail"
        if material_name.startswith("elowen-"):material_name=material_name[len("elowen-"):]
        joined.name="elowen-"+material_name
    else:
        joined.name="STATIC_MERGED__"+"__".join(key)
# Enforce a 40k–60k triangle budget after static material merging.
def triangle_count():
    return sum(max(1,len(poly.vertices)-2) for ob in S.objects if ob.type=="MESH" for poly in ob.data.polygons)
before_triangles=triangle_count()
if before_triangles>60000:
    reduction=max(.05,min(1.0,42000.0/before_triangles))
    for ob in [o for o in S.objects if o.type=="MESH"]:
        tri=sum(max(1,len(poly.vertices)-2) for poly in ob.data.polygons)
        if tri>200:
            dec=ob.modifiers.new("Global 42k triangle budget","DECIMATE")
            dec.ratio=reduction;dec.use_collapse_triangulate=True
            bpy.context.view_layer.objects.active=ob
            bpy.ops.object.modifier_apply(modifier=dec.name)
final_triangles=triangle_count()
if not 40000<=final_triangles<=60000:
    raise RuntimeError("Courtyard triangle budget outside 40k–60k: %d (before=%d)"%(final_triangles,before_triangles))
draw_groups=sum(1 for ob in S.objects if ob.type=="MESH")
if draw_groups>25:
    raise RuntimeError("Static material merge exceeds 25 mesh groups: %d"%draw_groups)
meta["geometryBudget"].update({"actualTriangles":final_triangles,"actualDrawGroups":draw_groups})
meta["bake"]={"ambientOcclusion":"Cycles AO multiplied into baseColor textures","warmCoolContrast":"moss/slate ground albedo texture"}
(OUT/"courtyard_meta.json").write_text(json.dumps(meta,indent=2),encoding="utf8")
print("COURTYARD_BUDGET",{"triangles":final_triangles,"drawGroups":draw_groups,"before":before_triangles})
# Cycles AO bake directly into the final base-color textures.
# Each material gets a temporary AO image; its grayscale result is multiplied
# into a private copy of the albedo texture before the GLB export.
previous_engine=S.render.engine
S.render.engine="CYCLES"
S.cycles.device="CPU"
S.cycles.samples=12
S.render.bake.target="IMAGE_TEXTURES"
S.render.bake.margin=4
S.render.bake.max_ray_distance=4.0
baked_ao_count=0
baked_material_count=0
for ob in [o for o in S.objects if o.type=="MESH" and len(o.data.polygons)>0]:
    bpy.ops.object.select_all(action="DESELECT")
    ob.select_set(True)
    bpy.context.view_layer.objects.active=ob
    if not ob.data.uv_layers:
        bpy.ops.object.mode_set(mode="EDIT")
        bpy.ops.mesh.select_all(action="SELECT")
        bpy.ops.uv.smart_project(island_margin=0.015)
        bpy.ops.object.mode_set(mode="OBJECT")
    else:
        ob.data.uv_layers.active_index=0
    targets=[]
    for mat in [m for m in ob.data.materials if m]:
        if not mat.use_nodes:
            mat.use_nodes=True
        nt=mat.node_tree
        bsdf=next((n for n in nt.nodes if n.type=="BSDF_PRINCIPLED"),None)
        if bsdf is None:
            continue
        base_socket=bsdf.inputs["Base Color"]
        base_link=next((l for l in nt.links if l.to_socket==base_socket),None)
        base_node=base_link.from_node if base_link and base_link.from_node.type=="TEX_IMAGE" else None
        if base_node and base_node.image:
            base_copy=base_node.image.copy()
        else:
            color=tuple(base_socket.default_value)
            base_copy=bpy.data.images.new(mat.name+"_AO_Baked_Base",width=256,height=256,alpha=True,float_buffer=False)
            base_pixels=np.ones((256*256,4),dtype=np.float32)
            base_pixels[:,:3]=color[:3]
            base_copy.pixels.foreach_set(base_pixels.reshape(-1))
            base_node=nt.nodes.new("ShaderNodeTexImage")
            base_node.image=base_copy
            if base_link:
                nt.links.remove(base_link)
            nt.links.new(base_node.outputs["Color"],base_socket)
        width,height=base_copy.size
        ao_img=bpy.data.images.new(mat.name+"_AO_Bake",width=width,height=height,alpha=True,float_buffer=False)
        ao_img.colorspace_settings.name="Non-Color"
        ao_node=nt.nodes.new("ShaderNodeTexImage")
        ao_node.image=ao_img
        for node in nt.nodes:
            node.select=False
        ao_node.select=True
        nt.nodes.active=ao_node
        targets.append((nt,ao_node,ao_img,base_node,base_copy))
    if not targets:
        continue
    bpy.ops.object.bake(type="AO")
    for nt,ao_node,ao_img,base_node,base_copy in targets:
        ao_data=np.empty(len(ao_img.pixels),dtype=np.float32)
        base_data=np.empty(len(base_copy.pixels),dtype=np.float32)
        ao_img.pixels.foreach_get(ao_data)
        base_copy.pixels.foreach_get(base_data)
        ao_pixels=ao_data.reshape((-1,4))
        base_pixels=base_data.reshape((-1,4))
        occlusion=np.clip(ao_pixels[:,0:1],.38,1.0)
        base_pixels[:,:3]*=occlusion
        base_copy.pixels.foreach_set(base_pixels.reshape(-1))
        base_copy.pack()
        base_node.image=base_copy
        nt.nodes.remove(ao_node)
        nt.nodes.active=base_node
        bpy.data.images.remove(ao_img)
        baked_material_count+=1
    baked_ao_count+=1
bpy.ops.object.select_all(action="DESELECT")
S.render.engine=previous_engine
if baked_ao_count<1 or baked_material_count<1:
    raise RuntimeError("No ambient-occlusion base textures were baked")
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/"aurora_academy_courtyard.blend"))
print("AO_BAKE",{"objects":baked_ao_count,"materials":baked_material_count,"target":"BASE_COLOR_TEXTURES","samples":12})
S.render.filepath=str(OUT/"courtyard_facade_medallion.png")
bpy.ops.render.render(write_still=True)
bpy.ops.object.select_all(action="SELECT")
try:
    bpy.ops.export_scene.gltf(filepath=str(OUT/"aurora_academy_courtyard.glb"),export_format="GLB",export_apply=True,export_yup=True,export_attributes=True,export_materials="EXPORT")
    _validate_courtyard_export()
except Exception:
    traceback.print_exc()
    raise
_EXPORT_DONE[0]=True
print("COURTYARD_EXPORT",OUT,"AO base textures enabled","META",OUT/"courtyard_meta.json")
