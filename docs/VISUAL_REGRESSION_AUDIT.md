# Aurora — visual regression capture harness
Run against a local Vite preview, not a user's real save. Captures preserve actual
game geometry, materials, lighting and animation, but pin camera and resolution
for reproducibility. Art review views hide HUD only in page-level screenshot CSS;
mobile and lesson views retain UI. The camera, position, internal resolution,
light settings and telemetry are recorded in manifest.json. This is a software
Chromium visual comparison, **not physical iPhone, Android or GPU performance
validation**, and the controlled camera is not a new gameplay camera mode.

From pilot:
```sh
AURORA_VISUAL_URL=http://127.0.0.1:4173/ \
AURORA_CAPTURE_DIR=../visual-candidate \
node visual-regression.mjs
```
Optional executable: AURORA_CHROMIUM=/path/to/chromium. The default
AURORA_VISUAL_DPR=0.65 pins 832×468 internal pixels on a 1280×720 desktop
viewport; use the same setting for every comparison.
For exact source baseline 3539dc5, use AURORA_VISUAL_BASELINE=3539dc5;
for exact live source 33a2f90, use AURORA_VISUAL_BASELINE=33a2f90.
Live source only supports court/hall; its gardens atlas is preparatory and
residence isn't playable. Green supports legacy garden/dorm, not new academic
sectors. Do not synthesize missing baseline scenes. Run
AURORA_VISUAL_SUPPLEMENT=1 for additional candidate private wing and genuine
second-magic-lesson simulation after actual prerequisite UI completion.
AURORA_VISUAL_MOBILE_ONLY=1 captures only portrait and landscape.

Use identical original generated GLB assets for baseline source comparisons,
verify hashes, and record that distinction from a deployed artifact if only
source and local GLBs are available. A static screenshot cannot validate
motion smoothness or actual hardware FPS. Never report SwiftShader FPS as
physical mobile FPS. The existing telemetry drawCalls is average-since-start,
not a maximum instantaneous value; estimatedSceneResourceMiB is an estimate.

For the final art audit use AURORA_VISUAL_DPR=.9 consistently for the candidate and matching baseline source (1152×648 internal pixels on desktop). AURORA_VISUAL_RESIDENCES=1 adds nine actual house views (three communal areas and six private wings), separate from the core/supplement manifests. Do not infer hardware FPS from the forced high-resolution software renderer; performance gates run separately at the real runtime profile. The earlier controlled .65 captures remain evidence of the earlier integration candidate, not the final SHA.
