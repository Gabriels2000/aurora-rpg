"""Build the fixed Aurora student base rig for Blender 4.2.9.
This is a rig prototype with IK controls; it intentionally contains no walk cycle.
Run: blender --background --python blender/build_protagonist_rig.py -- /output/path
"""
import bpy
import math
import sys
from pathlib import Path
from mathutils import Vector

args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = Path(args[0]).expanduser().resolve() if args else (Path.cwd() / "exports").resolve()
OUT.mkdir(parents=True, exist_ok=True)
BLEND_OUT = OUT / "aurora_protagonist_rig.blend"
GLB_OUT = OUT / "aurora_protagonist_rig.glb"
PREVIEW_OUT = OUT / "aurora_protagonist_preview.png"

bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)

def make_mat(name, color, roughness=0.82, metallic=0.0):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*color, 1.0)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    return m

ROBE = make_mat("Uniform | midnight blue", (0.10, 0.17, 0.29))
TRIM = make_mat("Uniform | warm brass", (0.62, 0.43, 0.18), 0.48, 0.35)
SHIRT = make_mat("Shirt | winter ivory", (0.78, 0.78, 0.70))
SKIN = make_mat("Skin | neutral warm", (0.63, 0.39, 0.28))
HAIR = make_mat("Hair | chestnut", (0.16, 0.09, 0.065))
BOOTS = make_mat("Boots | dark leather", (0.12, 0.10, 0.09))
SCARF = make_mat("Scarf | muted teal", (0.12, 0.36, 0.37))

# ---------- Armature ----------
arm_data = bpy.data.armatures.new("Aurora Student Rig")
arm = bpy.data.objects.new("Aurora Student | Rig", arm_data)
bpy.context.collection.objects.link(arm)
bpy.context.view_layer.objects.active = arm
arm.select_set(True)
arm.show_in_front = True
bpy.ops.object.mode_set(mode="EDIT")

def add_bone(name, head, tail, parent=None, deform=True):
    b = arm_data.edit_bones.new(name)
    b.head = head
    b.tail = tail
    b.use_deform = deform
    if parent:
        b.parent = arm_data.edit_bones[parent]
        b.use_connect = False
    return b

add_bone("root", (0, 0, 0.0), (0, 0, 0.18), None, False)
add_bone("pelvis", (0, 0, 0.82), (0, 0, 1.08), "root")
add_bone("spine", (0, 0, 1.02), (0, 0, 1.52), "pelvis")
add_bone("neck", (0, 0, 1.52), (0, 0, 1.70), "spine")
add_bone("head", (0, 0, 1.70), (0, 0, 2.08), "neck")

for side, sign in (("L", -1), ("R", 1)):
    x = sign * 0.13
    add_bone("thigh." + side, (x, 0, 0.93), (x, 0, 0.52), "pelvis")
    add_bone("shin." + side, (x, 0, 0.52), (x, 0, 0.13), "thigh." + side)
    add_bone("foot." + side, (x, 0, 0.13), (x, 0.23, 0.08), "shin." + side)
    shoulder = sign * 0.28
    elbow = sign * 0.43
    add_bone("upper_arm." + side, (shoulder, 0, 1.48), (elbow, 0, 1.20), "spine")
    add_bone("forearm." + side, (elbow, 0, 1.20), (sign * 0.45, 0, 0.96), "upper_arm." + side)
    add_bone("hand." + side, (sign * 0.45, 0, 0.96), (sign * 0.45, 0.08, 0.86), "forearm." + side)
    add_bone("foot_ik." + side, (x, 0.15, 0.08), (x, 0.34, 0.08), "root", False)
    add_bone("knee_pole." + side, (x, -0.48, 0.55), (x, -0.62, 0.55), "root", False)

bpy.ops.object.mode_set(mode="OBJECT")

# ---------- Mesh parts with rigid per-part weights ----------
parts = []
bpy.context.scene.cursor.location = (0, 0, 0)

def part(name, bone_name, loc, scale, material, rotation=(0, 0, 0), segments=12, rings=8):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=rings, radius=1, location=loc)
    obj = bpy.context.object
    obj.name = name
    obj.scale = scale
    obj.rotation_euler = rotation
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    obj.data.materials.append(material)
    group = obj.vertex_groups.new(name=bone_name)
    group.add(list(range(len(obj.data.vertices))), 1.0, "REPLACE")
    bpy.ops.object.origin_set(type="ORIGIN_CURSOR")
    parts.append(obj)
    return obj

# Robe silhouette, torso, shoulders and collar.
part("Robe torso", "spine", (0, 0, 1.32), (0.34, 0.22, 0.43), ROBE)
part("Robe hem", "pelvis", (0, 0, 0.98), (0.31, 0.22, 0.25), ROBE)
part("Shirt collar", "spine", (0, -0.005, 1.57), (0.19, 0.19, 0.11), SHIRT)
part("Scarf", "spine", (0, -0.20, 1.43), (0.12, 0.045, 0.25), SCARF)
part("Scarf tail", "spine", (0.12, -0.20, 1.27), (0.07, 0.045, 0.22), SCARF)
part("Belt clasp", "pelvis", (0, -0.224, 1.02), (0.075, 0.025, 0.07), TRIM)

# Head and hair.
part("Head", "head", (0, 0, 1.83), (0.22, 0.21, 0.26), SKIN)
part("Hair cap", "head", (0, 0.005, 2.00), (0.225, 0.215, 0.13), HAIR)
part("Hair fringe", "head", (0, -0.18, 1.94), (0.15, 0.055, 0.08), HAIR)

# Arms and hands.
for side, sign in (("L", -1), ("R", 1)):
    part("Upper sleeve " + side, "upper_arm." + side,
         (sign * 0.36, 0, 1.34), (0.14, 0.14, 0.25), ROBE,
         rotation=(0, sign * math.radians(28), 0))
    part("Forearm sleeve " + side, "forearm." + side,
         (sign * 0.44, 0, 1.08), (0.115, 0.12, 0.21), ROBE)
    part("Hand " + side, "hand." + side,
         (sign * 0.45, -0.005, 0.90), (0.09, 0.075, 0.105), SKIN)

# Legs and boots.
for side, sign in (("L", -1), ("R", 1)):
    x = sign * 0.13
    part("Trouser upper " + side, "thigh." + side,
         (x, 0, 0.72), (0.15, 0.15, 0.28), ROBE)
    part("Trouser lower " + side, "shin." + side,
         (x, 0, 0.32), (0.115, 0.12, 0.25), ROBE)
    part("Boot " + side, "foot." + side,
         (x, 0.09, 0.09), (0.13, 0.22, 0.09), BOOTS)

# Join all weighted parts into one skinned mesh.
bpy.ops.object.select_all(action="DESELECT")
for obj in parts:
    obj.select_set(True)
bpy.context.view_layer.objects.active = parts[0]
bpy.ops.object.join()
body = bpy.context.object
body.name = "Aurora Student | Skinned Mesh"
modifier = body.modifiers.new("Student Armature", "ARMATURE")
modifier.object = arm
body.parent = arm

# ---------- Leg IK controls ----------
for side in ("L", "R"):
    ik = arm.pose.bones["shin." + side].constraints.new("IK")
    ik.name = "Foot lock IK " + side
    ik.target = arm
    ik.subtarget = "foot_ik." + side
    ik.pole_target = arm
    ik.pole_subtarget = "knee_pole." + side
    ik.chain_count = 2
    ik.use_stretch = False
    ik.pole_angle = math.radians(90)

# Rig smoke assertions.
required_bones = [
    "root", "pelvis", "spine", "neck", "head",
    "thigh.L", "shin.L", "foot.L", "thigh.R", "shin.R", "foot.R",
    "upper_arm.L", "forearm.L", "hand.L", "upper_arm.R", "forearm.R", "hand.R",
    "foot_ik.L", "foot_ik.R", "knee_pole.L", "knee_pole.R"
]
missing = [name for name in required_bones if name not in arm.data.bones]
assert not missing, "Missing rig bones: " + ", ".join(missing)
assert len(body.modifiers) > 0 and body.modifiers[0].type == "ARMATURE"
assert all(len(arm.pose.bones["shin." + side].constraints) > 0 for side in ("L", "R"))

# ---------- Review camera and render ----------
scene = bpy.context.scene
scene.render.engine = "BLENDER_EEVEE_NEXT"
scene.render.resolution_x = 640
scene.render.resolution_y = 640
scene.render.resolution_percentage = 100
scene.world.color = (0.16, 0.20, 0.27)
bpy.ops.object.camera_add(location=(3.2, -5.5, 2.8))
camera = bpy.context.object
camera.name = "Protagonist rig review camera"
target = Vector((0, 0, 1.0))
camera.rotation_euler = (target - camera.location).to_track_quat("-Z", "Y").to_euler()
camera.data.type = "ORTHO"
camera.data.ortho_scale = 3.0
scene.camera = camera
bpy.ops.object.light_add(type="AREA", location=(-3, -4, 5))
light = bpy.context.object
light.data.energy = 650
light.data.size = 4
light.rotation_euler = (Vector((0, 0, 1)) - light.location).to_track_quat("-Z", "Y").to_euler()
scene.view_settings.view_transform = "AgX"

bpy.ops.object.select_all(action="DESELECT")
arm.select_set(True)
bpy.context.view_layer.objects.active = arm
bpy.ops.wm.save_as_mainfile(filepath=str(BLEND_OUT))
bpy.ops.export_scene.gltf(
    filepath=str(GLB_OUT),
    export_format="GLB",
    use_selection=False,
    export_apply=True,
    export_yup=True,
    export_skins=True,
    export_animations=False
)

# Workbench review render; saved .blend remains configured for Eevee.
scene.render.engine = "BLENDER_WORKBENCH"
scene.display.shading.light = "STUDIO"
scene.display.shading.color_type = "MATERIAL"
scene.display.shading.show_shadows = True
scene.display.shading.show_cavity = True
scene.display.shading.cavity_type = "BOTH"
scene.render.filepath = str(PREVIEW_OUT)
bpy.ops.render.render(write_still=True)
print("AURORA_PROTAGONIST_RIG_GENERATED", str(BLEND_OUT), str(GLB_OUT), str(PREVIEW_OUT))
print("RIG_BONES", len(arm.data.bones), "IK_CHAINS", 2, "WALK_CYCLE", "NOT_CREATED")
