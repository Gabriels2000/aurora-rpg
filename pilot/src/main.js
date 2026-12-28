import "@babylonjs/loaders/glTF";
import { mountStartMenu } from "./ui/start-menu.js";

mountStartMenu();
import { mountAfterCourtyardCutscene } from "./cutscenes/after-courtyard.js";
import { mountCornerHud } from "./ui/corner-hud.js";
import { createSchoolEventEngine } from "./school-events.js";
import { SceneLoader } from "@babylonjs/core/Loading/sceneLoader.js";
import {
  ArcRotateCamera, Color3, Color4, DirectionalLight, Engine, HemisphericLight,
  Matrix, MeshBuilder, PBRMaterial, Scene, StandardMaterial, TransformNode, Vector3,
  ImageProcessingConfiguration, ParticleSystem, DynamicTexture, Texture
} from "@babylonjs/core";


const statusElement = document.getElementById("status");
let hasFatalError = false;
function setStatus(message) {
  if (!hasFatalError && statusElement) statusElement.textContent = message;
}
function setFatalError(error, context = "Falha inesperada no Aurora RPG") {
  if (hasFatalError) return;
  hasFatalError = true;
  const detail = error?.message || String(error);
  const response = error?.response;
  const url = error?.url || window.location.href;
  const http = error?.status ?? response?.status ?? "não aplicável";
  const contentType = response?.headers?.get?.("content-type") || "não disponível";
  const message = context + "\n" + detail + "\nURL: " + url + "\nHTTP: " + http + "\nContent-Type: " + contentType;
  if (statusElement) {
    statusElement.textContent = message;
    statusElement.classList.add("is-error");
    statusElement.setAttribute("role", "alert");
    statusElement.setAttribute("aria-live", "assertive");
  }
  console.error("[Aurora fatal]", context, error);
}

function detectTouchDevice({ userAgent = "", platform = "", maxTouchPoints = 0, coarsePointer = false } = {}) {
  const iPadDesktopUA = platform === "MacIntel" && maxTouchPoints > 1;
  const coarseTouch = maxTouchPoints > 0 && coarsePointer;
  return /Mobi|iPhone|iPad|Android/i.test(userAgent) || iPadDesktopUA || coarseTouch;
}
const isTouchDevice = detectTouchDevice({
  userAgent: navigator.userAgent || "",
  platform: navigator.platform || "",
  maxTouchPoints: navigator.maxTouchPoints || 0,
  coarsePointer: window.matchMedia?.("(pointer: coarse)").matches === true
});
const quality = document.getElementById("quality");
const qualityStatus = document.getElementById("qualityStatus");
let pendingQuality = quality?.value || "auto";
let rendererReady = false;
let softwareRendererDetected = false;
let autoQualityDowngraded = false;
function qualityLabel(mode) {
  const selected = mode === "auto" ? (isTouchDevice || softwareRendererDetected || autoQualityDowngraded ? "low" : "balanced") : mode;
  return selected === "low" ? "Baixa" : (selected === "high" ? "Alta" : "Equilibrada");
}
quality?.addEventListener("change", () => {
  pendingQuality = quality.value;
  if (qualityStatus) qualityStatus.textContent = qualityLabel(pendingQuality);
  if (rendererReady) setQuality(pendingQuality);
});
const canvas = document.getElementById("renderCanvas");
const isMobile = isTouchDevice;
let engine;
try {
  engine = new Engine(canvas, !isMobile, {
    antialias: !isMobile,
    preserveDrawingBuffer: false,
    stencil: false,
    adaptToDeviceRatio: false,
    powerPreference: "high-performance"
  });
} catch (error) {
  setFatalError(error, "Falha ao inicializar WebGL / Babylon Engine");
  throw error;
}
const DPR_CAPS = Object.freeze({ low: 1.0, balanced: 1.25, high: 1.5 });
function applyRenderScale(mode) {
  const maxDpr = DPR_CAPS[mode] ?? DPR_CAPS.balanced;
  const effectiveDpr = Math.min(window.devicePixelRatio || 1, maxDpr);
  engine.setHardwareScalingLevel(1 / effectiveDpr);
}


const scene = new Scene(engine);
scene.clearColor = new Color4(0.13, 0.18, 0.23, 1);
scene.fogMode = Scene.FOGMODE_EXP2;
scene.fogDensity = 0.0028;
scene.fogColor = new Color3(0.20, 0.27, 0.33);
scene.collisionsEnabled = false;

// Draw-call telemetry, measured per completed frame. Babylon's
// engine._drawCalls is a PerfCounter: addCount() accumulates into `current`
// and only fetchNewFrame() zeroes it (endFrame() merely folds statistics).
// SceneInstrumentation normally performs that reset; this pilot does not
// import it, so reading `current` directly returned every draw call since
// page load accumulated across frames -- the old "721 draw calls" reading
// was roughly eleven frames at the real per-frame cost, not one frame.
// Mirror Babylon's own DrawCallsStrategy: reset at frame start, sample the
// completed frame after render, and report last/average/max honestly.
const drawCallSamples = [];
let runtimeMaterialClones = 0;
scene.onBeforeAnimationsObservable.add(() => { engine._drawCalls?.fetchNewFrame(); });
scene.onAfterRenderObservable.add(() => {
  const calls = engine._drawCalls?.current;
  if (Number.isFinite(calls)) {
    drawCallSamples.push(calls);
    if (drawCallSamples.length > 120) drawCallSamples.shift();
  }
});

const SPAWN_POSITION = Object.freeze({ x: 1.5, z: 8 });
const CAMERA_LOOK_AHEAD_Z = 0.9;
const camera = new ArcRotateCamera("isometric-camera", Math.PI / 2, 0.72, 10.5, new Vector3(SPAWN_POSITION.x, 1.05, SPAWN_POSITION.z - CAMERA_LOOK_AHEAD_Z), scene);
camera.mode = ArcRotateCamera.ORTHOGRAPHIC_CAMERA;
camera.minZ = 0.5;
camera.inputs.clear();
camera.lowerBetaLimit = 0.62;
camera.upperBetaLimit = 0.85;
const setOrtho = () => {
  const aspect = engine.getRenderWidth() / Math.max(1, engine.getRenderHeight());
  const halfH = aspect < 1 ? Math.max(6.8, Math.min(9.0, 4.4 / Math.max(0.45, aspect))) : 6.8;
  camera.orthoTop = halfH;
  camera.orthoBottom = -halfH;
  camera.orthoLeft = -halfH * aspect;
  camera.orthoRight = halfH * aspect;
};
setOrtho();

scene.ambientColor = new Color3(0.26, 0.31, 0.29);
const skyFill = new HemisphericLight("sky-fill", new Vector3(0.1, 1, -0.15), scene);
skyFill.intensity = 1.48;
skyFill.diffuse = new Color3(0.58, 0.68, 0.82);
skyFill.groundColor = new Color3(0.15, 0.22, 0.17);
const sun = new DirectionalLight("autumn-twilight", new Vector3(-0.48, -1, 0.32), scene);
sun.position = new Vector3(-12, 9, -8);
sun.diffuse = new Color3(1.0, 0.72, 0.48);
sun.intensity = 1.04;
scene.shadowsEnabled = false;
scene.imageProcessingConfiguration.toneMappingEnabled = true;
scene.imageProcessingConfiguration.toneMappingType = ImageProcessingConfiguration.TONEMAPPING_ACES;
scene.imageProcessingConfiguration.exposure = 1.30;
scene.imageProcessingConfiguration.contrast = 1.06;

function material(name, color, roughness = 0.9, metallic = 0) {
  // Pré-G1b (ataque novo): procedural static kit is opaque diorama scenery.
  // StandardMaterial keeps the exact Foto 2 color with a far cheaper fragment
  // shader than PBR under software rendering; no DPR/AA/texture change.
  const m = new StandardMaterial(name, scene);
  m.maxSimultaneousLights = 3;
  m.diffuseColor = Color3.FromHexString(color);
  const specular = Math.max(0, 1 - roughness) * (0.18 + metallic * 0.62);
  m.specularColor = m.diffuseColor.scale(specular);
  m.specularPower = 8 + Math.max(0, 1 - roughness) * 72;
  m.ambientColor = m.diffuseColor.scale(0.55);
  return m;
}
const mats = {
  stone: material("courtyard-stone", "#555d58"),
  wall: material("academy-limestone", "#c7bba7"),
  roof: material("slate-roof", "#46596c"),
  trim: material("warm-trim", "#c6a66e", 0.48, 0.22),
  glass: material("blue-glass", "#83b7c4", 0.22, 0.18),
  grass: material("moss-grass", "#263f32"),
  wood: material("wood", "#624c3e"),
  robe: material("student-robe", "#237477"),
  warmTone: material("warm-tone", "#d4a587"),
  hair: material("hair", "#9a5737"),
  path: material("slate-path", "#4b5558", 0.82),
  darkMetal: material("dark-iron", "#293b49", 0.42, 0.68),
  warmGlow: material("warm-lantern-glass", "#f5b85b", 0.24, 0.08)
};

// Poly Haven CC0 albedo maps are local build assets. These are applied only to
// the reusable procedural modular kit; Blender's AO-baked GLB materials remain untouched.
const localKitTextures = [
  [mats.roof, "/assets/materials/slate-stone.webp", 2, 2],
  [mats.grass, "/assets/materials/moss-ground.webp", 3, 3],
  [mats.wood, "/assets/materials/weathered-wood.webp", 2, 2],
  [mats.trim, "/assets/materials/aged-brass.webp", 2, 2]
];
for (const [target, url, uScale, vScale] of localKitTextures) {
  const texture = new Texture(url, scene, false, false, Texture.TRILINEAR_SAMPLINGMODE);
  texture.wrapU = Texture.WRAP_ADDRESSMODE; texture.wrapV = Texture.WRAP_ADDRESSMODE;
  texture.uScale = uScale; texture.vScale = vScale; texture.gammaSpace = true;
  target.diffuseTexture = texture;
}

function add(mesh, mat, cast = true, collision = true) {
  mesh.material = mat;
  mesh.checkCollisions = collision;
  mesh.receiveShadows = false;
  return mesh;
}
add(MeshBuilder.CreateGround("courtyard-ground", { width: 42, height: 34, subdivisions: 1 }, scene), mats.grass, false, false);

function box(name, w, h, d, x, y, z, mat, collision = true) {
  const mesh = MeshBuilder.CreateBox(name, { width: w, height: h, depth: d }, scene);
  mesh.position.set(x, y, z);
  return add(mesh, mat, true, collision);
}
function tree(x, z, scale = 1) {
  const trunk = MeshBuilder.CreateCylinder("pine-trunk", { height: 1.2 * scale, diameter: 0.34 * scale }, scene);
  trunk.position.set(x, 0.6 * scale, z);
  add(trunk, mats.wood, true, true);
  for (let i = 0; i < 3; i++) {
    const crown = MeshBuilder.CreateCylinder("pine-crown", {
      height: 2 * scale, diameterTop: 0, diameterBottom: (2 - i * 0.35) * scale, tessellation: 7
    }, scene);
    crown.position.set(x, (1.35 + i * 0.65) * scale, z);
    add(crown, mats.grass, true, false);
  }
}
function building(x, z, w, d, tower = false) {
  box("academy-wing", w, 3.8, d, x, 1.9, z, mats.wall, true);
  const roofA = MeshBuilder.CreateBox("roof-slope", { width: w + 0.6, height: 0.22, depth: d / 2 + 0.45 }, scene);
  roofA.position.set(x, 4, z - d / 4);
  roofA.rotation.x = -0.56;
  add(roofA, mats.roof, true, false);
  const roofB = MeshBuilder.CreateBox("roof-slope", { width: w + 0.6, height: 0.22, depth: d / 2 + 0.45 }, scene);
  roofB.position.set(x, 4, z + d / 4);
  roofB.rotation.x = 0.56;
  add(roofB, mats.roof, true, false);
  box("ridge", w + 0.8, 0.24, 0.28, x, 4.62, z, mats.trim, false);
  for (const side of [-1, 1]) {
    for (const offset of [-w * 0.28, 0, w * 0.28]) {
      box("window-frame", 0.95, 1.18, 0.12, x + offset, 2.2, z + side * (d / 2 + 0.07), mats.trim, false);
      box("window-glass", 0.72, 0.94, 0.08, x + offset, 2.2, z + side * (d / 2 + 0.14), mats.glass, false);
    }
  }
  if (tower) {
    const shaft = MeshBuilder.CreateCylinder("academy-tower", { height: 6.2, diameter: 2.2, tessellation: 8 }, scene);
    shaft.position.set(x + w * 0.32, 4.9, z);
    add(shaft, mats.wall, true, true);
    const cap = MeshBuilder.CreateCylinder("tower-spire", { height: 2.4, diameterTop: 0, diameterBottom: 2.8, tessellation: 8 }, scene);
    cap.position.set(x + w * 0.32, 9.2, z);
    add(cap, mats.roof, true, false);
  }
}
building(-7, -8, 8, 5, true);
building(7, -8, 8, 5, false);
for (let x = -12; x <= 12; x += 3) {
  tree(x, -12, 0.9);
  tree(x, 11, 1);
}
for (let z = -6; z <= 7; z += 3) box("stone-path", 5.4, 0.12, 2.8, 0, 0.02, z, mats.stone, false);
for (const x of [-9, -5, 5, 9]) {
  const pole = MeshBuilder.CreateCylinder("lantern-post", { height: 2.6, diameter: 0.12 }, scene);
  pole.position.set(x, 1.3, -1);
  add(pole, mats.trim, true, true);
  const glow = MeshBuilder.CreateBox("lantern-glow", { size: 0.48 }, scene);
  glow.position.set(x, 2.65, -1);
  add(glow, mats.warmGlow, false, false);
  const cap = MeshBuilder.CreateCylinder("lantern-cap", { height: 0.22, diameterTop: 0.28, diameterBottom: 0.62, tessellation: 6 }, scene);
  cap.position.set(x, 2.98, -1); add(cap, mats.darkMetal, true, false);
  const foot = MeshBuilder.CreateCylinder("lantern-foot", { height: 0.2, diameter: 0.42, tessellation: 8 }, scene);
  foot.position.set(x, 0.12, -1); add(foot, mats.darkMetal, true, false);
}


// Main gate and fountain landmark: readable silhouettes in the blockout.
for (const x of [-2.1, 2.1]) {
  box("entrance-pillar", 0.72, 3.8, 0.82, x, 1.9, -5.2, mats.wall, true);
  box("entrance-capital", 0.98, 0.24, 1.02, x, 3.92, -5.2, mats.trim, false);
}
box("entrance-lintel", 4.9, 0.58, 0.9, 0, 4.18, -5.2, mats.roof, false);
box("entrance-crest", 1.05, 0.82, 0.16, 0, 4.82, -5.68, mats.trim, false);
const fountainBase = MeshBuilder.CreateCylinder("fountain-basin", {
  height: 0.48, diameter: 3.2, tessellation: 12
}, scene);
fountainBase.position.set(0, 0.34, 2.3);
add(fountainBase, mats.stone, true, true);
const fountainStem = MeshBuilder.CreateCylinder("fountain-stem", {
  height: 0.9, diameter: 0.72, tessellation: 10
}, scene);
fountainStem.position.set(0, 0.98, 2.3);
add(fountainStem, mats.trim, true, true);
const fountainCrystal = MeshBuilder.CreateCylinder("fountain-crystal", {
  height: 0.9, diameterTop: 0, diameterBottom: 0.9, tessellation: 6
}, scene);
fountainCrystal.position.set(0, 1.85, 2.3);
add(fountainCrystal, mats.glass, true, false);

const blockoutMeshes = [...scene.meshes];

// Low-cost local particle systems: amber leaves and a few warm fireflies.
const particleTexture = new DynamicTexture("aurora-particle-texture", { width: 32, height: 32 }, scene, false);
const particleContext = particleTexture.getContext();
particleContext.clearRect(0, 0, 32, 32);
const particleGradient = particleContext.createRadialGradient(16, 16, 1, 16, 16, 15);
particleGradient.addColorStop(0, "rgba(255,255,255,1)");
particleGradient.addColorStop(1, "rgba(255,255,255,0)");
particleContext.fillStyle = particleGradient;
particleContext.fillRect(0, 0, 32, 32);
particleTexture.update(false);
const autumnLeaves = new ParticleSystem("autumn-golden-leaves", 36, scene);
autumnLeaves.particleTexture = particleTexture;
autumnLeaves.emitter = new Vector3(0, 5.8, 0);
autumnLeaves.minEmitBox = new Vector3(-19, 0, -14);
autumnLeaves.maxEmitBox = new Vector3(19, 0, 14);
autumnLeaves.color1 = new Color4(0.88, 0.58, 0.18, 0.92);
autumnLeaves.color2 = new Color4(0.98, 0.76, 0.34, 0.82);
autumnLeaves.colorDead = new Color4(0.38, 0.24, 0.10, 0);
autumnLeaves.minSize = 0.035; autumnLeaves.maxSize = 0.085;
autumnLeaves.minLifeTime = 5; autumnLeaves.maxLifeTime = 9;
autumnLeaves.emitRate = 8;
autumnLeaves.direction1 = new Vector3(-0.35, -0.65, -0.18);
autumnLeaves.direction2 = new Vector3(0.35, -0.25, 0.18);
autumnLeaves.gravity = new Vector3(0, -0.12, 0);
autumnLeaves.minEmitPower = 0.15; autumnLeaves.maxEmitPower = 0.32;
autumnLeaves.blendMode = ParticleSystem.BLENDMODE_STANDARD;
autumnLeaves.start();
const warmFireflies = new ParticleSystem("warm-fireflies", 12, scene);
warmFireflies.particleTexture = particleTexture;
warmFireflies.emitter = new Vector3(0, 1.8, 0);
warmFireflies.minEmitBox = new Vector3(-14, 0, -10);
warmFireflies.maxEmitBox = new Vector3(14, 3, 10);
warmFireflies.color1 = new Color4(1, 0.72, 0.30, 0.9);
warmFireflies.color2 = new Color4(1, 0.88, 0.56, 0.75);
warmFireflies.colorDead = new Color4(1, 0.6, 0.2, 0);
warmFireflies.minSize = 0.025; warmFireflies.maxSize = 0.055;
warmFireflies.minLifeTime = 2; warmFireflies.maxLifeTime = 4;
warmFireflies.emitRate = 2;
warmFireflies.direction1 = new Vector3(-0.08, 0.02, -0.08);
warmFireflies.direction2 = new Vector3(0.08, 0.18, 0.08);
warmFireflies.minEmitPower = 0.02; warmFireflies.maxEmitPower = 0.08;
warmFireflies.blendMode = ParticleSystem.BLENDMODE_ADD;
warmFireflies.start();
window.__auroraVisualStatus = () => ({
  particleSystems: scene.particleSystems.map(system => system.name),
  palette: "autumn-twilight-moss",
  activeLights: scene.lights.filter(light => light.isEnabled()).length,
  lightTypes: scene.lights.filter(light => light.isEnabled()).map(light => light.getClassName()),
  amberPools: lanternLights.length,
  shadowMode: "blob-shadows",
  blobShadows: 2,
  audio: false
});
const runtimeOverlayMeshes = new Set();
function createSoftRadialOpacityTexture(name, size = 64, innerStop = 0.15) {
  const tex = new DynamicTexture(name, { width: size, height: size }, scene, false);
  const ctx = tex.getContext();
  const half = size / 2;
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, size, size);
  const grad = ctx.createRadialGradient(half, half, size * innerStop * 0.25, half, half, half);
  grad.addColorStop(0, "rgb(255,255,255)");
  grad.addColorStop(0.55, "rgb(145,145,145)");
  grad.addColorStop(1, "rgb(0,0,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  tex.getAlphaFromRGB = true;
  tex.update(false);
  return tex;
}
// Amber pools are emissive surfaces, not extra dynamic lights. Keep only the
// hemispheric twilight fill and directional key to avoid extra PBR light shaders.
const amberPoolOpacityTexture = createSoftRadialOpacityTexture("amber-pool-radial", 64, 0.2);
const lanternLights = [[-6.8, -4.7], [6.8, -4.7], [3.8, 7.4]].map(([x, z], index) => {
  const poolMaterial = new StandardMaterial("amber-lantern-pool-material-" + index, scene);
  poolMaterial.disableLighting = true;
  poolMaterial.disableDepthWrite = true;
  poolMaterial.diffuseColor = Color3.Black();
  poolMaterial.specularColor = Color3.Black();
  poolMaterial.emissiveColor = new Color3(0.16, 0.075, 0.022);
  poolMaterial.opacityTexture = amberPoolOpacityTexture;
  poolMaterial.alpha = 0.22;
  poolMaterial.backFaceCulling = false;
  const pool = MeshBuilder.CreateDisc("amber-lantern-pool-" + index, { radius: 1.9, tessellation: 32 }, scene);
  pool.rotation.x = Math.PI / 2;
  pool.position.set(x, 0.045, z);
  pool.scaling.set(1.15, 1, 1.15);
  pool.material = poolMaterial;
  pool.receiveShadows = false;
  pool.isPickable = false;
  pool.computeWorldMatrix(true); pool.freezeWorldMatrix();
  runtimeOverlayMeshes.add(pool);
  return {
    set intensity(value) {
      const strength = Math.max(0, Math.min(1.15, Number(value) || 0));
      poolMaterial.emissiveColor = new Color3(0.32 * strength, 0.15 * strength, 0.04 * strength);
      poolMaterial.alpha = 0.10 + strength * 0.24;
    }
  };
});
const gameplayLights = new Set([skyFill, sun]);
function enforceLightBudget() {
  // Imported GLBs may contain KHR_lights_punctual entries. Remove them before
  // any imported PBR material is allowed to compile its first shader.
  for (const light of [...scene.lights]) {
    if (!gameplayLights.has(light)) {
      light.setEnabled(false);
      light.dispose();
    }
  }
  return scene.lights.length;
}
// GLTF lights are registered while the loader is still resolving nodes.
// Intercept them at registration time: disposing them only in the import
// promise is too late on WebKit, which may compile a material during import.
const importedLightGuard = scene.onNewLightAddedObservable.add(light => {
  if (!gameplayLights.has(light)) {
    light.setEnabled(false);
    light.dispose();
  }
});

// Apply the PBR light cap as soon as imported materials enter the scene.
// Setting it only after ImportMeshAsync can be too late on WebKit: the GLTF
// loader may request the first shader variant while import is still resolving.
const importedMaterialGuard = scene.onNewMaterialAddedObservable.add(material => {
  if ("maxSimultaneousLights" in material) material.maxSimultaneousLights = 3;
});

// Visible protagonist is exclusively the Blender-authored rig; no procedural visual fallback.
const player = new TransformNode("player-root", scene);
player.position.set(SPAWN_POSITION.x, 0, SPAWN_POSITION.z);

// Dedicated invisible body handles collisions against buildings and tree trunks.
const collider = MeshBuilder.CreateCapsule("player-collider", { height: 1.7, radius: 0.34 }, scene);
collider.isVisible = false;
collider.isPickable = false;
collider.checkCollisions = true;
collider.ellipsoid = new Vector3(0.34, 0.82, 0.34);
collider.position.set(SPAWN_POSITION.x, 0.86, SPAWN_POSITION.z);

// Lightweight blob shadows avoid Babylon ShadowGenerator's poissonSamplers limit on WebKit.
const blobShadowOpacityTexture = createSoftRadialOpacityTexture("blob-shadow-radial", 64, 0.12);
const blobShadowMaterial = new StandardMaterial("blob-shadow-material", scene);
blobShadowMaterial.disableLighting = true;
blobShadowMaterial.disableDepthWrite = true;
blobShadowMaterial.diffuseColor = Color3.Black();
blobShadowMaterial.specularColor = Color3.Black();
blobShadowMaterial.emissiveColor = Color3.Black();
blobShadowMaterial.opacityTexture = blobShadowOpacityTexture;
blobShadowMaterial.alpha = 0.80;
blobShadowMaterial.backFaceCulling = false;

const protagonistBlobShadow = MeshBuilder.CreateDisc("protagonist-blob-shadow", { radius: 0.80, tessellation: 24 }, scene);
protagonistBlobShadow.rotation.x = Math.PI / 2;
protagonistBlobShadow.position.set(0, 0.04, 0);
protagonistBlobShadow.parent = player;
protagonistBlobShadow.material = blobShadowMaterial;
protagonistBlobShadow.receiveShadows = false;
protagonistBlobShadow.isPickable = false;
runtimeOverlayMeshes.add(protagonistBlobShadow);

const elowenBlobShadow = MeshBuilder.CreateDisc("elowen-blob-shadow", { radius: 0.78, tessellation: 24 }, scene);
elowenBlobShadow.rotation.x = Math.PI / 2;
elowenBlobShadow.position.set(0, 0.04, -1.5);
elowenBlobShadow.material = blobShadowMaterial;
elowenBlobShadow.receiveShadows = false;
elowenBlobShadow.isPickable = false;
elowenBlobShadow.computeWorldMatrix(true); elowenBlobShadow.freezeWorldMatrix();
runtimeOverlayMeshes.add(elowenBlobShadow);


// --- Playable first-arrival slice: interaction, objectives and persistent story state.
let pauseMovement = false;
let questStep = 0;
let spellUnlocked = false;
let litLanterns = [];
let selectedHouse = null;
try {
  const storySave = JSON.parse(localStorage.getItem("aurora-rpg-save-v1") || "null");
  if (storySave && storySave.version === 1 && Number.isInteger(storySave.questStep)) {
    questStep = Math.max(0, Math.min(6, storySave.questStep));
    spellUnlocked = Boolean(storySave.spellUnlocked);
    litLanterns = Array.isArray(storySave.litLanterns)
      ? [...new Set(storySave.litLanterns.map(id => ({ west: "lantern1", east: "lantern2", gate: "lantern3" }[id] || id)).filter(id => ["lantern1", "lantern2", "lantern3"].includes(id)))]
      : [];
    selectedHouse = typeof storySave.selectedHouse === "string" ? storySave.selectedHouse : null;
  }
} catch {}

let playerVitals = { hp: 100, maxHp: 100 };
try {
  const savedVitals = JSON.parse(localStorage.getItem("aurora-rpg-vitals-v1") || "null");
  if (savedVitals && savedVitals.version === 1) {
    const savedMaxHp = Number(savedVitals.maxHp);
    const savedHp = Number(savedVitals.hp);
    playerVitals.maxHp = Number.isFinite(savedMaxHp) ? Math.max(1, Math.min(1000, Math.floor(savedMaxHp))) : 100;
    playerVitals.hp = Number.isFinite(savedHp) ? Math.max(0, Math.min(playerVitals.maxHp, Math.floor(savedHp))) : playerVitals.maxHp;
  }
} catch {}
const cornerHud = mountCornerHud({
  getState: () => ({
    name: "Estudante",
    hp: playerVitals.hp,
    maxHp: playerVitals.maxHp,
    house: selectedHouse || "Academia Aurora",
    houseInitial: selectedHouse ? selectedHouse.slice(0, 1) : "A"
  })
});
function updateCornerHud() {
  cornerHud.update({
    name: "Estudante",
    hp: playerVitals.hp,
    maxHp: playerVitals.maxHp,
    house: selectedHouse || "Academia Aurora",
    houseInitial: selectedHouse ? selectedHouse.slice(0, 1) : "A"
  });
}
function savePlayerVitals() {
  try { localStorage.setItem("aurora-rpg-vitals-v1", JSON.stringify({ version: 1, ...playerVitals, updatedAt: Date.now() })); } catch {}
}
window.__auroraPlayerVitals = {
  get: () => ({ ...playerVitals }),
  damage: amount => { playerVitals.hp = Math.max(0, playerVitals.hp - Math.max(0, Number(amount) || 0)); savePlayerVitals(); updateCornerHud(); return playerVitals.hp; },
  heal: amount => { playerVitals.hp = Math.min(playerVitals.maxHp, playerVitals.hp + Math.max(0, Number(amount) || 0)); savePlayerVitals(); updateCornerHud(); return playerVitals.hp; },
  reset: () => { playerVitals.hp = playerVitals.maxHp; savePlayerVitals(); updateCornerHud(); return playerVitals.hp; }
};
savePlayerVitals();

const storySteps = [
  { title: "Chegue ao portal", detail: "Atravesse o pátio e examine o portal da Academia Aurora.", target: "portal" },
  { title: "Conheça a Mestra Elowen", detail: "Procure a professora junto ao caminho de entrada.", target: "elowen" },
  { title: "Consulte o mural", detail: "Leia os avisos para descobrir o começo da vida escolar.", target: "mural" },
  { title: "Aprenda Lumen", detail: "Converse novamente com Mestra Elowen para aprender seu primeiro feitiço.", target: "elowen" },
  { title: "Ilumine o pátio", detail: "Use Lumen (tecla 1) perto das três lanternas apagadas.", target: "lanterns" },
  { title: "Cerimônia de seleção", detail: "As lanternas se acenderam. Escolha a casa que representará sua jornada na Academia Aurora.", target: "house" },
  { title: "Primeiro dia concluído", detail: "Você chegou à Aurora, dominou Lumen e encontrou seu lugar na Academia. Sua jornada está salva.", target: null }
];
let schoolEventEngine = null;
let schoolEventData = null;
const pendingSchoolEventActions = [];
function renderSchoolEventPanel() {
  const list = document.getElementById("schoolEventList");
  if (!list) return;
  if (!schoolEventEngine) { list.textContent = "Carregando eventos…"; return; }
  const state = schoolEventEngine.getState();
  list.replaceChildren();
  for (const event of schoolEventEngine.getEventList()) {
    const progress = state.events[event.id];
    if (!progress && event.id !== "year1_arrival_ceremony") continue;
    const card = document.createElement("article");
    card.className = "school-event-card" + (progress?.status === "completed" ? " is-complete" : "");
    const heading = document.createElement("div");
    heading.className = "school-event-heading";
    const name = document.createElement("strong"); name.textContent = event.title;
    const status = document.createElement("span");
    status.textContent = progress?.status === "completed" ? "CONCLUÍDO" : progress?.status === "active" ? "EM ANDAMENTO" : "DISPONÍVEL";
    heading.append(name, status);
    const description = document.createElement("p"); description.textContent = event.description || "";
    const objectiveList = document.createElement("ul");
    for (const objective of event.objectives) {
      const item = document.createElement("li");
      const complete = progress?.completedObjectives?.includes(objective.id) === true;
      item.textContent = (complete ? "✓ " : "○ ") + objective.title;
      if (complete) item.className = "is-objective-complete";
      objectiveList.appendChild(item);
    }
    const reward = document.createElement("small");
    reward.textContent = progress?.status === "completed" && event.completionTitle
      ? "Título conquistado: " + event.completionTitle
      : "Título: " + (event.completionTitle || "sem título");
    card.append(heading, description, objectiveList, reward);
    list.appendChild(card);
  }
}
function startSchoolEvent(id) {
  if (!schoolEventEngine) { pendingSchoolEventActions.push({ type: "start", id }); return null; }
  const state = schoolEventEngine.getState();
  if (state.events[id]?.status === "completed") return state;
  const next = schoolEventEngine.start(id);
  renderSchoolEventPanel();
  return next;
}
function completeSchoolEventObjective(eventId, objectiveId) {
  if (!schoolEventEngine) { pendingSchoolEventActions.push({ type: "complete", eventId, objectiveId }); return null; }
  const state = schoolEventEngine.getState();
  if (state.events[eventId]?.status !== "active") return state;
  const next = schoolEventEngine.completeObjective(eventId, objectiveId);
  const definition = schoolEventEngine.getEventList().find(event => event.id === eventId);
  const progress = next.events[eventId];
  if (definition && definition.objectives.every(objective => progress.completedObjectives.includes(objective.id))) {
    schoolEventEngine.finish(eventId);
  }
  renderSchoolEventPanel();
  return schoolEventEngine.getState();
}
const storyActors = [
  { id: "portal", label: "Portal da Academia", x: 0, z: -10.8, radius: 2.3,
    message: "As portas da Academia Aurora se erguem diante de você. A inscrição dourada diz: ‘Toda jornada começa com uma escolha’. O frio parece menos intenso aqui." },
  { id: "elowen", label: "Mestra Elowen", x: 0, z: -1.5, radius: 2.2,
    message: "Mestra Elowen sorri ao reconhecer o novo estudante. ‘Bem-vindo à Aurora. Observe, pergunte e nunca tenha medo de aprender. A magia começa com atenção.’" },
  { id: "mural", label: "Mural de avisos", x: 8.6, z: 1.8, radius: 2.2,
    message: "No mural há um aviso: ‘Novos estudantes: apresentação no Salão Central. Fundamentos Arcanos com Mestra Elowen. Tragam curiosidade — e um caderno.’" }
];
// Visible landmarks for the three first-arrival interactions. These are authored
// after the technical blockout list so the imported Blender scene does not hide them.
const portalPlaque = MeshBuilder.CreateBox("arrival-portal-plaque", { width: 1.5, height: 0.9, depth: 0.12 }, scene);
portalPlaque.position.set(0, 2.25, -10.8);
add(portalPlaque, mats.trim, true, false);
const portalPlaqueFace = MeshBuilder.CreateBox("arrival-portal-plaque-face", { width: 1.25, height: 0.66, depth: 0.04 }, scene);
portalPlaqueFace.position.set(0, 2.25, -10.72);
add(portalPlaqueFace, mats.roof, false, false);

const noticeBoard = MeshBuilder.CreateBox("arrival-notice-board", { width: 1.9, height: 1.55, depth: 0.16 }, scene);
noticeBoard.position.set(8.6, 1.55, 1.8);
add(noticeBoard, mats.wood, true, false);
const noticeBoardFace = MeshBuilder.CreateBox("arrival-notice-board-face", { width: 1.62, height: 1.27, depth: 0.05 }, scene);
noticeBoardFace.position.set(8.6, 1.55, 1.7);
add(noticeBoardFace, mats.wall, false, false);
// Objective marker: the board sits far east of spawn and players missed it.
mats.warmGlow.emissiveColor = new Color3(0.55, 0.28, 0.05);
const noticeBoardMarker = MeshBuilder.CreatePolyhedron("notice-board-objective-marker", { type: 1, size: 0.30 }, scene);
noticeBoardMarker.position.set(8.6, 2.95, 1.8);
noticeBoardMarker.rotation.y = Math.PI / 4;
add(noticeBoardMarker, mats.warmGlow, false, false);
noticeBoardMarker.isPickable = false;
noticeBoardMarker.computeWorldMatrix(true); noticeBoardMarker.freezeWorldMatrix();
runtimeOverlayMeshes.add(noticeBoardMarker); // survive the procedural-decor suppression below

const lanternTargets = [
  { id: "lantern1", x: -6.8, z: -4.7 },
  { id: "lantern2", x: 6.8, z: -4.7 },
  { id: "lantern3", x: 3.8, z: 7.4 }
].map((target, index) => {
  const isLit = litLanterns.includes(target.id);
  const glowLight = lanternLights[index];
  glowLight.intensity = isLit ? 1.05 : 0.28;
  return { ...target, glowLight, lit: isLit, radius: 2.4 };
});

// --- Environmental storytelling pass: foreground architecture, garden beds,
// carved paths, house banners, benches and restrained magical light accents.
function detailBox(name, w, h, d, x, y, z, mat, rotY = 0) {
  const m = MeshBuilder.CreateBox(name, { width: w, height: h, depth: d }, scene);
  m.position.set(x, y, z); m.rotation.y = rotY;
  add(m, mat, true, false); m.isPickable = false; return m;
}
function planter(x, z, width = 2.2) {
  detailBox("granite planter", width, 0.42, 0.9, x, 0.22, z, mats.stone);
  for (let i = 0; i < 5; i++) {
    const shrub = MeshBuilder.CreateSphere("amber shrub", { diameter: 0.58, segments: 6 }, scene);
    shrub.position.set(x - width * 0.38 + i * width * 0.19, 0.68, z);
    shrub.scaling.y = 0.72; add(shrub, mats.grass, true, false); shrub.isPickable = false;
  }
}
function bench(x, z, angle = 0) {
  detailBox("cedar bench seat", 2.0, 0.16, 0.58, x, 0.62, z, mats.wood, angle);
  detailBox("cedar bench back", 2.0, 0.9, 0.14, x, 1.08, z + Math.cos(angle) * 0.27, mats.wood, angle);
  for (const side of [-0.72, 0.72]) {
    const leg = MeshBuilder.CreateBox("bench iron leg", { width: 0.12, height: 0.58, depth: 0.48 }, scene);
    leg.position.set(x + side * Math.cos(angle), 0.3, z - side * Math.sin(angle));
    leg.rotation.y = angle; add(leg, mats.trim, true, false);
  }
}
planter(-14.2, 2.8, 2.6); planter(14.2, 2.8, 2.6);
planter(-12.8, -4.0, 2.0); planter(12.8, -4.0, 2.0);
bench(-8.2, 5.0, Math.PI / 2); bench(8.2, 5.0, -Math.PI / 2);
for (const x of [-3.1, 3.1]) {
  const bannerPole = MeshBuilder.CreateCylinder("academy banner pole", { height: 4.6, diameter: 0.09, tessellation: 8 }, scene);
  bannerPole.position.set(x, 2.3, -5.0); add(bannerPole, mats.trim, true, false);
  const banner = MeshBuilder.CreateBox("academy house banner", { width: 0.95, height: 1.75, depth: 0.07 }, scene);
  banner.position.set(x + (x < 0 ? 0.46 : -0.46), 3.0, -5.0);
  add(banner, x < 0 ? mats.robe : mats.grass, true, false);
}
const fountainWater = MeshBuilder.CreateCylinder("fountain enchanted water", { height: 0.045, diameter: 2.55, tessellation: 32 }, scene);
fountainWater.position.set(0, 0.61, 2.3);
const waterMat = material("fountain-water", "#33505e", 0.32, 0.08);
waterMat.emissiveColor = new Color3(0.008, 0.02, 0.028);
add(fountainWater, waterMat, false, false);
const runeRing = MeshBuilder.CreateTorus("fountain rune inlay", { diameter: 4.5, thickness: 0.055, tessellation: 48 }, scene);
runeRing.position.set(0, 0.11, 2.3); add(runeRing, mats.trim, false, false);
for (let i = 0; i < 8; i++) {
  const angle = i * Math.PI / 4;
  const rune = MeshBuilder.CreateBox("fountain rune marker", { width: 0.16, height: 0.035, depth: 0.62 }, scene);
  rune.position.set(Math.cos(angle) * 2.05, 0.14, 2.3 + Math.sin(angle) * 2.05);
  rune.rotation.y = -angle; add(rune, mats.trim, false, false);
}
for (const x of [-15.5, 15.5]) {
  const plinth = MeshBuilder.CreateCylinder("crystal plinth", { height: 0.42, diameter: 1.05, tessellation: 8 }, scene);
  plinth.position.set(x, 0.21, -2.0); add(plinth, mats.darkMetal, true, false);
  const crystal = MeshBuilder.CreateCylinder("twilight medallion obelisk", { height: 2.1, diameterTop: 0, diameterBottom: 0.85, tessellation: 6 }, scene);
  crystal.position.set(x, 1.35, -2.0); crystal.rotation.z = 0.08; add(crystal, mats.glass, true, false);
}

const transitionOverlay = document.getElementById("sceneTransition");
let transitionBusy = false;
function runSceneTransition(change, duration = 220) {
  if (transitionBusy) { change?.(); return; }
  transitionBusy = true;
  transitionOverlay.classList.add("is-active");
  window.setTimeout(() => {
    try { change?.(); } finally {
      window.setTimeout(() => { transitionOverlay.classList.remove("is-active"); transitionBusy = false; }, duration);
    }
  }, duration);
}
window.__auroraTransition = runSceneTransition;
const keys = new Set();
const directions = new Set();
const activePointers = new Map();
const mouseDirections = new Set();
const touchContacts = new Map();
const latchedKeys = new Set(); // short tap between slow frames still moves once
const clearDirectionalInput = () => { keys.clear(); latchedKeys.clear(); directions.clear(); activePointers.clear(); mouseDirections.clear(); touchContacts.clear(); };
const cameraRotateButton = document.getElementById("cameraRotate");
let cameraQuarterTurn = 0;
cameraRotateButton?.addEventListener("click", () => {
  clearDirectionalInput();
  cameraQuarterTurn = (cameraQuarterTurn + 1) % 4;
  runSceneTransition(() => {
    camera.alpha = Math.PI / 2 + cameraQuarterTurn * Math.PI / 2;
    cameraRotateButton.setAttribute("aria-label", "Girar câmera; orientação " + (cameraQuarterTurn * 90) + " graus");
  }, 140);
});

const storyPanel = document.createElement("section");
storyPanel.id = "storyPanel";
storyPanel.innerHTML = '<div class="story-mobile-bar"><strong id="storySummary">Chegue ao portal · 0/6</strong><span id="scheduleChip">Dia 1 · 08:00 · Pátio</span><button id="storyToggle" type="button" aria-expanded="false" aria-label="Expandir missão">＋</button></div><div class="story-kicker">CAPÍTULO 1 · A CHEGADA</div><strong id="questTitle"></strong><p id="questDetail"></p><div id="questProgress" aria-label="Progresso da missão"></div><button id="resetProgress" type="button">↺ Reiniciar jornada</button><div id="spellState"></div><div id="houseChoices"></div><section id="schoolEventPanel" aria-live="polite" aria-label="Eventos escolares"><div class="event-panel-title">EVENTOS DO 1º ANO</div><div id="schoolEventList">Carregando eventos…</div></section><div id="interactHint">Explore o pátio · WASD / setas · E para interagir</div>';
document.body.appendChild(storyPanel);
const scheduleChip = document.getElementById("scheduleChip");
let actionSchedule = null;
let actionDay = 1;
let actionBlockIndex = 2;
function renderScheduleBlock() {
  const blocks = actionSchedule?.schoolWeek?.dailyBlocks || [];
  const block = blocks[actionBlockIndex] || blocks[2];
  if (scheduleChip && block) scheduleChip.textContent = "Dia " + actionDay + " · " + block.start + " · Pátio";
  renderTodayPanel();
}
const todayPanel = document.getElementById("todayPanel");
const todayToggle = document.getElementById("todayToggle");
const todayClasses = document.getElementById("todayClasses");
const todayAgenda = document.getElementById("todayAgenda");
function renderTodayPanel() {
  if (!actionSchedule || !todayPanel) return;
  const days = actionSchedule.schoolWeek.days || [];
  const dayIndex = (actionDay - 1) % 7;
  const dayName = days[dayIndex] || ("Dia " + actionDay);
  const dayPlan = actionSchedule.schoolWeek.weeklyGrid?.find(day => day.day === dayName);
  const step = storySteps[questStep];
  document.getElementById("todayDay").textContent = dayName + " · Dia " + actionDay;
  document.getElementById("todayMissionTitle").textContent = step?.title || "Jornada concluída";
  document.getElementById("todayMissionDetail").textContent = step?.detail || "Você concluiu as atividades disponíveis nesta etapa.";
  todayClasses.replaceChildren(...(dayPlan?.lessons || []).map(name => {
    const item = document.createElement("li"); item.textContent = name; return item;
  }));
  const blocks = actionSchedule.schoolWeek.dailyBlocks || [];
  todayAgenda.replaceChildren(...blocks.map((block, index) => {
    const item = document.createElement("li");
    if (index === actionBlockIndex) item.className = "is-current";
    const time = document.createElement("time"); time.textContent = block.start + "–" + block.end;
    const activity = document.createElement("span"); activity.textContent = block.activity;
    item.append(time, activity); return item;
  }));
  document.getElementById("todaySideQuest").textContent = "Missões secundárias: ainda não há tarefas extras desbloqueadas nesta etapa.";
}
todayToggle?.addEventListener("click", () => {
  todayPanel.hidden = !todayPanel.hidden;
  todayToggle.setAttribute("aria-expanded", String(!todayPanel.hidden));
});
document.getElementById("todayClose")?.addEventListener("click", () => {
  todayPanel.hidden = true; todayToggle?.setAttribute("aria-expanded", "false");
});
function advanceScheduleBlock({ silent = false } = {}) {
  if (!actionSchedule) return;
  const blocks = actionSchedule.schoolWeek.dailyBlocks || [];
  actionBlockIndex += 1;
  if (actionBlockIndex >= blocks.length) { actionBlockIndex = 0; actionDay += 1; }
  if (silent) renderScheduleBlock();
  else runSceneTransition(renderScheduleBlock);
}
fetch("/data/schedule.json").then(response => {
  if (!response.ok) throw new Error("schedule.json HTTP " + response.status);
  return response.json();
}).then(data => { actionSchedule = data; renderScheduleBlock(); }).catch(error => console.warn("[Aurora schedule]", error));
const storyToggle = document.getElementById("storyToggle");
if (window.matchMedia("(max-width: 760px)").matches) storyPanel.classList.add("is-collapsed");
storyToggle.addEventListener("click", () => {
  const collapsed = storyPanel.classList.toggle("is-collapsed");
  storyToggle.textContent = collapsed ? "＋" : "−";
  storyToggle.setAttribute("aria-expanded", String(!collapsed));
  storyToggle.setAttribute("aria-label", collapsed ? "Expandir missão" : "Recolher missão");
});
const dialog = document.createElement("div");
dialog.id = "storyDialog";
dialog.setAttribute("role", "dialog");
dialog.setAttribute("aria-live", "polite");
dialog.innerHTML = '<p id="dialogText"></p><button id="dialogClose" type="button">Continuar</button>';
document.body.appendChild(dialog);
const touchInteract = document.createElement("button");
touchInteract.id = "touchInteract";
touchInteract.type = "button";
touchInteract.textContent = "INTERAGIR";
document.body.appendChild(touchInteract);
const houseChoices = document.getElementById("houseChoices");
const houseOptions = [
  { id: "Aurora", description: "Coragem, iniciativa e esperança · Celestine Arvand" },
  { id: "Brumafria", description: "Paciência, estratégia e lealdade · Theron Voss" },
  { id: "Raizalta", description: "Criatividade, cuidado e curiosidade · Lysandra Florent" }
];
for (const house of houseOptions) {
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.house = house.id;
  button.textContent = house.id + " — " + house.description;
  button.addEventListener("click", () => {
    selectedHouse = house.id;
    completeSchoolEventObjective("year1_arrival_ceremony", "choose_house");
    updateCornerHud();
    questStep = 6;
    saveStory();
    updateStoryUI();
    document.getElementById("dialogText").textContent =
      "A cerimônia anuncia sua casa: " + house.id + ". " + house.description + ". Uma nova etapa da sua vida começa na Academia Aurora.";
    dialogOpen = true;
    dialog.style.display = "block";
  });
  houseChoices.appendChild(button);
}
let nearbyActor = null;
let dialogOpen = false;
let afterCourtyardCutsceneStarted = false;
function updateStoryUI() {
  const step = storySteps[questStep];
  document.getElementById("questTitle").textContent = step.title;
  document.getElementById("questDetail").textContent =
    questStep === 4 ? step.detail + " (" + litLanterns.length + "/3)" : step.detail;
  document.getElementById("spellState").textContent =
    (spellUnlocked ? "✦ Feitiço aprendido: LUMEN · tecla 1" : "Feitiços: ainda não aprendidos") +
    (selectedHouse ? " · Casa: " + selectedHouse : "");
  const progress = document.getElementById("questProgress");
  const total = 6;
  const completed = Math.min(questStep, total);
  document.getElementById("storySummary").textContent = "Chegue ao portal · " + completed + "/" + total;
  progress.innerHTML = '<div class="progress-track"><span style="width:' + (completed / total * 100) + '%"></span></div><div class="progress-caption">JORNADA · ' + completed + ' / ' + total + ' ETAPAS</div>' +
    (questStep === 4 ? '<div class="lantern-pips">' + [0,1,2].map(i => '<i class="' + (i < litLanterns.length ? 'lit' : '') + '"></i>').join('') + '</div>' : '');
  houseChoices.style.display = questStep === 5 && !selectedHouse ? "grid" : "none";
  renderTodayPanel();
  renderSchoolEventPanel();
}
let progressRestoreComplete = false;
function saveStory() {
  try {
    localStorage.setItem("aurora-rpg-save-v1", JSON.stringify({
      version: 1, questStep, spellUnlocked, litLanterns, selectedHouse, updatedAt: Date.now()
    }));
    saveProgress();
  } catch {}
}
function startAfterCourtyardCutscene() {
  if (afterCourtyardCutsceneStarted) return;
  afterCourtyardCutsceneStarted = true;
  pauseMovement = true;
  cornerHud.setVisible(false);
  let economy = { studentCoins: 12, inventory: [], cutsceneCompleted: false };
  try {
    const saved = JSON.parse(localStorage.getItem("aurora-rpg-economy-v1") || "null");
    if (saved && saved.version === 1) {
      economy.studentCoins = Math.max(0, Math.min(500, Math.floor(Number(saved.studentCoins) || 0)));
      economy.inventory = Array.isArray(saved.inventory) ? saved.inventory : [];
      economy.cutsceneCompleted = Boolean(saved.cutsceneCompleted);
    }
  } catch {}
  if (economy.cutsceneCompleted) {
    pauseMovement = false;
    cornerHud.setVisible(true);
    setStatus("Sua preparação inicial já foi concluída.");
    advanceScheduleBlock();
    return;
  }
  mountAfterCourtyardCutscene({
    balance: economy.studentCoins,
    onComplete: ({ items, spent, remaining }) => {
      const existing = new Set(economy.inventory.map(item => item.id));
      const inventory = [...economy.inventory, ...items.filter(item => !existing.has(item.id))];
      const next = { version: 1, studentCoins: remaining, inventory, cutsceneCompleted: true, updatedAt: Date.now() };
      try { localStorage.setItem("aurora-rpg-economy-v1", JSON.stringify(next)); } catch {}
      window.__auroraEconomyStatus = () => ({ studentCoins: next.studentCoins, inventory: next.inventory.map(item => item.id), spent });
      pauseMovement = false;
      cornerHud.setVisible(true);
      saveStory();
      setStatus(items.length
        ? "Materiais guardados. Volte a explorar a Academia Aurora."
        : "Você concluiu a preparação sem comprar materiais.");
      advanceScheduleBlock();
    },
    onCancel: () => {
      pauseMovement = false;
      cornerHud.setVisible(true);
      afterCourtyardCutsceneStarted = false;
    }
  });
}
function closeDialog() {
  clearDirectionalInput();
  dialogOpen = false;
  dialog.style.display = "none";
  if (questStep === 6 && selectedHouse && !afterCourtyardCutsceneStarted) {
    startAfterCourtyardCutscene();
    return;
  }
  if (!pauseMovement) advanceScheduleBlock({ silent: true });
}
let nearbyLantern = null;
function castLume() {
  if (!spellUnlocked || questStep !== 4) return;
  if (dialogOpen) return;
  if (!nearbyLantern) {
    document.getElementById("dialogText").textContent = "Lumen! A luz surge na ponta dos seus dedos, mas você precisa se aproximar de uma das lanternas apagadas.";
    dialogOpen = true;
    dialog.style.display = "block";
    return;
  }
  if (!nearbyLantern.lit) {
    if (protagonistWalkGroup?.isPlaying) protagonistWalkGroup.stop();
    protagonistIdleGroup?.stop();
    if (protagonistCastGroup) { protagonistCastGroup.stop(); protagonistCastGroup.start(false); protagonistCastGroup.onAnimationGroupEndObservable.addOnce(() => protagonistIdleGroup?.start(true)); }
    nearbyLantern.lit = true;
    nearbyLantern.glowLight.intensity = 0.85;
    if (!litLanterns.includes(nearbyLantern.id)) litLanterns.push(nearbyLantern.id);
    completeSchoolEventObjective("year1_first_light", "light_" + nearbyLantern.id);
    if (litLanterns.length === 3) questStep = 5;
    saveStory();
    updateStoryUI();
    document.getElementById("dialogText").textContent =
      litLanterns.length === 3 ? "As três lanternas se acendem em sequência. Mestra Elowen observa, satisfeita: ‘Muito bem. Sua jornada na Aurora começou.’" :
      "Lumen! Uma chama dourada desperta na lanterna. (" + litLanterns.length + "/3)";
    dialogOpen = true;
    dialog.style.display = "block";
  }
}
function interact() {
  if (dialogOpen) return;
  if (!nearbyActor) {
    document.getElementById("dialogText").textContent =
      "Você está no pátio da Academia Aurora. Caminhe até o portal, a Mestra Elowen ou o mural; quando estiver perto, pressione E ou toque em INTERAGIR.";
    dialogOpen = true;
    dialog.style.display = "block";
    return;
  }
  const completedStoryStep = questStep;
  const expected = storySteps[questStep]?.target;
  if (!expected || nearbyActor.id !== expected) {
    document.getElementById("dialogText").textContent =
      nearbyActor.id === "portal" ? "O portal está silencioso. Talvez haja alguém esperando por você no pátio." :
      "Você ainda precisa concluir a etapa anterior da sua chegada.";
  } else if (expected === "lanterns") {
    document.getElementById("dialogText").textContent = "Você aprendeu Lumen. Aproxime-se de cada uma das três lanternas apagadas e pressione 1 para acendê-las.";
  } else {
    document.getElementById("dialogText").textContent = questStep === 3
      ? "Mestra Elowen ergue a varinha. ‘Este é Lumen: concentre a intenção na ponta da varinha e deixe a luz responder. Agora tente acender as três lanternas do pátio com a tecla 1.’"
      : nearbyActor.message;
    if (questStep === 3) {
      spellUnlocked = true;
      startSchoolEvent("year1_first_light");
      completeSchoolEventObjective("year1_first_light", "learn_lumen");
    }
    questStep = Math.min(5, questStep + 1);
    if (completedStoryStep === 0) completeSchoolEventObjective("year1_arrival_ceremony", "arrive_at_portal");
    if (completedStoryStep === 1) completeSchoolEventObjective("year1_arrival_ceremony", "meet_elowen");
    if (completedStoryStep === 2) completeSchoolEventObjective("year1_arrival_ceremony", "read_noticeboard");
    saveStory();
    updateStoryUI();
  }
  saveProgress(); saveStory();
  dialogOpen = true;
  dialog.style.display = "block";
}
document.getElementById("dialogClose").addEventListener("click", closeDialog);
touchInteract.addEventListener("click", () => {
  if (questStep === 4 && nearbyLantern) castLume();
  else interact();
});
window.addEventListener("keydown", event => {
  if (document.getElementById("aurora-start-menu")) return;
  if (event.key === "1" && !event.repeat) {
    event.preventDefault();
    castLume();
  }
  if (event.key.toLowerCase() === "e" && !event.repeat) {
    event.preventDefault();
    interact();
  }
  if (event.key === "Escape") closeDialog();
});
updateStoryUI();
saveStory();
if (questStep === 6 && selectedHouse) startAfterCourtyardCutscene();
document.getElementById("resetProgress")?.addEventListener("click", () => {
  if (!window.confirm("Reiniciar a jornada da Academia Aurora? O progresso salvo será apagado.")) return;
  localStorage.removeItem("aurora-pilot-v1"); localStorage.removeItem("aurora-rpg-save-v1"); localStorage.removeItem("aurora-rpg-economy-v1"); window.location.reload();
});

const directionActive = dir => directions.has(dir) || mouseDirections.has(dir) ||
  [...activePointers.values()].includes(dir) || [...touchContacts.values()].includes(dir);
const movementKeys = ["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"];
const codeMap = Object.freeze({
  KeyW: "w", KeyA: "a", KeyS: "s", KeyD: "d",
  ArrowUp: "arrowup", ArrowDown: "arrowdown",
  ArrowLeft: "arrowleft", ArrowRight: "arrowright"
});
const normalizeMovementKey = event => codeMap[event.code] || event.key.toLowerCase();
let lastKeyEvent = null;
let lastPointerEvent = null;
let lastMovementDebug = { dt: 0, paused: pauseMovement, keys: [], input: { right: 0, down: 0 },
  forward: { x: -Math.SQRT1_2, z: Math.SQRT1_2 },
  right: { x: Math.SQRT1_2, z: Math.SQRT1_2 },
  desired: null, blocked: null, position: { x: player.position.x, z: player.position.z } };
window.addEventListener("keydown", event => {
  if (document.getElementById("aurora-start-menu")) return;
  const target = event.target;
  const editing = target instanceof HTMLElement &&
    (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
  if (editing) return;
  const key = normalizeMovementKey(event);
  lastKeyEvent = { type: "keydown", code: event.code, key: event.key, normalized: key, repeat: event.repeat, at: performance.now() };
  if (movementKeys.includes(key) || key === " ") event.preventDefault();
  keys.add(key); if (movementKeys.includes(key)) latchedKeys.add(key);
}, { capture: true });
window.addEventListener("keyup", event => {
  const key = normalizeMovementKey(event);
  lastKeyEvent = { type: "keyup", code: event.code, key: event.key, normalized: key, repeat: event.repeat, at: performance.now() };
  keys.delete(key);
}, { capture: true });
window.addEventListener("blur", clearDirectionalInput);
document.addEventListener("visibilitychange", () => { if (document.hidden) clearDirectionalInput(); });
// Pointer state is keyed by pointerId and released at window level. Do not bind
// movement lifetime to pointer capture/lostpointercapture: WebKit can revoke
// capture during a held touch, which previously cleared the direction mid-press.
window.addEventListener("pointerdown", event => {
  const target = event.target instanceof Element ? event.target.closest("#touch [data-dir]") : null;
  const dir = target?.dataset?.dir;
  lastPointerEvent = { type: "pointerdown", pointerId: event.pointerId, pointerType: event.pointerType, dir: dir || null, at: performance.now() };
  if (!dir) return;
  event.preventDefault();
  activePointers.set(event.pointerId, dir);
}, { capture: true, passive: false });
window.addEventListener("pointerup", event => {
  const dir = activePointers.get(event.pointerId);
  lastPointerEvent = { type: "pointerup", pointerId: event.pointerId, pointerType: event.pointerType, dir: dir || null, at: performance.now() };
  if (dir) activePointers.delete(event.pointerId);
}, { capture: true, passive: false });
window.addEventListener("pointercancel", event => {
  lastPointerEvent = { type: "pointercancel", pointerId: event.pointerId, pointerType: event.pointerType, dir: activePointers.get(event.pointerId) || null, at: performance.now() };
  activePointers.delete(event.pointerId);
}, { capture: true, passive: false });
// WebKit can deliver Pointer Events without maintaining a held pointer through
// the whole press when the page is in mobile emulation. Keep a mouse fallback
// independent from pointer capture; real touch continues through Touch Events.
window.addEventListener("mouseup", () => mouseDirections.clear(), { capture: true });
document.querySelectorAll("#touch [data-dir]").forEach(button => {
  button.addEventListener("mousedown", event => {
    event.preventDefault();
    mouseDirections.add(event.currentTarget.dataset.dir);
  }, { passive: false });
  const pressTouch = event => {
    event.preventDefault();
    const dir = event.currentTarget.dataset.dir;
    if (event.changedTouches?.length) {
      for (const touch of event.changedTouches) touchContacts.set(touch.identifier, dir);
    } else {
      directions.add(dir);
    }
  };
  const releaseTouch = event => {
    event.preventDefault();
    if (event.changedTouches?.length) {
      for (const touch of event.changedTouches) touchContacts.delete(touch.identifier);
    } else {
      directions.delete(event.currentTarget.dataset.dir);
    }
  };
  // Touch Events remain a separate fallback path for Safari versions that
  // do not deliver Pointer Events. Both inputs feed directionActive() below.
  button.addEventListener("touchstart", pressTouch, { passive: false });
  button.addEventListener("touchend", releaseTouch, { passive: false });
  button.addEventListener("touchcancel", releaseTouch, { passive: false });
  button.addEventListener("touchmove", event => event.preventDefault(), { passive: false });
  button.addEventListener("contextmenu", event => event.preventDefault());
});

let saved = null;
try { saved = JSON.parse(localStorage.getItem("aurora-pilot-v1") || "null"); } catch {}
if (saved && saved.version === 1 && Number.isFinite(saved.x) && Number.isFinite(saved.z)) {
  player.position.set(Math.max(-19.2, Math.min(19.2, saved.x)), 0, Math.max(-15.2, Math.min(15.2, saved.z)));
  collider.position.set(player.position.x, 0.86, player.position.z);
}
// Start centered on the authoritative spawn/restored position; subsequent
// movement is followed smoothly by the render-loop camera controller.
camera.target.set(player.position.x, 1.05, player.position.z - CAMERA_LOOK_AHEAD_Z);
// The restored position (or a fresh-game spawn) is now authoritative.
progressRestoreComplete = true;
function saveProgress() {
  if (!progressRestoreComplete) return;
  try {
    localStorage.setItem("aurora-pilot-v1", JSON.stringify({
      version: 1, x: player.position.x, z: player.position.z, savedAt: Date.now()
    }));
  } catch {}
}
window.__auroraDeviceProfile = { isTouchDevice, isMobile, userAgent: navigator.userAgent, maxTouchPoints: navigator.maxTouchPoints || 0 };
window.__auroraDetectTouchDevice = detectTouchDevice;
window.__auroraDebug = { player, collider, camera, keys, scene, saveProgress, saveStory, cornerHud,
  get schoolEvents() { return schoolEventEngine; },
  setStoryStateForTest(state = {}) {
    questStep = Math.max(0, Math.min(6, Number.isInteger(state.questStep) ? state.questStep : questStep));
    spellUnlocked = state.spellUnlocked ?? spellUnlocked;
    litLanterns = Array.isArray(state.litLanterns) ? [...state.litLanterns] : litLanterns;
    selectedHouse = state.selectedHouse ?? null;
    updateStoryUI();
    saveStory();
    return { questStep, spellUnlocked, litLanterns: [...litLanterns], selectedHouse };
  },
  cameraFollowStatus() {
    return {
      target: { x: camera.target.x, y: camera.target.y, z: camera.target.z },
      player: { x: player.position.x, z: player.position.z },
      lag: Math.hypot(camera.target.x - player.position.x, camera.target.z - (player.position.z - CAMERA_LOOK_AHEAD_Z)),
      bounds: cameraBounds()
    };
  },
  telemetry() {
    const active = scene.getActiveMeshes();
    let activeSubMeshes = 0;
    for (let i = 0; i < active.length; i++) activeSubMeshes += Math.max(1, active.data[i].subMeshes?.length || 0);
    const samples = drawCallSamples;
    return {
      drawCalls: samples.length ? samples[samples.length - 1] : null,
      drawCallsAvg: samples.length ? Math.round((samples.reduce((a, b) => a + b, 0) / samples.length) * 10) / 10 : null,
      drawCallsMax: samples.length ? Math.max(...samples) : null,
      drawCallSamples: samples.length,
      drawCallsMethod: "per-frame: fetchNewFrame@onBeforeAnimations + current@onAfterRender",
      activeTriangles: Math.round(scene.getActiveIndices() / 3),
      activeMeshes: active.length,
      activeSubMeshes,
      particleSystems: scene.particleSystems.length,
      materials: scene.materials.length,
      runtimeMaterialClones,
      effectiveDpr: 1 / engine.getHardwareScalingLevel()
    };
  },
  get frameCount() { return frameCount; }, get lastFrameAt() { return lastFrameAt; },
  get paused() { return pauseMovement; },
  get input() { return { right: Number(keys.has("d") || keys.has("arrowright") || directionActive("right")) - Number(keys.has("a") || keys.has("arrowleft") || directionActive("left")), down: Number(keys.has("s") || keys.has("arrowdown") || directionActive("down")) - Number(keys.has("w") || keys.has("arrowup") || directionActive("up")) }; },
  get lastKeyEvent() { return lastKeyEvent; }, get lastPointerEvent() { return lastPointerEvent; }, get activePointers() { return [...activePointers.entries()]; },
  get lastMovement() { return lastMovementDebug; },
  get facing() { return protagonistRoot ? { rootYaw: player.rotation.y, modelYaw: protagonistRoot.rotation.y, worldYaw: player.rotation.y + protagonistRoot.rotation.y } : null; },
  get facingAlignment() {
    const delta = lastMovementDebug?.displacement;
    if (!protagonistRoot || !delta) return null;
    const distance = Math.hypot(delta.x, delta.z);
    if (distance <= 1e-6) return null;
    const front = protagonistRoot.getDirection(protagonistFrontLocal).normalize();
    return front.x * (delta.x / distance) + front.z * (delta.z / distance);
  },
  get spawnPosition() { return { ...SPAWN_POSITION }; },
  get cameraLookAheadZ() { return CAMERA_LOOK_AHEAD_Z; },
  get spawnCollision() { const { x, z } = SPAWN_POSITION; return { blocked: isMovementBlocked(x, z), xProbe: isMovementBlocked(x + 0.1, z), zProbe: isMovementBlocked(x, z + 0.1), clear: courtyardMeta !== null && !isMovementBlocked(x, z), position: { x, z } }; },
  getCollisionProbe(x, z) {
    const obstacle = courtyardMeta?.obstacles?.find(r => x >= r.minX - 0.34 && x <= r.maxX + 0.34 && z >= r.minZ - 0.34 && z <= r.maxZ + 0.34);
    return { blocked: isMovementBlocked(x, z), obstacleId: obstacle?.id ?? null };
  },
  setPaused(value) { pauseMovement = Boolean(value); },
  getNearbyActor() { return nearbyActor?.id ?? null; }, getNearbyLantern() { return nearbyLantern?.id ?? null; }, getQuestStep() { return questStep; }, getFrameTimes() { return [...frameTimesMs]; } };
fetch("/data/school-events-year1.json").then(response => {
  if (!response.ok) throw new Error("school-events-year1.json HTTP " + response.status);
  return response.json();
}).then(data => {
  schoolEventData = data;
  schoolEventEngine = createSchoolEventEngine({ events: data.events });
  window.__auroraSchoolEvents = schoolEventEngine;
  const savedState = schoolEventEngine.getState();
  if (!Object.keys(savedState.events).length) startSchoolEvent("year1_arrival_ceremony");
  if (questStep >= 3 && savedState.events.year1_first_light?.status !== "completed") startSchoolEvent("year1_first_light");
  for (const action of pendingSchoolEventActions.splice(0)) {
    if (action.type === "start") startSchoolEvent(action.id);
    else completeSchoolEventObjective(action.eventId, action.objectiveId);
  }
  renderSchoolEventPanel();
}).catch(error => setFatalError(error, "Falha ao inicializar eventos escolares"));

window.addEventListener("pagehide", () => { saveProgress(); saveStory(); });
document.addEventListener("visibilitychange", () => {
  if (document.hidden) { saveProgress(); saveStory(); }
  else { saveProgress(); saveStory(); }
});
window.addEventListener("beforeunload", () => { saveProgress(); saveStory(); });
// A wall-clock autosave remains reliable even when the render loop is throttled.
window.setInterval(() => { saveStory(); }, 1000);

// courtyard_meta.json is the sole source of collision geometry.
let courtyardMeta = null;
const miniMapCanvas = document.getElementById("miniMapCanvas");
const miniMapContext = miniMapCanvas?.getContext("2d") || null;
let miniMapRenderCount = 0;
let miniMapArrowDirection = { x: 0, y: -1 };
function renderMiniMap() {
  if (!miniMapContext || !courtyardMeta?.bounds) return;
  const ctx = miniMapContext, width = miniMapCanvas.width, height = miniMapCanvas.height;
  const bounds = courtyardMeta.bounds, pad = 10;
  const sx = (width - pad * 2) / (bounds.maxX - bounds.minX);
  const sz = (height - pad * 2) / (bounds.maxZ - bounds.minZ);
  const point = (x,z) => ({ x: pad + (x - bounds.minX) * sx, y: pad + (bounds.maxZ - z) * sz });
  const rect = area => {
    const topLeft = point(area.minX, area.maxZ), bottomRight = point(area.maxX, area.minZ);
    ctx.fillRect(topLeft.x, topLeft.y, bottomRight.x - topLeft.x, bottomRight.y - topLeft.y);
  };
  ctx.clearRect(0,0,width,height);
  ctx.fillStyle = "#0b1926"; ctx.fillRect(0,0,width,height);
  ctx.strokeStyle = "#91aab455"; ctx.lineWidth = 1; ctx.strokeRect(pad,pad,width-pad*2,height-pad*2);
  ctx.fillStyle = "#527b6b66"; (courtyardMeta.walkable || []).forEach(rect);
  ctx.fillStyle = "#6c7880"; (courtyardMeta.obstacles || []).forEach(rect);
  const activeTarget = storySteps[questStep]?.target;
  const activeAnchors = activeTarget === "portal" ? ["portal"] : activeTarget === "elowen" ? ["elowen"] :
    activeTarget === "mural" ? ["noticeboard"] : activeTarget === "lanterns" ? lanternTargets.filter(l => !l.lit).map(l => l.id) : [];
  for (const [id,anchor] of Object.entries(courtyardMeta.anchors || {})) {
    const p = point(anchor.x,anchor.z);
    ctx.beginPath(); ctx.arc(p.x,p.y,activeAnchors.includes(id) ? 4.5 : 3,0,Math.PI*2);
    ctx.fillStyle = activeAnchors.includes(id) ? "#efbd6c" : (id.startsWith("lantern") ? "#bd9b62" : "#91b9d2");
    ctx.fill();
  }
  const playerPoint = point(player.position.x,player.position.z);
  const displacement = lastMovementDebug?.displacement;
  const moving = displacement && Math.hypot(displacement.x, displacement.z) > 1e-6;
  const heading = moving ? displacement : { x: Math.sin(player.rotation.y), z: Math.cos(player.rotation.y) };
  const screenHeading = { x: heading.x * sx, y: -heading.z * sz };
  const headingLength = Math.hypot(screenHeading.x, screenHeading.y);
  miniMapArrowDirection = headingLength > 1e-6
    ? { x: screenHeading.x / headingLength, y: screenHeading.y / headingLength }
    : { x: 0, y: -1 };
  ctx.save(); ctx.translate(playerPoint.x,playerPoint.y); ctx.rotate(Math.atan2(miniMapArrowDirection.x, -miniMapArrowDirection.y));
  ctx.beginPath(); ctx.moveTo(0,-6); ctx.lineTo(-4.5,4); ctx.lineTo(4.5,4); ctx.closePath();
  ctx.fillStyle = "#8fe0dc"; ctx.strokeStyle = "#102431"; ctx.lineWidth = 1.5; ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.fillStyle = "#d8e5e8"; ctx.font = "bold 8px system-ui"; ctx.fillText("N",width-13,9);
  miniMapRenderCount++;
}
window.__auroraMiniMapStatus = () => ({ ready: Boolean(miniMapContext && courtyardMeta), renderCount: miniMapRenderCount,
  anchorCount: Object.keys(courtyardMeta?.anchors || {}).length, player: { x: player.position.x, z: player.position.z },
  arrowDirection: { ...miniMapArrowDirection }, bounds: courtyardMeta?.bounds || null });
fetch("/assets/courtyard_meta.json").then(response => {
  if (!response.ok) throw new Error("courtyard_meta.json HTTP " + response.status);
  return response.json();
}).then(meta => { courtyardMeta = meta; renderMiniMap(); }).catch(error => setFatalError(error, "Falha ao carregar colisões do pátio"));
function isMovementBlocked(px, pz) {
  if (!courtyardMeta) return true;
  if (courtyardMeta) {
    const b = courtyardMeta.bounds;
    if (px < b.minX + 0.34 || px > b.maxX - 0.34 || pz < b.minZ + 0.34 || pz > b.maxZ - 0.34) return true;
    const walkable = (courtyardMeta.walkable || []).some(r => px >= r.minX + 0.34 && px <= r.maxX - 0.34 && pz >= r.minZ + 0.34 && pz <= r.maxZ - 0.34);
    if (!walkable) return true;
    if ((courtyardMeta.obstacles || []).some(r => px >= r.minX - 0.34 && px <= r.maxX + 0.34 && pz >= r.minZ - 0.34 && pz <= r.maxZ + 0.34)) return true;
  }
  return false;
}

const CAMERA_FOLLOW = Object.freeze({ smoothing: 12, targetY: 1.05 });
// Single source of truth: courtyard_meta.json bounds (Blender), e.g. X ±18.15.
// Hardcoding ±18 here diverged from meta after wall-pillar collision bounds.
function cameraBounds() {
  const b = courtyardMeta?.bounds;
  return b ? { minX: b.minX, maxX: b.maxX, minZ: b.minZ, maxZ: b.maxZ }
           : { minX: -18.15, maxX: 18.15, minZ: -15.5, maxZ: 15.5 };
}
function updateCameraFollow(dt) {
  const bounds = cameraBounds();
  const desiredX = Math.max(bounds.minX, Math.min(bounds.maxX, player.position.x));
  const desiredZ = Math.max(bounds.minZ, Math.min(bounds.maxZ, player.position.z)) - CAMERA_LOOK_AHEAD_Z;
  const blend = 1 - Math.exp(-CAMERA_FOLLOW.smoothing * Math.max(0, Math.min(dt, 0.05)));
  camera.target.x += (desiredX - camera.target.x) * blend;
  camera.target.z += (desiredZ - camera.target.z) * blend;
  camera.target.y = CAMERA_FOLLOW.targetY;
}
let lastTime = performance.now();
let facingYaw = player.rotation.y;
let protagonistRoot = null;
let protagonistFrontLocal = new Vector3(0, 0, 1);
let protagonistFrontAxisSource = "pending-landmark-calibration";
let fpsFrames = 0;
let fpsElapsed = 0;
let lowFpsSamples = 0;
let recoveryFpsSamples = 0;
let frameCount = 0;
const frameTimesMs = [];
let lastFrameAt = performance.now();
scene.onBeforeRenderObservable.add(() => {
  const now = performance.now();
  frameCount++;
  lastFrameAt = now;
  const rawDt = (now - lastTime) / 1000;
  if (frameCount > 1 && Number.isFinite(rawDt)) { frameTimesMs.push(rawDt * 1000); if (frameTimesMs.length > 240) frameTimesMs.shift(); }
  const dt = Number.isFinite(rawDt) ? Math.max(0, Math.min(rawDt, 0.05)) : 0;
  lastTime = now;
  if (dialogOpen || pauseMovement) clearDirectionalInput();
  const held = k => keys.has(k) || latchedKeys.has(k);
  const inputRight = Number(held("d") || held("arrowright") || directionActive("right"))
- Number(held("a") || held("arrowleft") || directionActive("left"));
  const inputDown = Number(held("s") || held("arrowdown") || directionActive("down"))
- Number(held("w") || held("arrowup") || directionActive("up"));
  latchedKeys.clear();
  // Project movement onto the current camera basis (Babylon left-handed coordinates).
  const forward = camera.target.subtract(camera.position); forward.y = 0; forward.normalize();
  const right = Vector3.Cross(Vector3.Up(), forward).normalize();
  const movement = right.scale(inputRight).add(forward.scale(-inputDown));
  let x = movement.x, z = movement.z;
  const length = Math.hypot(x, z);
  if (!pauseMovement && length > 0) {
    if (protagonistWalkGroup && !protagonistWalkGroup.isPlaying) protagonistWalkGroup.start(true);
    x /= length;
    z /= length;
    const speed = 5.6;
    // Deterministic low-cost movement: the previous collision coordinator could
    // swallow input on devices where no active collision meshes were registered.
    // Resolve the intended position explicitly, then mirror it to the visual root.
    const nextX = Math.max(-19.2, Math.min(19.2, player.position.x + x * speed * dt));
    const nextZ = Math.max(-15.2, Math.min(15.2, player.position.z + z * speed * dt));
    const currentlyBlocked = isMovementBlocked(player.position.x, player.position.z);
    const blockedX = !currentlyBlocked && isMovementBlocked(nextX, player.position.z);
    const tryX = blockedX ? player.position.x : nextX;
    const blockedZ = !currentlyBlocked && isMovementBlocked(tryX, nextZ);
    const tryZ = blockedZ ? player.position.z : nextZ;
    lastMovementDebug = {
      dt, paused: pauseMovement, keys: [...keys],
      input: { right: inputRight, down: inputDown },
      forward: { x: forward.x, z: forward.z },
      right: { x: right.x, z: right.z },
      desired: { x: nextX, z: nextZ }, blocked: { x: blockedX, z: blockedZ },
      position: { x: player.position.x, z: player.position.z },
      resolved: { x: tryX, z: tryZ },
      displacement: { x: tryX - player.position.x, z: tryZ - player.position.z }
    };
    player.position.x = tryX;
    player.position.z = tryZ;
    collider.position.x = player.position.x;
    collider.position.z = player.position.z;
    const targetYaw = Math.atan2(x, z);
    const yawDelta = Math.atan2(Math.sin(targetYaw - facingYaw), Math.cos(targetYaw - facingYaw));
    facingYaw += yawDelta * Math.min(1, dt * 12);
    player.rotation.y = facingYaw;
  } else if (protagonistWalkGroup?.isPlaying) {
    protagonistWalkGroup.stop();
    if (protagonistIdleGroup && !protagonistIdleGroup.isPlaying) protagonistIdleGroup.start(true);
  }
  // Smoothly keep the protagonist in frame without changing camera rotation,
  // input basis, collision resolution, action-block time, or render quality.
  updateCameraFollow(dt);
  // Keep the heading marker synchronized on every movement frame. When stationary,
  // retain the six-frame cadence to avoid unnecessary canvas work on low-end GPUs.
  const minimapMovement = lastMovementDebug?.displacement;
  if ((minimapMovement && Math.hypot(minimapMovement.x, minimapMovement.z) > 1e-6) || frameCount % 6 === 0) renderMiniMap();
  nearbyActor = null;
  let nearestDistance = Infinity;
  for (const actor of storyActors) {
    const distance = Math.hypot(player.position.x - actor.x, player.position.z - actor.z);
    if (distance <= actor.radius && distance < nearestDistance) {
      nearbyActor = actor;
      nearestDistance = distance;
    }
  }
  nearbyLantern = null;
  let lanternDistance = Infinity;
  for (const lantern of lanternTargets) {
    const distance = Math.hypot(player.position.x - lantern.x, player.position.z - lantern.z);
    if (!lantern.lit && distance <= lantern.radius && distance < lanternDistance) {
      nearbyLantern = lantern;
      lanternDistance = distance;
    }
  }
  const hint = document.getElementById("interactHint");
  if (questStep === 4 && nearbyLantern && !dialogOpen) {
    hint.textContent = "1 / LUMEN · " + nearbyLantern.id.toUpperCase();
    touchInteract.textContent = "LUMEN ✦";
    touchInteract.style.display = "block";
  } else if (nearbyActor && !dialogOpen) {
    hint.textContent = "E / INTERAGIR · " + nearbyActor.label;
    touchInteract.textContent = "INTERAGIR";
    touchInteract.style.display = "block";
  } else {
    hint.textContent = "Explore o pátio · WASD / setas · E para interagir";
    touchInteract.style.display = "none";
  }
  const windTime = now * 0.00035;
  // ParticleSystem updates its own lightweight leaf and firefly particles.

  // Camera follows the player smoothly; alpha/beta remain fixed to preserve
  // the isometric orientation while the map stays inside its world bounds.
  fpsFrames++;
  // Report real render cadence, not the clamped simulation timestep.
  fpsElapsed += Math.max(0, rawDt);
  if (frameCount === 1) document.getElementById("fps").textContent = "FPS 0";
  if (fpsElapsed >= 0.5) {
    const sampledFps = fpsFrames / Math.max(0.001, fpsElapsed);
    document.getElementById("fps").textContent = "FPS " + Math.round(sampledFps);
    // Auto mode protects weaker integrated GPUs with hysteresis: lower render
    // scale/shadows only after sustained slow frames, restore only after a
    // longer stable window. Explicit user quality choices are never overridden.
    if (pendingQuality === "auto" && !isTouchDevice && !softwareRendererDetected) {
      lowFpsSamples = sampledFps < 48 ? lowFpsSamples + 1 : 0;
      recoveryFpsSamples = sampledFps > 56 ? recoveryFpsSamples + 1 : 0;
      if (!autoQualityDowngraded && lowFpsSamples >= 3) {
        autoQualityDowngraded = true;
        lowFpsSamples = 0;
        recoveryFpsSamples = 0;
        setQuality("auto");
      } else if (autoQualityDowngraded && recoveryFpsSamples >= 12) {
        autoQualityDowngraded = false;
        lowFpsSamples = 0;
        recoveryFpsSamples = 0;
        setQuality("auto");
      }
    }
    fpsFrames = 0;
    fpsElapsed = 0;
  }
});

// Suppress procedural substitutes: a GLB failure must be explicit, never look like a successful fallback.
blockoutMeshes.forEach(mesh => { mesh.setEnabled(false); mesh.isPickable = false; });
// No runtime teacher or character substitutes remain; only Blender GLBs are visible.
// Keep the invisible collision capsule and runtime overlay discs (pools + blob shadows),
// disable every other procedural visual mesh.
const proceduralDecorMeshes = [...scene.meshes].filter(mesh => mesh !== collider && !runtimeOverlayMeshes.has(mesh));
proceduralDecorMeshes.forEach(mesh => { mesh.setEnabled(false); mesh.isPickable = false; });
// Load the real Blender-exported courtyard and the fixed protagonist rig.
let courtyardLoaded = false;
let protagonistLoaded = false;
let courtyardTriangles = 0;
let courtyardDrawCalls = 0;
window.__auroraAssetStatus = () => ({ courtyardLoaded, protagonistLoaded, metadataLoaded: Boolean(courtyardMeta), fatal: hasFatalError, colliderIds: courtyardMeta?.obstacles?.map(item => item.id) || [], courtyardTriangles, courtyardDrawCalls });
window.__auroraHasFatalError = () => hasFatalError;
let protagonistWalkGroup = null;
let protagonistIdleGroup = null;
let protagonistCastGroup = null;
function refreshAssetStatus() {
  const status = document.getElementById("status");
  if (courtyardLoaded && protagonistLoaded) {
    setStatus("Pátio + protagonista rigged carregados. WASD / setas / toque para explorar.");
  } else if (courtyardLoaded) {
    setStatus("Pátio importado do Blender 4.2.9. Carregando o protagonista.");
  } else if (protagonistLoaded) {
    setStatus("Protagonista rigged carregado. Carregando o pátio.");
  }
}
const glbDiagnostics = new Map();
function reportGlbFailure(error, url, context) {
  const info = glbDiagnostics.get(url) || {};
  const detail = error?.message || String(error);
  const diagnostic = new Error(detail + "\nURL: " + url + "\nHTTP: " + (info.status ?? "não verificado") + "\nContent-Type: " + (info.mime || "indisponível"));
  diagnostic.cause = error;
  setFatalError(diagnostic, context);
}
async function preflightGlb(url) {
  let response;
  try { response = await fetch(url, { method: "HEAD", cache: "no-store" }); }
  catch (error) { glbDiagnostics.set(url, { status: "falha de rede", mime: "indisponível" }); throw error; }
  const mime = response.headers.get("content-type") || "ausente";
  const size = Number(response.headers.get("content-length") || 0);
  glbDiagnostics.set(url, { status: response.status, mime, size });
  if (response.status !== 200) throw new Error(url + " HTTP " + response.status + " | content-type: " + mime);
  if (/text\/html/i.test(mime) || (size > 0 && size < 20)) throw new Error(url + " resposta GLB inválida | HTTP " + response.status + " | content-type: " + mime + " | bytes: " + size);
}
preflightGlb("/assets/aurora_academy_courtyard.glb").then(() => SceneLoader.ImportMeshAsync(null, "/assets/", "aurora_academy_courtyard.glb", scene))
  .then(result => {
    const remainingLights = enforceLightBudget();
    if (remainingLights > 2) throw new Error("Imported GLB exceeded the two-light runtime budget: " + remainingLights);
    // Limit every imported material explicitly as a second line of defense
    // against driver-specific light selection during shader compilation.
    scene.materials.forEach(material => {
      if ("maxSimultaneousLights" in material) material.maxSimultaneousLights = 3;
    });
    blockoutMeshes.forEach(mesh => { mesh.visibility = 0; mesh.isPickable = false; });
    result.meshes.forEach(mesh => {
      if (mesh.getTotalVertices && mesh.getTotalVertices() > 0) {
        mesh.checkCollisions = false;
        mesh.receiveShadows = false;
        mesh.isPickable = false;
      }
    });
    // Warm emissive lanterns/windows add depth without an expensive bloom pass.
    scene.materials.forEach(material => {
      const name = (material.name || "").toLowerCase();
      if (/snow|ice|frost|winter/i.test(name) && "albedoColor" in material) {
        material.albedoColor = new Color3(0.22, 0.31, 0.24);
        material.roughness = 0.94;
      }
      if (/ground|grass|terrain|moss/i.test(name) && "albedoColor" in material) {
        material.albedoColor = new Color3(0.24, 0.37, 0.26);
      } else if (/path|paving|walkway|slate/i.test(name) && "albedoColor" in material) {
        material.albedoColor = new Color3(0.36, 0.41, 0.42);
      }
      if (/pine|evergreen|conifer/i.test(name) && "albedoColor" in material) {
        material.albedoColor = new Color3(0.13, 0.29, 0.20);
      } else if (/leaf|foliage|canopy|deciduous|autumn/i.test(name) && "albedoColor" in material) {
        material.albedoColor = new Color3(0.68, 0.39, 0.13);
      }
      if (/water|pool|puddle/i.test(name) && "albedoColor" in material) {
        // Muted twilight water only: no artificial turquoise neon pool.
        material.albedoColor = new Color3(0.17, 0.29, 0.35);
        if ("emissiveColor" in material) material.emissiveColor = new Color3(0.008, 0.02, 0.028);
      }
      if (/medallion|emblem|crest/i.test(name) && "albedoColor" in material) {
        material.albedoColor = new Color3(0.46, 0.37, 0.21);
        if ("emissiveColor" in material) material.emissiveColor = new Color3(0.16, 0.10, 0.03);
      }
      if (/coat|robe|jacket|uniform|mantle|student.?cloth/i.test(name) && "albedoColor" in material) {
        material.albedoColor = new Color3(0.12, 0.43, 0.45);
      } else if (/scarf|gold|trim|collar/i.test(name) && "albedoColor" in material) {
        material.albedoColor = new Color3(0.78, 0.55, 0.22);
      } else if (/hair/i.test(name) && "albedoColor" in material) {
        material.albedoColor = new Color3(0.48, 0.24, 0.14);
      }
      const isLanternGlow = /lantern|glowing.?core|lamp.?glass|flame/i.test(name) &&
        !/foliage|leaf|canopy|autumn|tree|shrub|bush|scarf|trim|gold|collar|wood|bench|post|pole|pool/i.test(name);
      if (isLanternGlow && "emissiveColor" in material) {
        material.emissiveColor = new Color3(0.95, 0.48, 0.16);
      } else if (/foliage|leaf|canopy|autumn|tree|scarf|trim|gold|collar/i.test(name) && "emissiveColor" in material) {
        material.emissiveColor = Color3.Black();
      }
    });
    // Elowen readability: her GLB meshes rendered near-black in the #717
    // captures (black cylinder + beige book). The exact same target colors
    // are applied, but without cloning a material per mesh piece: a source
    // material used only by Elowen meshes with one shared outcome is
    // recolored in place (zero clones, original material name preserved).
    // A clone is created only when the source is also shared with a static
    // courtyard mesh -- recoloring it in place would tint the scenery --
    // or when Elowen meshes sharing one source need different colors; even
    // then clones are cached per (source material, target color), never
    // per piece. No GLB geometry or merged static mesh is altered.
    const elowenMeshes = result.meshes.filter(mesh => mesh.name.startsWith("elowen-") && mesh.material?.clone);
    const elowenTargetColor = mesh => {
      const meshName = mesh.name.toLowerCase();
      if (/hair/.test(meshName)) return [0.42, 0.25, 0.16];
      if (/book|cover|page/.test(meshName)) return [0.72, 0.52, 0.28];
      if (/face|hand|head/.test(meshName)) return [0.78, 0.58, 0.44];
      if (/collar|trim|gold|belt/.test(meshName)) return [0.80, 0.58, 0.24];
      if (/eyes?|pupil|lash/.test(meshName)) return [0.12, 0.07, 0.045];
      if (/lip|mouth/.test(meshName)) return [0.48, 0.22, 0.20];
      if (/cheek|blush/.test(meshName)) return [0.62, 0.32, 0.29];
      if (/boot|shoe|leather/.test(meshName)) return [0.15, 0.10, 0.075];
      const c = mesh.material.albedoColor;
      if (c && 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b < 0.16) return [0.13, 0.40, 0.44];
      return null;
    };
    const materialsSharedWithStatic = new Set(
      result.meshes.filter(mesh => !mesh.name.startsWith("elowen-") && mesh.material).map(mesh => mesh.material)
    );
    const elowenOutcomes = new Map();
    elowenMeshes.forEach(mesh => {
      const color = elowenTargetColor(mesh);
      const outcome = color ? color.join(",") : "keep";
      if (!elowenOutcomes.has(mesh.material)) elowenOutcomes.set(mesh.material, new Set());
      elowenOutcomes.get(mesh.material).add(outcome);
    });
    const elowenMaterialCache = new Map();
    const recoloredInPlace = new Set();
    elowenMeshes.forEach(mesh => {
      const source = mesh.material;
      const color = elowenTargetColor(mesh);
      const outcome = color ? color.join(",") : "keep";
      const needsClone = materialsSharedWithStatic.has(source) || elowenOutcomes.get(source).size > 1;
      let target;
      if (!needsClone) {
        if (recoloredInPlace.has(source)) return;
        recoloredInPlace.add(source);
        target = source;
      } else {
        const cacheKey = source.uniqueId + "|" + outcome;
        if (elowenMaterialCache.has(cacheKey)) { mesh.material = elowenMaterialCache.get(cacheKey); return; }
        target = source.clone(source.name + "-elowen-readable");
        runtimeMaterialClones++;
        elowenMaterialCache.set(cacheKey, target);
      }
      if ("maxSimultaneousLights" in target) target.maxSimultaneousLights = 3;
      if (color && "albedoColor" in target) target.albedoColor = new Color3(color[0], color[1], color[2]);
      if ("emissiveColor" in target) target.emissiveColor = new Color3(0.03, 0.035, 0.03);
      mesh.material = target;
    });
    const staticMeshes = result.meshes.filter(mesh => mesh.getTotalVertices?.() > 0);
    window.__auroraCourtyardMeshes = () => staticMeshes.map(mesh => {
      mesh.computeWorldMatrix(true);
      const bb = mesh.getBoundingInfo().boundingBox;
      return {
        name: mesh.name,
        mat: mesh.material?.name || null,
        min: [Number(bb.minimumWorld.x.toFixed(2)), Number(bb.minimumWorld.y.toFixed(2)), Number(bb.minimumWorld.z.toFixed(2))],
        max: [Number(bb.maximumWorld.x.toFixed(2)), Number(bb.maximumWorld.y.toFixed(2)), Number(bb.maximumWorld.z.toFixed(2))]
      };
    });
    courtyardTriangles = staticMeshes.reduce((sum, mesh) => sum + Math.round((mesh.getTotalIndices?.() || mesh.getIndices?.()?.length || 0) / 3), 0);
    courtyardDrawCalls = staticMeshes.reduce((sum, mesh) => sum + Math.max(1, mesh.subMeshes?.length || 0), 0);
    // The courtyard (merged static groups + Elowen's detail meshes) never
    // moves: freeze world matrices so the per-frame active-mesh evaluation
    // skips recomputing them. Geometry, materials and draw order are
    // untouched; the animated protagonist is deliberately not frozen.
    staticMeshes.forEach(mesh => { mesh.computeWorldMatrix(true); mesh.freezeWorldMatrix(); mesh.doNotSyncBoundingInfo = true; });
    // Pré-G1b (ataque novo): fragment PBR em tela cheia é o gargalo no
    // renderer de software (freeze/consolidação não atacaram isso e o FPS
    // caiu). Converter SOMENTE materiais PBR opacos exclusivos do pátio
    // estático (nunca Elowen/protagonista/compartilhados/transparentes) para
    // StandardMaterial com a MESMA cor, textura, emissivo e nome — Foto 2 /
    // diorama preservados, sem clone (o PBR é descartado após a troca),
    // sem mexer em DPR/AA/CC0, 2 luzes ativas, maxSimultaneousLights = 3.
    const elowenMaterialIds = new Set(result.meshes.filter(mesh => mesh.name.startsWith("elowen-") && mesh.material).map(mesh => mesh.material.uniqueId));
    const nonStaticMaterialIds = new Set(scene.meshes.filter(m => !staticMeshes.includes(m) && m.material).map(m => m.material.uniqueId));
    const staticMaterials = new Map();
    staticMeshes.forEach(mesh => { if (mesh.material) staticMaterials.set(mesh.material.uniqueId, mesh.material); });
    const convertedMaterials = [];
    staticMaterials.forEach(source => {
      if (elowenMaterialIds.has(source.uniqueId) || nonStaticMaterialIds.has(source.uniqueId)) return;
      if (!(source instanceof PBRMaterial)) return;
      const opaque = (source.alpha ?? 1) >= 0.999 && !source.transparencyMode;
      if (!opaque) return;
      const target = new StandardMaterial(source.name, scene);
      target.maxSimultaneousLights = 3;
      target.diffuseColor = source.albedoColor ? source.albedoColor.clone() : Color3.White();
      target.diffuseTexture = source.albedoTexture || null;
      target.emissiveColor = source.emissiveColor ? source.emissiveColor.clone() : Color3.Black();
      target.emissiveTexture = source.emissiveTexture || null;
      target.bumpTexture = source.bumpTexture || null;
      target.ambientColor = target.diffuseColor.scale(0.55);
      const roughness = source.roughness ?? 0.9;
      const metallic = source.metallic ?? 0;
      const specular = Math.max(0, 1 - roughness) * (0.18 + metallic * 0.62);
      target.specularColor = target.diffuseColor.scale(specular);
      target.specularPower = 8 + Math.max(0, 1 - roughness) * 72;
      target.backFaceCulling = source.backFaceCulling;
      target.sideOrientation = source.sideOrientation;
      target.alpha = 1;
      target.metadata = { ...(source.metadata || {}), isStaticExclusive: true, convertedFromPBR: true };
      staticMeshes.forEach(mesh => { if (mesh.material === source) mesh.material = target; });
      source.dispose(false, false);
      convertedMaterials.push(target);
    });
    scene.executeWhenReady(() => {
      let frozen = 0;
      convertedMaterials.forEach(material => {
        if (material.metadata?.isStaticExclusive === true) { material.freeze(); frozen++; }
      });
      window.__auroraStaticMaterialFreeze = { frozen, candidates: staticMaterials.size, converted: convertedMaterials.length, lights: scene.lights.filter(l => l.isEnabled()).length };
    });
    courtyardLoaded = true;
    refreshAssetStatus();
  })
  .catch(error => reportGlbFailure(error, "/assets/aurora_academy_courtyard.glb", "Falha ao carregar o cenário GLB (aurora_academy_courtyard.glb)"));

preflightGlb("/assets/aurora_protagonist_rig.glb").then(() => SceneLoader.ImportMeshAsync(null, "/assets/", "aurora_protagonist_rig.glb", scene))
  .then(result => {
    const characterRoot = result.transformNodes?.find(node => node.name === "Aurora Student | Rig");
    if (!characterRoot) throw new Error("Armature root not found in protagonist GLB");
    protagonistIdleGroup = result.animationGroups?.find(group => group.name === "Idle") || null;
    protagonistWalkGroup = result.animationGroups?.find(group => group.name === "Walk") || null;
    protagonistCastGroup = result.animationGroups?.find(group => group.name === "CastLume") || null;
    if (!protagonistIdleGroup || !protagonistWalkGroup || !protagonistCastGroup) throw new Error("Protagonist GLB missing Idle/Walk/CastLume clips");
    if (!result.meshes.some(mesh => mesh.getTotalVertices?.() > 0)) throw new Error("Protagonist GLB imported without geometry");
    window.__auroraWalkCycle = protagonistWalkGroup;
    window.__auroraAnimations = { Idle: protagonistIdleGroup, Walk: protagonistWalkGroup, CastLume: protagonistCastGroup };
    characterRoot.parent = player;
    characterRoot.position.set(0, 0, 0);
    characterRoot.rotationQuaternion = null;
    // The rig's authored face is on Blender -Y: nose and eyes sit at negative Y,
    // while the hair crown is behind them at positive Y. glTF Y-up export maps that
    // facial direction into the model's local +Z axis in Babylon. Keep the root at 0;
    // calibrate the runtime facing vector from the imported facial landmarks below.
    characterRoot.rotation.y = 0;
    protagonistRoot = characterRoot;
    const characterMeshes = result.meshes.filter(mesh => mesh.getTotalVertices?.() > 0 && mesh.getBoundingInfo);
    characterRoot.computeWorldMatrix(true);
    characterMeshes.forEach(mesh => mesh.computeWorldMatrix(true));
    const beforeBounds = characterMeshes.map(mesh => mesh.getBoundingInfo().boundingBox);
    const minY = Math.min(...beforeBounds.map(bounds => bounds.minimumWorld.y));
    const maxY = Math.max(...beforeBounds.map(bounds => bounds.maximumWorld.y));
    const sourceHeight = maxY - minY;
    if (!Number.isFinite(sourceHeight) || sourceHeight < 0.5) throw new Error("Protagonist GLB has invalid world bounds: " + sourceHeight);
    const uniformScale = 2.15 / sourceHeight;
    characterRoot.scaling.setAll(uniformScale);
    characterRoot.computeWorldMatrix(true);
    characterMeshes.forEach(mesh => mesh.computeWorldMatrix(true));
    const scaledMinY = Math.min(...characterMeshes.map(mesh => mesh.getBoundingInfo().boundingBox.minimumWorld.y));
    characterRoot.position.y -= scaledMinY - player.position.y;
    characterRoot.computeWorldMatrix(true);
    characterMeshes.forEach(mesh => mesh.computeWorldMatrix(true));
    const finalBounds = characterMeshes.map(mesh => mesh.getBoundingInfo().boundingBox);
    const worldMin = new Vector3(
      Math.min(...finalBounds.map(b => b.minimumWorld.x)),
      Math.min(...finalBounds.map(b => b.minimumWorld.y)),
      Math.min(...finalBounds.map(b => b.minimumWorld.z))
    );
    const worldMax = new Vector3(
      Math.max(...finalBounds.map(b => b.maximumWorld.x)),
      Math.max(...finalBounds.map(b => b.maximumWorld.y)),
      Math.max(...finalBounds.map(b => b.maximumWorld.z))
    );
    const viewWidth = engine.getRenderWidth(), viewHeight = engine.getRenderHeight();
    const screenViewport = camera.viewport.toGlobal(viewWidth, viewHeight);
    const worldCorners = [
      new Vector3(worldMin.x, worldMin.y, worldMin.z), new Vector3(worldMin.x, worldMin.y, worldMax.z),
      new Vector3(worldMin.x, worldMax.y, worldMin.z), new Vector3(worldMin.x, worldMax.y, worldMax.z),
      new Vector3(worldMax.x, worldMin.y, worldMin.z), new Vector3(worldMax.x, worldMin.y, worldMax.z),
      new Vector3(worldMax.x, worldMax.y, worldMin.z), new Vector3(worldMax.x, worldMax.y, worldMax.z)
    ];
    const noseLandmark = characterMeshes.find(mesh => /student nose/i.test(mesh.name));
    const hairLandmark = characterMeshes.find(mesh => /student voluminous hair crown/i.test(mesh.name));
    if (!noseLandmark || !hairLandmark) throw new Error("Protagonist facial landmarks missing; refusing assumed facing axis");
    const noseCenter = noseLandmark.getBoundingInfo().boundingBox.centerWorld;
    const hairCenter = hairLandmark.getBoundingInfo().boundingBox.centerWorld;
    protagonistFrontLocal = noseCenter.subtract(hairCenter);
    protagonistFrontLocal.y = 0;
    if (protagonistFrontLocal.lengthSquared() < 1e-6) throw new Error("Protagonist facial landmarks do not define a horizontal facing axis");
    protagonistFrontLocal.normalize();
    protagonistFrontAxisSource = "imported-nose-minus-hair-crown";
    const screenCorners = worldCorners.map(point => Vector3.Project(point, Matrix.Identity(), scene.getTransformMatrix(), screenViewport));
    window.__auroraCharacterInfo = {
      sourceHeight, uniformScale,
      worldMin: { x: worldMin.x, y: worldMin.y, z: worldMin.z },
      worldMax: { x: worldMax.x, y: worldMax.y, z: worldMax.z },
      screenBounds: {
        minX: Math.min(...screenCorners.map(point => point.x)) / viewWidth,
        maxX: Math.max(...screenCorners.map(point => point.x)) / viewWidth,
        minY: Math.min(...screenCorners.map(point => point.y)) / viewHeight,
        maxY: Math.max(...screenCorners.map(point => point.y)) / viewHeight
      },
      facingYaw: characterRoot.rotation.y,
      facingAxisSource: protagonistFrontAxisSource,
      facingAxisLocal: { x: protagonistFrontLocal.x, z: protagonistFrontLocal.z },
      cameraTarget: { x: camera.target.x, y: camera.target.y, z: camera.target.z },
      cameraPosition: { x: camera.position.x, y: camera.position.y, z: camera.position.z },
      cameraAlpha: camera.alpha,
      cameraBeta: camera.beta,
      cameraRadius: camera.radius
    };
    result.meshes.forEach(mesh => {
      mesh.checkCollisions = false;
      mesh.receiveShadows = false;
      mesh.isPickable = false;
    });
    protagonistLoaded = true;
    if (protagonistIdleGroup) protagonistIdleGroup.start(true);
    refreshAssetStatus();
  })
  .catch(error => reportGlbFailure(error, "/assets/aurora_protagonist_rig.glb", "Falha ao carregar o personagem GLB (aurora_protagonist_rig.glb)"));

function setQuality(mode) {
  // Software WebGL (CI/headless and unsupported GPU fallback) cannot sustain
  // the desktop shadow pipeline. Auto-select the low-cost path there rather
  // than reporting an unusable frame rate; real Intel/AMD/NVIDIA GPUs retain
  // the balanced desktop preset and the user can still override it manually.
  const gl = engine._gl;
  const rendererInfo = (() => {
    try {
      const ext = gl?.getExtension("WEBGL_debug_renderer_info");
      return ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || "") : "";
    } catch { return ""; }
  })();
  softwareRendererDetected = /swiftshader|llvmpipe|software rasterizer/i.test(rendererInfo);
  const selected = mode === "auto" ? (isTouchDevice || softwareRendererDetected || autoQualityDowngraded ? "low" : "balanced") : mode;
  const preset = DPR_CAPS[selected] ? selected : "balanced";
  applyRenderScale(preset);
  scene.shadowsEnabled = false;
  const particleScale = preset === "low" ? 0.35 : (preset === "balanced" ? 0.65 : 1);
  autumnLeaves.emitRate = Math.round(8 * particleScale);
  warmFireflies.emitRate = Math.max(1, Math.round(2 * particleScale));
  if (qualityStatus) qualityStatus.textContent =
    preset === "low" ? "Baixa" : (preset === "balanced" ? "Equilibrada" : "Alta");
}
rendererReady = true;
setQuality(pendingQuality);

let resizeQueued = false;
function resizeRenderer() {
  if (resizeQueued) return;
  resizeQueued = true;
  requestAnimationFrame(() => {
    resizeQueued = false;
    if (engine.isDisposed) return;
    engine.resize();
    setOrtho();
  });
}
window.addEventListener("resize", resizeRenderer, { passive: true });
window.addEventListener("orientationchange", resizeRenderer, { passive: true });
window.visualViewport?.addEventListener("resize", resizeRenderer, { passive: true });

const renderFrame = () => {
  if (document.hidden || engine.isDisposed) return;
  try { scene.render(); }
  catch (error) { window.__auroraRenderError = String(error?.stack || error); setFatalError(error, "Falha durante a renderização do cenário"); }
};
engine.runRenderLoop(renderFrame);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) engine.stopRenderLoop(renderFrame);
  else engine.runRenderLoop(renderFrame);
});
setStatus("Piloto técnico Babylon.js · WASD/setas ou controles táteis · progresso salvo automaticamente. Arte final e testes em dispositivos reais ainda pendentes.");
