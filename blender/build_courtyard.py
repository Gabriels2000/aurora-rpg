"""Generate a lightweight stylized winter academy courtyard for Aurora RPG.
Run with Blender 4.2.x:
  blender --background --python blender/build_courtyard.py
Optional output directory:
  blender --background --python blender/build_courtyard.py -- /absolute/output/path
This is a source scene generator, not a claim of final approved art.
"""
import bpy
import math
import sys
from pathlib import Path
from mathutils import Vector

# ---------- Output ----------
args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = Path(args[0]).expanduser().resolve() if args else (Path.cwd() / "exports").resolve()
OUT.mkdir(parents=True, exist_ok=True)
BLEND_OUT = OUT / "aurora_academy_courtyard.blend"
GLB_OUT = OUT / "aurora_academy_courtyard.glb"

# ---------- Reset and scene ----------
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
for datablocks in (bpy.data.meshes, bpy.data.curves, bpy.data.materials, bpy.data.cameras, bpy.data.lights):
    # Remove only unused data left after object deletion.
    for block in list(datablocks):
        if block.users == 0:
            datablocks.remove(block)

scene = bpy.context.scene
scene.render.engine = "BLENDER_EEVEE_NEXT"
scene.render.resolution_x = 1280
scene.render.resolution_y = 720
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
scene.world.color = (0.19, 0.24, 0.31)

# ---------- Materials ----------
def mat(name, color, roughness=0.82, metallic=0.0):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*color, 1.0)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if name.startswith("Windows | warm"):
        bsdf.inputs["Emission Color"].default_value = (*color, 1.0)
        bsdf.inputs["Emission Strength"].default_value = 0.22
    return m

SNOW = mat("Snow | blue-white", (0.72, 0.82, 0.85))
STONE = mat("Courtyard | blue slate", (0.22, 0.31, 0.37))
LIMESTONE = mat("Academy | warm limestone", (0.58, 0.52, 0.43))
ROOF = mat("Roof | deep winter slate", (0.10, 0.16, 0.23))
TRIM = mat("Trim | aged brass", (0.55, 0.37, 0.16), 0.42, 0.55)
GLASS = mat("Windows | enchanted blue", (0.12, 0.38, 0.49), 0.22, 0.18)
WINDOW_GLOW = mat("Windows | warm interior glow", (0.48, 0.62, 0.72), 0.3, 0.0)
WOOD = mat("Wood | dark cedar", (0.20, 0.12, 0.08))
PINE = mat("Pine | deep evergreen", (0.055, 0.19, 0.15))
LAMP = mat("Lantern | warm amber", (0.95, 0.48, 0.12), 0.28, 0.12)

# ---------- Helpers ----------
def finish(obj, material, bevel=0.0):
    obj.data.materials.append(material)
    if bevel:
        mod = obj.modifiers.new("Soft crafted edges", "BEVEL")
        mod.width = bevel
        mod.segments = 1
        obj.modifiers.new("Weighted corner normals", "WEIGHTED_NORMAL")
    return obj

def cube(name, loc, scale, material, bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.object
    o.name = name
    o.dimensions = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(o, material, bevel)

def cylinder(name, loc, radius, depth, material, vertices=12):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth, location=loc)
    o = bpy.context.object
    o.name = name
    return finish(o, material, 0.025)

def cone(name, loc, radius, depth, material, vertices=9):
    bpy.ops.mesh.primitive_cone_add(vertices=vertices, radius1=radius, radius2=0.0, depth=depth, location=loc)
    o = bpy.context.object
    o.name = name
    return finish(o, material)

def beam(name, a, b, radius, material, vertices=8):
    mid = (Vector(a) + Vector(b)) / 2
    direction = Vector(b) - Vector(a)
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=direction.length, location=mid)
    o = bpy.context.object
    o.name = name
    o.rotation_mode = "QUATERNION"
    o.rotation_quaternion = direction.to_track_quat("Z", "Y")
    return finish(o, material)

def gable(name, x, y, z, width, depth, height, material):
    # Triangular gable prism with a closed, low-poly mesh.
    verts = [
        (x-width/2, y-depth/2, z), (x+width/2, y-depth/2, z), (x, y-depth/2, z+height),
        (x-width/2, y+depth/2, z), (x+width/2, y+depth/2, z), (x, y+depth/2, z+height)
    ]
    faces = [(0,1,2), (3,5,4), (0,3,4,1), (0,2,5,3), (1,4,5,2)]
    mesh = bpy.data.meshes.new(name + "Mesh")
    mesh.from_pydata(verts, [], faces)
    mesh.materials.append(material)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj

# ---------- Ground and paths ----------
cube("Snow field", (0, 0, -0.22), (42, 34, 0.4), SNOW)
cube("Main courtyard stone", (0, 1, 0.005), (8.0, 22.0, 0.12), STONE, 0.04)
for z in (-8, -4, 0, 4, 8):
    cube("Path inset", (0, z, 0.075), (7.7, 0.055, 0.025), TRIM)

# ---------- Academy wings ----------
def wing(label, x, y, width, depth, tower=False):
    base_z = 2.1
    cube(label + " | limestone body", (x, y, base_z), (width, depth, 4.2), LIMESTONE, 0.08)
    cube(label + " | foundation", (x, y, 0.34), (width+0.35, depth+0.35, 0.55), STONE, 0.05)
    gable(label + " | front gable", x, y-depth/2, 4.2, width+0.3, 0.24, 2.0, LIMESTONE)
    gable(label + " | rear gable", x, y+depth/2, 4.2, width+0.3, 0.24, 2.0, LIMESTONE)
    # One clean two-slope roof shell, aligned to the gable faces.
    half_w = width / 2 + 0.32
    half_d = depth / 2 + 0.34
    ridge_z = 6.2
    eave_z = 4.18
    verts = [
        (x-half_w, y-half_d, eave_z), (x+half_w, y-half_d, eave_z), (x, y-half_d, ridge_z),
        (x-half_w, y+half_d, eave_z), (x+half_w, y+half_d, eave_z), (x, y+half_d, ridge_z)
    ]
    faces = [(0, 2, 5, 3), (2, 1, 4, 5)]
    roof_mesh = bpy.data.meshes.new(label + " | roof mesh")
    roof_mesh.from_pydata(verts, [], faces)
    roof_mesh.materials.append(ROOF)
    roof_obj = bpy.data.objects.new(label + " | roof shell", roof_mesh)
    bpy.context.collection.objects.link(roof_obj)
    beam(label + " | ridge trim", (x, y-half_d, ridge_z), (x, y+half_d, ridge_z), 0.075, TRIM)
    beam(label + " | left eave trim", (x-half_w, y-half_d, eave_z), (x-half_w, y+half_d, eave_z), 0.065, TRIM)
    beam(label + " | right eave trim", (x+half_w, y-half_d, eave_z), (x+half_w, y+half_d, eave_z), 0.065, TRIM)
    # Layered facade: stone string courses, corner pilasters and deep window reveals.
    facade_y = y - depth/2 - 0.075
    for px in (x-width/2+0.28, x+width/2-0.28):
        cube(label + " | corner pilaster", (px, facade_y, 2.35), (0.34, 0.24, 4.05), STONE, 0.045)
        cube(label + " | pilaster capital", (px, facade_y-0.03, 4.25), (0.52, 0.30, 0.18), TRIM, 0.025)
        cube(label + " | pilaster base", (px, facade_y-0.03, 0.52), (0.48, 0.30, 0.22), TRIM, 0.025)
    cube(label + " | lower string course", (x, facade_y-0.06, 1.08), (width-0.55, 0.18, 0.16), STONE, 0.025)
    cube(label + " | upper string course", (x, facade_y-0.06, 4.12), (width-0.55, 0.18, 0.16), TRIM, 0.025)
    # Tall mullioned windows with a warm inner pane, sill and projecting lintel.
    for wx in (-0.30, 0.0, 0.30):
        px = x + wx * width
        cube(label + " | recessed window shadow", (px, facade_y-0.025, 2.62), (1.06, 0.10, 1.62), ROOF, 0.035)
        cube(label + " | brass window frame", (px, facade_y-0.10, 2.62), (0.92, 0.12, 1.48), TRIM, 0.035)
        cube(label + " | blue window glass", (px, facade_y-0.17, 2.62), (0.70, 0.07, 1.22), GLASS, 0.02)
        cube(label + " | warm window interior", (px, facade_y-0.212, 2.62), (0.54, 0.025, 1.02), WINDOW_GLOW, 0.012)
        cube(label + " | window center mullion", (px, facade_y-0.245, 2.62), (0.055, 0.035, 1.20), TRIM)
        cube(label + " | window crossbar", (px, facade_y-0.245, 2.62), (0.68, 0.035, 0.055), TRIM)
        cube(label + " | window sill", (px, facade_y-0.18, 1.80), (1.08, 0.26, 0.14), TRIM, 0.025)
        cube(label + " | window lintel", (px, facade_y-0.17, 3.43), (1.04, 0.20, 0.14), STONE, 0.025)
    # Snow-capped roof edges create a readable winter silhouette.
    beam(label + " | snowy front eave", (x-half_w, y-half_d-0.015, eave_z+0.055), (x+half_w, y-half_d-0.015, eave_z+0.055), 0.095, SNOW, 8)
    beam(label + " | snowy rear eave", (x-half_w, y+half_d+0.015, eave_z+0.055), (x+half_w, y+half_d+0.015, eave_z+0.055), 0.095, SNOW, 8)
    if tower:
        cylinder(label + " | tower shaft", (x+width*0.30, y, 6.2), 1.05, 8.0, LIMESTONE, 12)
        cylinder(label + " | tower cornice", (x+width*0.30, y, 10.15), 1.24, 0.28, TRIM, 12)
        cone(label + " | tower spire", (x+width*0.30, y, 11.45), 1.35, 2.6, ROOF, 10)
        cylinder(label + " | spire finial", (x+width*0.30, y, 12.85), 0.12, 0.5, TRIM, 8)

wing("East academic wing", -8.2, -9.2, 10.0, 5.2, True)
wing("West academic wing", 8.2, -9.2, 10.0, 5.2, False)

# ---------- Entrance arch ----------
for x in (-2.0, 2.0):
    cube("Entrance | pillar", (x, -5.5, 2.0), (0.72, 0.85, 4.0), LIMESTONE, 0.06)
    cube("Entrance | capital", (x, -5.5, 4.05), (1.0, 1.05, 0.28), TRIM, 0.04)
cube("Entrance | lintel", (0, -5.5, 4.35), (4.7, 0.85, 0.55), ROOF, 0.06)
cube("Entrance | crest", (0, -5.98, 4.65), (1.1, 0.12, 0.8), TRIM, 0.04)

# ---------- Trees ----------
def pine_tree(x, y, scale=1.0):
    cylinder("Pine | trunk", (x, y, 0.62*scale), 0.22*scale, 1.25*scale, WOOD, 8)
    for i, (z, radius, height) in enumerate(((1.35, 1.2, 2.0), (2.2, 0.98, 1.9), (3.0, 0.72, 1.6))):
        cone("Pine | tier " + str(i), (x, y, z*scale), radius*scale, height*scale, PINE, 9)
for x in (-17, -13, -9, 9, 13, 17):
    pine_tree(x, -12, 0.9)
    pine_tree(x, 12, 1.0)
for y in (-5, 1, 7):
    pine_tree(-18, y, 0.85)
    pine_tree(18, y, 0.85)

# ---------- Lanterns ----------
for x in (-5.2, 5.2):
    for y in (-3.5, 4.0, 10.0):
        cylinder("Lantern | post", (x, y, 1.45), 0.09, 2.9, TRIM, 8)
        cube("Lantern | housing", (x, y, 3.05), (0.58, 0.58, 0.66), WOOD, 0.06)
        cube("Lantern | glowing core", (x, y-0.015, 3.05), (0.38, 0.40, 0.46), LAMP, 0.04)
        cone("Lantern | cap", (x, y, 3.48), 0.48, 0.32, ROOF, 4)

# ---------- Central fountain landmark ----------
cylinder("Fountain | lower basin", (0, 2.5, 0.38), 1.75, 0.48, STONE, 12)
cylinder("Fountain | brass rim", (0, 2.5, 0.66), 1.48, 0.12, TRIM, 12)
cylinder("Fountain | pedestal", (0, 2.5, 1.05), 0.42, 0.72, LIMESTONE, 10)
cylinder("Fountain | upper bowl", (0, 2.5, 1.48), 0.95, 0.22, GLASS, 12)
cone("Fountain | crystal", (0, 2.5, 2.05), 0.38, 0.95, GLASS, 6)

# ---------- Final evaluation pass: richer arrival plaza and readable landmarks ----------
# Broad entry stairs make the academy threshold feel like a destination.
for i in range(4):
    depth = 0.62
    y = -8.15 + i * 0.58
    z = 0.16 + i * 0.12
    cube("Entrance stair | slate tread " + str(i+1), (0, y, z), (5.6, depth, 0.22), STONE, 0.045)
    cube("Entrance stair | brass nosing " + str(i+1), (0, y-depth/2+0.035, z+0.12), (5.45, 0.055, 0.045), TRIM, 0.015)

# Repeated buttresses and carved pilasters break up the long academy facades.
for side_x in (-1, 1):
    facade_x = side_x * 8.2
    for y in (-11.0, -8.0, -5.0):
        cube("Facade | projecting buttress", (facade_x + side_x*5.02, y, 2.1), (0.42, 0.62, 4.15), STONE, 0.055)
        cube("Facade | buttress capital", (facade_x + side_x*5.02, y, 4.18), (0.68, 0.82, 0.22), TRIM, 0.035)
        cube("Facade | buttress foot", (facade_x + side_x*5.02, y, 0.42), (0.66, 0.82, 0.28), STONE, 0.035)

# House banners frame the gate and provide a strong focal point in the wide shot.
for x, banner_mat in ((-3.25, TRIM), (3.25, GLASS)):
    cylinder("Gate banner | pole", (x, -5.75, 3.05), 0.055, 5.8, TRIM, 8)
    cube("Gate banner | crossbar", (x + (0.48 if x < 0 else -0.48), -5.75, 4.95), (1.02, 0.08, 0.08), TRIM, 0.025)
    # Two overlapping cloth panels form a subtle pointed heraldic silhouette.
    cube("Gate banner | cloth", (x + (0.50 if x < 0 else -0.50), -5.78, 4.15), (0.92, 0.07, 1.42), banner_mat, 0.025)
    cone("Gate banner | pointed hem", (x + (0.50 if x < 0 else -0.50), -5.78, 3.38), 0.48, 0.42, banner_mat, 4)

# Low garden walls, snow-topped planters and evergreen clusters soften the stone.
for x in (-14.2, 14.2):
    for y in (-1.5, 5.0):
        cube("Garden | raised stone bed", (x, y, 0.26), (3.1, 1.35, 0.52), STONE, 0.08)
        cube("Garden | snow cap", (x, y, 0.55), (3.0, 1.28, 0.10), SNOW, 0.07)
        for offset in (-0.9, 0.0, 0.9):
            cylinder("Garden | evergreen shrub", (x+offset, y, 0.98), 0.42, 0.78, PINE, 7)
            cone("Garden | snow dusting", (x+offset, y, 1.52), 0.40, 0.48, SNOW, 7)

# Benches with iron supports create places to pause in the arrival courtyard.
for x in (-8.6, 8.6):
    for y in (3.7, 7.2):
        cube("Bench | cedar seat", (x, y, 0.62), (2.35, 0.62, 0.16), WOOD, 0.055)
        cube("Bench | cedar back", (x, y+0.25, 1.10), (2.35, 0.14, 0.92), WOOD, 0.055)
        for dx in (-0.82, 0.82):
            cube("Bench | iron support", (x+dx, y, 0.31), (0.14, 0.48, 0.62), TRIM, 0.025)

# A ring of inlaid sigils gives the fountain a distinct magical identity.
cylinder("Fountain | rune dais", (0, 2.5, 0.16), 2.55, 0.16, STONE, 32)
for i in range(12):
    angle = i * math.tau / 12
    x = math.cos(angle) * 2.22
    y = 2.5 + math.sin(angle) * 2.22
    rune = cube("Fountain | radial rune", (x, y, 0.255), (0.12, 0.035, 0.54), TRIM, 0.012)
    rune.rotation_euler[2] = angle
    cylinder("Fountain | rune stud", (x, y, 0.29), 0.07, 0.05, GLASS, 8)

# Small crystal monoliths mark the outer corners without blocking navigation.
for x, y in ((-16.0, -2.0), (16.0, -2.0), (-15.5, 8.8), (15.5, 8.8)):
    cylinder("Crystal marker | brass plinth", (x, y, 0.28), 0.62, 0.42, TRIM, 8)
    cone("Crystal marker | ice shard", (x, y, 1.42), 0.48, 2.15, GLASS, 6)
    cone("Crystal marker | snow crown", (x, y, 2.40), 0.22, 0.62, SNOW, 6)

# Brass path studs subtly guide the player from the entrance to the fountain.
for y in (-7.0, -4.5, -2.0, 0.5, 3.0, 5.5, 8.0):
    for x in (-3.55, 3.55):
        cylinder("Path | brass guide stud", (x, y, 0.16), 0.075, 0.045, TRIM, 8)

# ---------- Art direction pass II: layered silhouette, lived-in academy ----------
# Tall dormer windows give the roofline a recognizable school silhouette.
for side in (-1, 1):
    x = side * 8.2
    for y in (-10.75, -8.75):
        cube("Dormer | slate housing", (x, y, 5.75), (2.15, 0.48, 1.35), ROOF, 0.06)
        gable("Dormer | limestone pediment", x, y-0.25, 5.95, 2.1, 0.16, 0.95, LIMESTONE)
        cube("Dormer | brass window frame", (x, y-0.34, 6.20), (0.88, 0.10, 0.92), TRIM, 0.035)
        cube("Dormer | blue glass", (x, y-0.405, 6.20), (0.64, 0.035, 0.68), GLASS, 0.02)
        cube("Dormer | sill", (x, y-0.43, 5.73), (1.05, 0.22, 0.12), TRIM, 0.025)
        beam("Dormer | roof left", (x-1.2, y+0.05, 5.9), (x, y+0.05, 7.05), 0.075, TRIM)
        beam("Dormer | roof right", (x, y+0.05, 7.05), (x+1.2, y+0.05, 5.9), 0.075, TRIM)

# Roof ribs and snow seams add scale cues while remaining low-poly.
for side in (-1, 1):
    x = side * 8.2
    for y in (-11.4, -10.2, -9.0, -7.8):
        beam("Roof | raised slate seam", (x-5.15, y, 4.3), (x, y, 6.2), 0.035, TRIM, 6)
        beam("Roof | raised slate seam", (x, y, 6.2), (x+5.15, y, 4.3), 0.035, TRIM, 6)

# Decorative buttress faces with inset stone panels.
for x in (-13.25, -3.15, 3.15, 13.25):
    for y in (-11.2, -8.5, -5.8):
        cube("Buttress | projecting pier", (x, y, 2.25), (0.34, 0.48, 4.35), STONE, 0.04)
        cube("Buttress | inset panel", (x, y-0.255, 2.35), (0.16, 0.055, 2.5), LIMESTONE, 0.018)
        cube("Buttress | brass capital", (x, y-0.02, 4.43), (0.58, 0.72, 0.20), TRIM, 0.03)
        cube("Buttress | plinth", (x, y-0.02, 0.42), (0.56, 0.70, 0.26), STONE, 0.03)

# Snow banks define the edges of the main path and prevent the plaza reading as a flat plane.
for side in (-1, 1):
    for y in (-6.8, -3.2, 0.4, 4.0, 7.6):
        cube("Path | low snow bank", (side*4.55, y, 0.24), (0.34, 2.7, 0.44), SNOW, 0.16)
        for offset in (-0.7, 0.0, 0.7):
            cone("Path | frost tuft", (side*(4.35+0.10*(offset != 0)), y+offset, 0.53), 0.12, 0.36, SNOW, 6)

# Additional evergreen clusters, with alternating heights and snow caps.
for x, y, scale in ((-15.5, -6.0, 0.72), (15.5, -6.0, 0.72),
                    (-15.0, 4.5, 0.82), (15.0, 4.5, 0.82),
                    (-11.5, 8.5, 0.62), (11.5, 8.5, 0.62)):
    pine_tree(x, y, scale)
    cone("Pine | snow crown", (x, y, 2.15*scale), 0.38*scale, 0.45*scale, SNOW, 7)

# Academy notice kiosk: a recognizable focal prop beside the eastern route.
cube("Notice kiosk | timber frame", (6.0, 1.2, 1.55), (2.35, 0.28, 2.25), WOOD, 0.06)
cube("Notice kiosk | parchment", (6.0, 1.02, 1.60), (1.88, 0.08, 1.78), SNOW, 0.035)
for z in (1.15, 1.48, 1.81, 2.14):
    cube("Notice kiosk | notice strip", (6.0, 0.96, z), (1.38, 0.035, 0.055), TRIM, 0.012)
for x in (4.88, 7.12):
    cube("Notice kiosk | iron foot", (x, 1.2, 0.18), (0.16, 0.22, 0.36), TRIM, 0.025)
# A small peaked canopy sheds snow above the notices.
beam("Notice kiosk | canopy ridge", (5.0, 1.0, 2.78), (7.0, 1.0, 2.78), 0.07, TRIM)
cube("Notice kiosk | canopy", (6.0, 1.18, 2.72), (2.55, 0.9, 0.16), ROOF, 0.04)

# Brass inlaid star compass in the plaza stones.
cylinder("Plaza | compass medallion", (0, -1.9, 0.16), 0.92, 0.09, TRIM, 12)
cylinder("Plaza | compass center", (0, -1.9, 0.22), 0.56, 0.045, STONE, 12)
for angle in range(8):
    a = math.tau * angle / 8
    beam("Plaza | compass ray",
         (math.cos(a)*0.18, -1.9+math.sin(a)*0.18, 0.26),
         (math.cos(a)*0.73, -1.9+math.sin(a)*0.73, 0.26),
         0.028, TRIM, 6)

# Warm light housings on the academy facade make the winter courtyard welcoming.
for x in (-12.4, -8.2, -4.0, 4.0, 8.2, 12.4):
    cube("Facade | wall sconce backplate", (x, -12.0, 2.45), (0.24, 0.14, 0.38), TRIM, 0.025)
    cylinder("Facade | wall sconce stem", (x, -12.12, 2.35), 0.045, 0.36, TRIM, 8)
    cone("Facade | wall sconce shade", (x, -12.12, 2.12), 0.22, 0.26, ROOF, 6)
    cylinder("Facade | warm sconce glass", (x, -12.12, 2.32), 0.10, 0.22, LAMP, 8)

# ---------- Camera and lighting for review renders ----------
bpy.ops.object.camera_add(location=(25, -31, 25))
camera = bpy.context.object
camera.name = "Review camera | isometric"
target = Vector((0, 0, 2.0))
camera.rotation_euler = (target - camera.location).to_track_quat("-Z", "Y").to_euler()
camera.data.type = "ORTHO"
camera.data.ortho_scale = 46
scene.camera = camera

bpy.ops.object.light_add(type="AREA", location=(-10, -8, 20))
key = bpy.context.object
key.name = "Winter softbox"
key.data.energy = 4200
key.data.shape = "DISK"
key.data.size = 12
key.rotation_euler = (Vector((0, 0, 1)) - key.location).to_track_quat("-Z", "Y").to_euler()

# Keep scene render settings modest; real-time game lighting is authored separately.
scene.render.image_settings.color_mode = "RGBA"
scene.view_settings.view_transform = "AgX"

# Consolidate repeated-material meshes to keep draw calls modest on low-power hardware.
mesh_objects = [obj for obj in bpy.context.scene.objects if obj.type == "MESH"]
for obj in mesh_objects:
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    for modifier in list(obj.modifiers):
        bpy.ops.object.modifier_apply(modifier=modifier.name)

material_groups = {}
for obj in [obj for obj in bpy.context.scene.objects if obj.type == "MESH"]:
    material_name = obj.data.materials[0].name if obj.data.materials else "Unassigned"
    material_groups.setdefault(material_name, []).append(obj)

for material_name, objects in material_groups.items():
    if len(objects) < 2:
        continue
    bpy.ops.object.select_all(action="DESELECT")
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    bpy.ops.object.join()
    objects[0].name = "Aurora_" + material_name.replace(" ", "_").replace("|", "")

# Save editable source and export one GLB for the game engine.
bpy.ops.object.select_all(action="SELECT")
bpy.ops.wm.save_as_mainfile(filepath=str(BLEND_OUT))
bpy.ops.export_scene.gltf(
    filepath=str(GLB_OUT),
    export_format="GLB",
    use_selection=False,
    export_apply=True,
    export_yup=True
)
# Use Workbench for a headless geometry preview; keep the saved project configured for Eevee.
scene.render.engine = "BLENDER_WORKBENCH"
scene.display.shading.light = "STUDIO"
scene.display.shading.color_type = "MATERIAL"
scene.display.shading.show_shadows = True
scene.display.shading.show_cavity = True
scene.display.shading.cavity_type = "BOTH"
scene.render.filepath = str(OUT / "courtyard_preview.png")
bpy.ops.render.render(write_still=True)
print("AURORA_SCENE_GENERATED", str(BLEND_OUT), str(GLB_OUT), str(OUT / "courtyard_preview.png"))
