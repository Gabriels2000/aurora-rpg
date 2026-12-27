# Blender asset pipeline — Aurora RPG

## Requirements
- Blender 4.2.x (free, local).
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
- `aurora_academy_courtyard.blend`: editable Blender source.
- `aurora_academy_courtyard.glb`: export candidate for the game.

## Important status
This is a procedural art-direction starting point: winter stone courtyard, academy wings, entrance, tower, pines, lanterns and fountain. It is not yet the final approved art, and this repository environment has not executed Blender. Before integration:
1. Open the .blend in Blender 4.2.x and inspect silhouette, scale, normals and material appearance.
2. Render a still from the review camera and inspect front/side/isometric views.
3. Check GLB import in Babylon.js.
4. Measure draw calls, triangle count, texture memory and FPS on the Intel UHD 620 / 8 GB reference PC.
5. Split or simplify geometry if the mobile/PC budget is exceeded.

## Performance rules
- Prefer shared materials and instancing when the scene is integrated into the game.
- Keep the game camera and lighting in Babylon.js; Blender camera/light are for source-scene review.
- Bake or simplify decorative detail rather than adding many real-time lights.
- Use LOD and area streaming before expanding to all academy locations.
- Do not mark this asset as approved until real captures and measurements exist.
