# Blender asset pipeline — Aurora RPG

## Requirements
- Blender 4.2.9 (free).
- No cloud rendering, paid assets, paid APIs, or external generation quotas.
- Export target: GLB for the Babylon.js pilot.

## Generate the first courtyard source
From the repository root:

```bash
blender --background --python blender/build_courtyard.py
```

Optional output directory:

```bash
blender --background --python blender/build_courtyard.py -- /absolute/path/to/output
```

The script creates:
- `aurora_academy_courtyard.blend`: editable Blender source, configured for Eevee.
- `aurora_academy_courtyard.glb`: GLB for the Babylon.js pilot.
- `courtyard_preview.png`: headless Workbench geometry preview.

## Fixed protagonist rig prototype
Run:

\`\`\`bash
blender --background --python blender/build_protagonist_rig.py -- /absolute/output/path
\`\`\`

The script creates an editable .blend, a skinned GLB, and a Workbench preview. The current prototype has a 21-bone armature, two leg IK chains, and a first 48-frame in-place walk cycle at 24 fps. Automated Blender checks currently pass for stance foot locking, loop seam continuity, and prototype joint-rotation bounds. This does **not** yet validate foot locking while the game root moves: root-motion/stride integration is still pending. The appearance is a temporary low-poly uniform blockout, not the approved final protagonist design.

## Geometry and performance
- Repeated-material meshes are consolidated into one mesh per material before export.
- The current courtyard exports 9 meshes / 9 materials (verify each generated revision; do not assume future assets retain this count).
- The Workbench preview is for silhouette/layout inspection only. It is not the final Eevee look-dev render.
- The scene is a blockout/procedural foundation, not approved final art.

## CI generation
The public-repository GitHub Actions workflow downloads the official Blender 4.2.9 archive, installs the free headless graphics runtime, generates the three outputs, and stores them as the `aurora-blender-courtyard` artifact. The following build job downloads the GLB into `pilot/public/assets/` and packages it with Vite.

## Before art approval
1. Inspect the .blend in Blender 4.2.9, including front/side/isometric views.
2. Review the preview and improve architecture, scale, facade, snow, lighting and environmental storytelling.
3. Inspect the Eevee material/light look in Blender GUI; Workbench preview is not sufficient for final approval.
4. Confirm GLB orientation, scale, normals, materials and collisions in Babylon.js.
5. Measure draw calls, triangle count, texture memory and FPS on Intel UHD 620 / 8 GB and on a real iPhone Safari session.
6. Keep the scene split into streamed areas as the academy expands.

## Performance rules
- Prefer shared materials and instancing for repeated assets.
- Keep game camera and real-time lighting in Babylon.js; Blender camera/light are for source-scene review.
- Bake or simplify decorative detail rather than adding many real-time lights.
- Use LOD and area streaming before expanding to all academy locations.
- Do not mark this asset as approved until real device captures and measurements exist.
