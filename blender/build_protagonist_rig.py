"""Build the fixed Aurora student base rig and in-place walk cycle for Blender 4.2.9.
This is a stylized rig prototype with IK controls, facial details and a tested base cycle.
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
    add_bone("foot_ik." + side, (x, 0.15, 0.08), (x, 0.34, 0.08), None, False)
    add_bone("knee_pole." + side, (x, -0.48, 0.55), (x, -0.62, 0.55), None, False)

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

# Face details: small readable features at gameplay camera distance.
part("Eye white L", "head", (-0.085, -0.190, 1.86), (0.037, 0.018, 0.027), SHIRT, segments=10, rings=6)
part("Eye white R", "head", (0.085, -0.190, 1.86), (0.037, 0.018, 0.027), SHIRT, segments=10, rings=6)
part("Eye iris L", "head", (-0.085, -0.207, 1.86), (0.017, 0.010, 0.019), HAIR, segments=8, rings=5)
part("Eye iris R", "head", (0.085, -0.207, 1.86), (0.017, 0.010, 0.019), HAIR, segments=8, rings=5)
part("Nose", "head", (0, -0.205, 1.81), (0.035, 0.045, 0.045), SKIN, segments=8, rings=5)
part("Eyebrow L", "head", (-0.085, -0.188, 1.915), (0.055, 0.018, 0.014), HAIR, segments=8, rings=5)
part("Eyebrow R", "head", (0.085, -0.188, 1.915), (0.055, 0.018, 0.014), HAIR, segments=8, rings=5)
# Uniform tailoring: piping, buttons and a visible academy crest.
part("Robe left piping", "spine", (-0.245, -0.202, 1.31), (0.025, 0.025, 0.36), TRIM)
part("Robe right piping", "spine", (0.245, -0.202, 1.31), (0.025, 0.025, 0.36), TRIM)
for z in (1.40, 1.29, 1.18):
    part("Uniform brass button", "spine", (0, -0.226, z), (0.025, 0.018, 0.025), TRIM, segments=8, rings=5)
part("Academy crest backing", "spine", (-0.205, -0.218, 1.48), (0.075, 0.025, 0.095), TRIM, segments=8, rings=5)
part("Academy crest enamel", "spine", (-0.205, -0.242, 1.48), (0.047, 0.014, 0.064), SCARF, segments=8, rings=5)

# Arms and hands.
for side, sign in (("L", -1), ("R", 1)):
    part("Upper sleeve " + side, "upper_arm." + side,
         (sign * 0.36, 0, 1.34), (0.14, 0.14, 0.25), ROBE,
         rotation=(0, sign * math.radians(152), 0))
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

# ---------- Biomechanical in-place walk base cycle ----------
scene = bpy.context.scene
scene.render.fps = 24
scene.frame_start = 1
scene.frame_end = 49
arm.animation_data_create()
walk_action = bpy.data.actions.new("Aurora Walk In Place | Base Cycle")
arm.animation_data.action = walk_action

def key_pose_location(bone_name, frame, value):
    pb = arm.pose.bones[bone_name]
    pb.location = value
    pb.keyframe_insert(data_path="location", frame=frame, group=bone_name)

def key_pose_rotation(bone_name, frame, value):
    pb = arm.pose.bones[bone_name]
    pb.rotation_mode = "XYZ"
    pb.rotation_euler = value
    pb.keyframe_insert(data_path="rotation_euler", frame=frame, group=bone_name)

# Foot targets hold constant through each support phase, then lift and swing.
left_keys = [
    (1, (0.0, 0.0, 0.0)), (13, (0.0, 0.0, 0.0)),
    (17, (0.0, -0.10, 0.12)), (21, (0.0, -0.20, 0.20)),
    (25, (0.0, -0.30, 0.0)), (37, (0.0, -0.30, 0.0)),
    (41, (0.0, -0.20, 0.12)), (45, (0.0, -0.10, 0.20)),
    (49, (0.0, 0.0, 0.0))
]
right_keys = [
    (1, (0.0, -0.30, 0.0)), (13, (0.0, -0.30, 0.0)),
    (17, (0.0, -0.20, 0.12)), (21, (0.0, -0.10, 0.20)),
    (25, (0.0, 0.0, 0.0)), (37, (0.0, 0.0, 0.0)),
    (41, (0.0, -0.10, 0.12)), (45, (0.0, -0.20, 0.20)),
    (49, (0.0, -0.30, 0.0))
]
for frame, value in left_keys:
    key_pose_location("foot_ik.L", frame, value)
for frame, value in right_keys:
    key_pose_location("foot_ik.R", frame, value)

# Subtle counter-rotation and delayed arm follow-through; values stay conservative.
for frame, amount in ((1, 0.0), (7, 0.025), (13, 0.0), (19, -0.025),
                      (25, 0.0), (31, 0.025), (37, 0.0), (43, -0.025), (49, 0.0)):
    key_pose_rotation("pelvis", frame, (amount, 0.0, 0.0))
    key_pose_rotation("spine", frame, (-amount * 0.65, 0.0, 0.0))
    key_pose_rotation("head", frame, (amount * 0.2, 0.0, 0.0))

for frame, amount in ((1, -0.16), (7, -0.08), (13, 0.0), (19, 0.08),
                      (25, 0.16), (31, 0.08), (37, 0.0), (43, -0.08), (49, -0.16)):
    key_pose_rotation("upper_arm.L", frame, (amount, 0.0, 0.0))
    key_pose_rotation("upper_arm.R", frame, (-amount, 0.0, 0.0))
for frame, amount in ((1, -0.04), (9, 0.0), (17, 0.04), (25, 0.04),
                      (33, 0.0), (41, -0.04), (49, -0.04)):
    key_pose_rotation("forearm.L", frame, (amount, 0.0, 0.0))
    key_pose_rotation("forearm.R", frame, (-amount, 0.0, 0.0))

# Linear foot-control interpolation avoids overshoot during support.
for fc in walk_action.fcurves:
    if "foot_ik" in fc.data_path:
        for key in fc.keyframe_points:
            key.interpolation = "LINEAR"

# Automated checks: finite pose, stable foot contacts, loop seam and bounded joint rotations.
def evaluated_bone_position(bone_name, frame):
    scene.frame_set(frame)
    bpy.context.view_layer.update()
    depsgraph = bpy.context.evaluated_depsgraph_get()
    arm_eval = arm.evaluated_get(depsgraph)
    return arm_eval.matrix_world @ arm_eval.pose.bones[bone_name].matrix.translation

def distance(a, b):
    return (a - b).length

for side in ("L", "R"):
    stance_a = [evaluated_bone_position("foot." + side, frame) for frame in (1, 7, 13)]
    stance_b = [evaluated_bone_position("foot." + side, frame) for frame in (25, 31, 37)]
    assert max(distance(stance_a[0], p) for p in stance_a[1:]) < 0.025, side + " first stance foot sliding"
    assert max(distance(stance_b[0], p) for p in stance_b[1:]) < 0.025, side + " second stance foot sliding"

for bone_name in ("pelvis", "spine", "head", "upper_arm.L", "upper_arm.R", "forearm.L", "forearm.R"):
    pb = arm.pose.bones[bone_name]
    for frame in range(1, 50):
        scene.frame_set(frame)
        bpy.context.view_layer.update()
        rot = pb.rotation_euler
        assert all(math.isfinite(v) for v in rot), bone_name + " invalid rotation"
        assert max(abs(v) for v in rot) < 0.35, bone_name + " exceeds prototype joint limit"

for bone_name in ("foot.L", "foot.R", "thigh.L", "thigh.R", "shin.L", "shin.R"):
    start = evaluated_bone_position(bone_name, 1)
    end = evaluated_bone_position(bone_name, 49)
    assert distance(start, end) < 0.025, bone_name + " loop seam mismatch"

scene.frame_set(1)
print("WALK_CYCLE_TESTS", "PASS", "stance_lock", "PASS", "loop_seam", "PASS", "joint_bounds", "PASS")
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
    export_animations=True,
    export_force_sampling=True,
    export_frame_range=True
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
print("RIG_BONES", len(arm.data.bones), "IK_CHAINS", 2, "WALK_CYCLE", "BIOMECHANICAL_BASE")
