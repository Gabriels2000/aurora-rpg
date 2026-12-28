import "@babylonjs/loaders/glTF";
import { SceneLoader } from "@babylonjs/core/Loading/sceneLoader.js";
import {
  ArcRotateCamera, Color3, Color4, DirectionalLight, Engine, HemisphericLight,
  Matrix, MeshBuilder, PBRMaterial, PointLight, Scene, ShadowGenerator, TransformNode, Vector3,
  ImageProcessingConfiguration, ParticleSystem, DynamicTexture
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
  const message = context + "\n" + detail;
  if (statusElement) {
    statusElement.textContent = message;
    statusElement.classList.add("is-error");
    statusElement.setAttribute("role", "alert");
    statusElement.setAttribute("aria-live", "assertive");
  }
  console.error("[Aurora fatal]", context, error);
}

const quality = document.getElementById("quality");
const qualityStatus = document.getElementById("qualityStatus");
let pendingQuality = quality?.value || "auto";
let rendererReady = false;
function qualityLabel(mode) {
  const selected = mode === "auto" ? (/Mobi|iPhone|iPad|Android/i.test(navigator.userAgent) ? "low" : "balanced") : mode;
  return selected === "low" ? "Baixa" : (selected === "high" ? "Alta" : "Equilibrada");
}
quality?.addEventListener("change", () => {
  pendingQuality = quality.value;
  if (qualityStatus) qualityStatus.textContent = qualityLabel(pendingQuality);
  if (rendererReady) setQuality(pendingQuality);
});
const canvas = document.getElementById("renderCanvas");
const isMobile = /Mobi|iPhone|iPad|Android/i.test(navigator.userAgent);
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
scene.clearColor = new Color4(0.18, 0.25, 0.34, 1);
scene.fogMode = Scene.FOGMODE_EXP2;
scene.fogDensity = 0.0038;
scene.fogColor = new Color3(0.22, 0.30, 0.36);
scene.collisionsEnabled = false;

const camera = new ArcRotateCamera("isometric-camera", 3 * Math.PI / 4, 1.02, 19, new Vector3(0, 1.05, 10), scene);
camera.mode = ArcRotateCamera.ORTHOGRAPHIC_CAMERA;
camera.inputs.clear();
camera.lowerBetaLimit = 0.8;
camera.upperBetaLimit = 1.15;
const setOrtho = () => {
  const aspect = engine.getRenderWidth() / Math.max(1, engine.getRenderHeight());
  const halfH = 9.2;
  camera.orthoTop = halfH;
  camera.orthoBottom = -halfH;
  camera.orthoLeft = -halfH * aspect;
  camera.orthoRight = halfH * aspect;
};
setOrtho();

scene.ambientColor = new Color3(0.13, 0.19, 0.20);
const skyFill = new HemisphericLight("sky-fill", new Vector3(0.1, 1, -0.15), scene);
skyFill.intensity = 0.68;
skyFill.diffuse = new Color3(0.48, 0.59, 0.76);
skyFill.groundColor = new Color3(0.10, 0.16, 0.13);
const sun = new DirectionalLight("autumn-twilight", new Vector3(-0.48, -1, 0.32), scene);
sun.position = new Vector3(-12, 9, -8);
sun.diffuse = new Color3(1.0, 0.66, 0.38);
sun.intensity = 0.78;
const shadows = new ShadowGenerator(512, sun);
if (engine.webGLVersion >= 2) {
  shadows.usePercentageCloserFiltering = true;
  shadows.filteringQuality = ShadowGenerator.QUALITY_LOW;
} else {
  shadows.usePoissonSampling = true;
}
scene.imageProcessingConfiguration.toneMappingEnabled = true;
scene.imageProcessingConfiguration.toneMappingType = ImageProcessingConfiguration.TONEMAPPING_ACES;
scene.imageProcessingConfiguration.exposure = 1.0;
scene.imageProcessingConfiguration.contrast = 1.12;

function material(name, color, roughness = 0.9, metallic = 0) {
  const m = new PBRMaterial(name, scene);
  m.albedoColor = Color3.FromHexString(color);
  m.roughness = roughness;
  m.metallic = metallic;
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
  skin: material("skin", "#d4a587"),
  hair: material("hair", "#9a5737"),
  path: material("slate-path", "#4b5558", 0.82),
  darkMetal: material("dark-iron", "#293b49", 0.42, 0.68),
  warmGlow: material("warm-lantern-glass", "#f5b85b", 0.24, 0.08)
};

function add(mesh, mat, cast = true, collision = true) {
  mesh.material = mat;
  mesh.checkCollisions = collision;
  mesh.receiveShadows = true;
  if (cast && shadows) shadows.addShadowCaster(mesh);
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
window.__auroraVisualStatus = () => ({ particleSystems: scene.particleSystems.map(system => system.name), palette: "autumn-twilight-moss", audio: false });
const lanternLights = [[-8, 2.4, 5], [0, 2.5, -1], [8, 2.4, 5]].map((position, index) => {
  const light = new PointLight("amber-lantern-pool-" + index, new Vector3(...position), scene);
  light.diffuse = new Color3(1, 0.58, 0.25);
  light.intensity = 0.48;
  light.range = 7;
  return light;
});
const gameplayLights = new Set([skyFill, sun, ...lanternLights]);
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

// Placeholder silhouette; final character will be a rigged GLB authored in Blender.
const player = new TransformNode("player-root", scene);
const torso = MeshBuilder.CreateCapsule("player-torso", { height: 1.25, radius: 0.32 }, scene);
torso.parent = player;
torso.position.y = 1.05;
add(torso, mats.robe, true, false);
const head = MeshBuilder.CreateSphere("player-head", { diameter: 0.52, segments: 12 }, scene);
head.parent = player;
head.position.y = 1.9;
add(head, mats.skin, true, false);
const hair = MeshBuilder.CreateSphere("player-hair", { diameter: 0.54, segments: 10 }, scene);
hair.parent = player;
hair.position.set(0, 2.08, -0.04);
hair.scaling.y = 0.52;
add(hair, mats.hair, true, false);
const legs = [-0.16, 0.16].map((x, i) => {
  const leg = MeshBuilder.CreateCapsule("player-leg-" + i, { height: 0.78, radius: 0.12 }, scene);
  leg.parent = player;
  leg.position.set(x, 0.42, 0);
  add(leg, mats.roof, true, false);
  return leg;
});
player.position.set(0, 0, 10);
const placeholderMeshes = [torso, head, hair, ...legs];
const protagonistScarf = MeshBuilder.CreateTorus("player-scarf-gold", { diameter: 0.58, thickness: 0.085, tessellation: 16 }, scene);
protagonistScarf.parent = player;
protagonistScarf.position.set(0, 1.68, 0);
add(protagonistScarf, mats.trim, false, false);
const protagonistScarfTail = MeshBuilder.CreateBox("player-scarf-tail", { width: 0.16, height: 0.46, depth: 0.07 }, scene);
protagonistScarfTail.parent = player;
protagonistScarfTail.position.set(0.18, 1.43, -0.22);
protagonistScarfTail.rotation.z = -0.18;
add(protagonistScarfTail, mats.trim, false, false);
// These two accessories belong to the procedural fallback too; hide them with
// the rest of the placeholder when the authored GLB rig finishes loading.
placeholderMeshes.push(protagonistScarf, protagonistScarfTail);

// Dedicated invisible body handles collisions against buildings and tree trunks.
const collider = MeshBuilder.CreateCapsule("player-collider", { height: 1.7, radius: 0.34 }, scene);
collider.isVisible = false;
collider.isPickable = false;
collider.checkCollisions = true;
collider.ellipsoid = new Vector3(0.34, 0.82, 0.34);
collider.position.set(0, 0.86, 10);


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

const storySteps = [
  { title: "Chegue ao portal", detail: "Atravesse o pátio e examine o portal da Academia Aurora.", target: "portal" },
  { title: "Conheça a Mestra Elowen", detail: "Procure a professora junto ao caminho de entrada.", target: "elowen" },
  { title: "Consulte o mural", detail: "Leia os avisos para descobrir o começo da vida escolar.", target: "mural" },
  { title: "Aprenda Lumen", detail: "Converse novamente com Mestra Elowen para aprender seu primeiro feitiço.", target: "elowen" },
  { title: "Ilumine o pátio", detail: "Use Lumen (tecla 1) perto das três lanternas apagadas.", target: "lanterns" },
  { title: "Cerimônia de seleção", detail: "As lanternas se acenderam. Escolha a casa que representará sua jornada na Academia Aurora.", target: "house" },
  { title: "Primeiro dia concluído", detail: "Você chegou à Aurora, dominou Lumen e encontrou seu lugar na Academia. Sua jornada está salva.", target: null }
];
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

// Elowen is a readable stylized teacher, not a capsule placeholder.
const elowenBody = MeshBuilder.CreateCylinder("elowen-tailored-robe", {
  height: 1.62, diameterTop: 0.62, diameterBottom: 1.02, tessellation: 16
}, scene);
elowenBody.position.set(0, 0.84, -1.5);
add(elowenBody, mats.roof, true, false);
const elowenMantle = MeshBuilder.CreateCylinder("elowen-teal-mantle", {
  height: 1.28, diameterTop: 0.7, diameterBottom: 1.08, tessellation: 16
}, scene);
elowenMantle.position.set(0, 0.88, -1.5);
add(elowenMantle, mats.robe, true, false);
const elowenHem = MeshBuilder.CreateTorus("elowen-gold-hem", { diameter: 0.94, thickness: 0.045, tessellation: 24 }, scene);
elowenHem.position.set(0, 0.18, -1.5);
add(elowenHem, mats.trim, false, false);
const elowenHead = MeshBuilder.CreateSphere("elowen-teacher-face", { diameter: 0.48, segments: 16 }, scene);
elowenHead.position.set(0, 1.93, -1.5);
add(elowenHead, mats.skin, true, false);
const elowenHair = MeshBuilder.CreateSphere("elowen-swept-hair", { diameter: 0.57, segments: 16 }, scene);
elowenHair.position.set(0, 2.13, -1.53);
elowenHair.scaling.set(1.05, 0.72, 0.9);
add(elowenHair, mats.hair, true, false);
for (const side of [-1, 1]) {
  const lock = MeshBuilder.CreateSphere("elowen-long-hair-lock", { diameter: 0.25, segments: 10 }, scene);
  lock.position.set(side * 0.23, 1.78, -1.57);
  lock.scaling.set(0.78, 1.8, 0.82);
  add(lock, mats.hair, true, false);
  const eye = MeshBuilder.CreateSphere("elowen-eye", { diameter: 0.055, segments: 8 }, scene);
  eye.position.set(side * 0.095, 1.96, -1.27);
  add(eye, mats.darkMetal, false, false);
  const sleeve = MeshBuilder.CreateCylinder("elowen-robe-sleeve", {
    height: 0.78, diameterTop: 0.2, diameterBottom: 0.3, tessellation: 10
  }, scene);
  sleeve.position.set(side * 0.43, 1.12, -1.5);
  sleeve.rotation.z = side * -0.48;
  add(sleeve, mats.roof, true, false);
}
const elowenCollar = MeshBuilder.CreateTorus("elowen-gold-collar", { diameter: 0.48, thickness: 0.075, tessellation: 20 }, scene);
elowenCollar.position.set(0, 1.65, -1.5);
add(elowenCollar, mats.trim, false, false);
const elowenBook = MeshBuilder.CreateBox("elowen-field-book", { width: 0.34, height: 0.42, depth: 0.09 }, scene);
elowenBook.position.set(0.46, 0.98, -1.24);
elowenBook.rotation.z = -0.22;
add(elowenBook, mats.wood, true, false);
const elowenBookGlow = new PointLight("elowen-illuminated-book", new Vector3(0.46, 1.16, -1.08), scene);
elowenBookGlow.diffuse = new Color3(1, 0.68, 0.32);
elowenBookGlow.intensity = 0.24;
elowenBookGlow.range = 2.4;

const noticeBoard = MeshBuilder.CreateBox("arrival-notice-board", { width: 1.9, height: 1.55, depth: 0.16 }, scene);
noticeBoard.position.set(8.6, 1.55, 1.8);
add(noticeBoard, mats.wood, true, false);
const noticeBoardFace = MeshBuilder.CreateBox("arrival-notice-board-face", { width: 1.62, height: 1.27, depth: 0.05 }, scene);
noticeBoardFace.position.set(8.6, 1.55, 1.7);
add(noticeBoardFace, mats.wall, false, false);

const lanternTargets = [
  { id: "lantern1", x: -6.8, z: -4.7 },
  { id: "lantern2", x: 6.8, z: -4.7 },
  { id: "lantern3", x: 3.8, z: 7.4 }
].map(target => {
  const post = MeshBuilder.CreateCylinder("practice-lantern-post-" + target.id, { height: 2.1, diameter: 0.14, tessellation: 8 }, scene);
  post.position.set(target.x, 1.05, target.z);
  add(post, mats.trim, true, false);
  const lampMaterial = material("practice-lantern-" + target.id, "#59636a", 0.3, 0.12);
  const lamp = MeshBuilder.CreateSphere("practice-lantern-glow-" + target.id, { diameter: 0.48, segments: 8 }, scene);
  lamp.position.set(target.x, 2.22, target.z);
  add(lamp, lampMaterial, true, false);
  const isLit = litLanterns.includes(target.id);
  lampMaterial.emissiveColor = new Color3(1, 0.48, 0.16);
  lampMaterial.emissiveIntensity = isLit ? 1.5 : 0.48;
  const glowLight = new PointLight("lantern-point-light-" + target.id, new Vector3(target.x, 2.2, target.z), scene);
  glowLight.diffuse = new Color3(1, 0.58, 0.25);
  glowLight.intensity = isLit ? 0.95 : 0.32;
  glowLight.range = 7;
  return { ...target, lamp, lampMaterial, glowLight, lit: isLit, radius: 2.4 };
});

// Warm amber pools at the academy windows complement the cold blue dusk.
for (const x of [-7, 7]) {
  const windowLight = new PointLight("academy-window-amber-" + x, new Vector3(x, 3.2, -10.8), scene);
  windowLight.diffuse = new Color3(1, 0.56, 0.29);
  windowLight.intensity = 0.28;
  windowLight.range = 8;
}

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
const waterMat = material("fountain-water", "#477e91", 0.18, 0.24);
waterMat.emissiveColor = new Color3(0.035, 0.12, 0.16);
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
  const crystalLight = new PointLight("crystal ambience", new Vector3(x, 1.6, -2.0), scene);
  crystalLight.diffuse = new Color3(0.38, 0.76, 0.92); crystalLight.intensity = 0.22; crystalLight.range = 5;
}

const storyPanel = document.createElement("section");
storyPanel.id = "storyPanel";
storyPanel.innerHTML = '<div class="story-mobile-bar"><strong id="storySummary">Chegue ao portal · 0/6</strong><span id="scheduleChip">Dia 1 · 08:00 · Pátio</span><button id="storyToggle" type="button" aria-expanded="false" aria-label="Expandir missão">＋</button></div><div class="story-kicker">CAPÍTULO 1 · A CHEGADA</div><strong id="questTitle"></strong><p id="questDetail"></p><div id="questProgress" aria-label="Progresso da missão"></div><button id="resetProgress" type="button">↺ Reiniciar jornada</button><div id="spellState"></div><div id="houseChoices"></div><div id="interactHint">Explore o pátio · WASD / setas · E para interagir</div>';
document.body.appendChild(storyPanel);
const scheduleChip = document.getElementById("scheduleChip");
let actionSchedule = null;
let actionDay = 1;
let actionBlockIndex = 2;
function renderScheduleBlock() {
  const blocks = actionSchedule?.schoolWeek?.dailyBlocks || [];
  const block = blocks[actionBlockIndex] || blocks[2];
  if (scheduleChip && block) scheduleChip.textContent = "Dia " + actionDay + " · " + block.start + " · Pátio";
}
function advanceScheduleBlock() {
  if (!actionSchedule) return;
  const blocks = actionSchedule.schoolWeek.dailyBlocks || [];
  actionBlockIndex += 1;
  if (actionBlockIndex >= blocks.length) { actionBlockIndex = 0; actionDay += 1; }
  renderScheduleBlock();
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
function closeDialog() {
  dialogOpen = false;
  dialog.style.display = "none";
  if (!pauseMovement) advanceScheduleBlock();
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
    nearbyLantern.lampMaterial.emissiveColor = new Color3(1, 0.55, 0.16);
    nearbyLantern.lampMaterial.emissiveIntensity = 1.5;
    nearbyLantern.glowLight.intensity = 0.85;
    if (!litLanterns.includes(nearbyLantern.id)) litLanterns.push(nearbyLantern.id);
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
    if (questStep === 3) spellUnlocked = true;
    questStep = Math.min(5, questStep + 1);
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
document.getElementById("resetProgress")?.addEventListener("click", () => {
  if (!window.confirm("Reiniciar a jornada da Academia Aurora? O progresso salvo será apagado.")) return;
  localStorage.removeItem("aurora-pilot-v1"); localStorage.removeItem("aurora-rpg-save-v1"); window.location.reload();
});

const keys = new Set();
const directions = new Set();
const activePointers = new Map();
const mouseDirections = new Set();
const directionActive = dir => directions.has(dir) || mouseDirections.has(dir) || [...activePointers.values()].includes(dir);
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
  const target = event.target;
  const editing = target instanceof HTMLElement &&
    (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
  if (editing) return;
  const key = normalizeMovementKey(event);
  lastKeyEvent = { type: "keydown", code: event.code, key: event.key, normalized: key, repeat: event.repeat, at: performance.now() };
  if (movementKeys.includes(key) || key === " ") event.preventDefault();
  keys.add(key);
}, { capture: true });
window.addEventListener("keyup", event => {
  const key = normalizeMovementKey(event);
  lastKeyEvent = { type: "keyup", code: event.code, key: event.key, normalized: key, repeat: event.repeat, at: performance.now() };
  keys.delete(key);
}, { capture: true });
const clearDirectionalInput = () => { keys.clear(); directions.clear(); activePointers.clear(); };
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
window.addEventListener("mouseup", event => {
  const target = event.target instanceof Element ? event.target.closest("#touch [data-dir]") : null;
  if (target?.dataset?.dir) mouseDirections.delete(target.dataset.dir);
}, { capture: true });
document.querySelectorAll("#touch [data-dir]").forEach(button => {
  button.addEventListener("mousedown", event => {
    event.preventDefault();
    mouseDirections.add(event.currentTarget.dataset.dir);
  }, { passive: false });
  const pressTouch = event => {
    event.preventDefault();
    directions.add(event.currentTarget.dataset.dir);
  };
  const releaseTouch = event => {
    event.preventDefault();
    directions.delete(event.currentTarget.dataset.dir);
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
camera.target.set(player.position.x, 1.05, player.position.z);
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
window.__auroraDebug = { player, collider, camera, keys, scene, saveProgress, saveStory,
  cameraFollowStatus() {
    return {
      target: { x: camera.target.x, y: camera.target.y, z: camera.target.z },
      player: { x: player.position.x, z: player.position.z },
      lag: Math.hypot(camera.target.x - player.position.x, camera.target.z - player.position.z),
      bounds: { minX: CAMERA_FOLLOW.minX, maxX: CAMERA_FOLLOW.maxX, minZ: CAMERA_FOLLOW.minZ, maxZ: CAMERA_FOLLOW.maxZ }
    };
  },
  telemetry() { return { drawCalls: engine._drawCalls?.current ?? null, activeTriangles: Math.round(scene.getActiveIndices() / 3), activeMeshes: scene.getActiveMeshes().length }; },
  get frameCount() { return frameCount; }, get lastFrameAt() { return lastFrameAt; },
  get paused() { return pauseMovement; },
  get input() { return { right: Number(keys.has("d") || keys.has("arrowright") || directionActive("right")) - Number(keys.has("a") || keys.has("arrowleft") || directionActive("left")), down: Number(keys.has("s") || keys.has("arrowdown") || directionActive("down")) - Number(keys.has("w") || keys.has("arrowup") || directionActive("up")) }; },
  get lastKeyEvent() { return lastKeyEvent; }, get lastPointerEvent() { return lastPointerEvent; }, get activePointers() { return [...activePointers.entries()]; },
  get lastMovement() { return lastMovementDebug; },
  get spawnCollision() { return { blocked: isMovementBlocked(0, 10), xProbe: isMovementBlocked(0.1, 10), zProbe: isMovementBlocked(0, 10.1), clear: courtyardMeta !== null && !isMovementBlocked(0, 10) }; },
  getCollisionProbe(x, z) {
    const obstacle = courtyardMeta?.obstacles?.find(r => x >= r.minX - 0.34 && x <= r.maxX + 0.34 && z >= r.minZ - 0.34 && z <= r.maxZ + 0.34);
    return { blocked: isMovementBlocked(x, z), obstacleId: obstacle?.id ?? null };
  },
  setPaused(value) { pauseMovement = Boolean(value); },
  getNearbyActor() { return nearbyActor?.id ?? null; }, getNearbyLantern() { return nearbyLantern?.id ?? null; }, getQuestStep() { return questStep; } };
window.addEventListener("pagehide", () => { saveProgress(); saveStory(); });
document.addEventListener("visibilitychange", () => {
  if (document.hidden) { saveProgress(); saveStory(); }
  else { saveProgress(); saveStory(); }
});
window.addEventListener("beforeunload", () => { saveProgress(); saveStory(); });
// A wall-clock autosave remains reliable even when the render loop is throttled.
window.setInterval(() => { saveProgress(); saveStory(); }, 500);

// courtyard_meta.json is the sole source of collision geometry.
let courtyardMeta = null;
fetch("/assets/courtyard_meta.json").then(response => {
  if (!response.ok) throw new Error("courtyard_meta.json HTTP " + response.status);
  return response.json();
}).then(meta => { courtyardMeta = meta; }).catch(error => setFatalError(error, "Falha ao carregar colisões do pátio"));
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

const CAMERA_FOLLOW = Object.freeze({ smoothing: 12, minX: -19.2, maxX: 19.2, minZ: -15.2, maxZ: 15.2, targetY: 1.05 });
function updateCameraFollow(dt) {
  const desiredX = Math.max(CAMERA_FOLLOW.minX, Math.min(CAMERA_FOLLOW.maxX, player.position.x));
  const desiredZ = Math.max(CAMERA_FOLLOW.minZ, Math.min(CAMERA_FOLLOW.maxZ, player.position.z));
  const blend = 1 - Math.exp(-CAMERA_FOLLOW.smoothing * Math.max(0, Math.min(dt, 0.05)));
  camera.target.x += (desiredX - camera.target.x) * blend;
  camera.target.z += (desiredZ - camera.target.z) * blend;
  camera.target.y = CAMERA_FOLLOW.targetY;
}
let lastTime = performance.now();
let facingYaw = player.rotation.y;
let fpsFrames = 0;
let fpsElapsed = 0;
let frameCount = 0;
let lastFrameAt = performance.now();
scene.onBeforeRenderObservable.add(() => {
  const now = performance.now();
  frameCount++;
  lastFrameAt = now;
  const rawDt = (now - lastTime) / 1000;
  const dt = Number.isFinite(rawDt) ? Math.max(0, Math.min(rawDt, 0.05)) : 0;
  lastTime = now;
  const inputRight = Number(keys.has("d") || keys.has("arrowright") || directionActive("right"))
    - Number(keys.has("a") || keys.has("arrowleft") || directionActive("left"));
  const inputDown = Number(keys.has("s") || keys.has("arrowdown") || directionActive("down"))
    - Number(keys.has("w") || keys.has("arrowup") || directionActive("up"));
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
    const blockedX = isMovementBlocked(nextX, player.position.z);
    const tryX = blockedX ? player.position.x : nextX;
    const blockedZ = isMovementBlocked(tryX, nextZ);
    const tryZ = blockedZ ? player.position.z : nextZ;
    lastMovementDebug = {
      dt, paused: pauseMovement, keys: [...keys],
      input: { right: inputRight, down: inputDown },
      forward: { x: forward.x, z: forward.z },
      right: { x: right.x, z: right.z },
      desired: { x: nextX, z: nextZ }, blocked: { x: blockedX, z: blockedZ },
      position: { x: player.position.x, z: player.position.z },
      resolved: { x: tryX, z: tryZ }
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
  // Persistence uses wall-clock time, not clamped simulation dt: under SwiftShader
  // a slow render frame must not postpone saving for many real seconds.
  if (frameCount % 8 === 0) {
    saveProgress();
    saveStory();
  }
  if (frameCount === 1) document.getElementById("fps").textContent = "FPS 0";
  if (fpsElapsed >= 0.5) {
    document.getElementById("fps").textContent = "FPS " + Math.round(fpsFrames / fpsElapsed);
    fpsFrames = 0;
    fpsElapsed = 0;
  }
});

// Suppress procedural substitutes: a GLB failure must be explicit, never look like a successful fallback.
blockoutMeshes.forEach(mesh => { mesh.setEnabled(false); mesh.isPickable = false; });
placeholderMeshes.forEach(mesh => { mesh.visibility = 0; mesh.setEnabled(false); mesh.isPickable = false; });
// All late-created procedural decor was also only a blockout: hide duplicate
// banners, square-path tiles, bench props, capsule lanterns and noticeboard
// meshes so the authored Blender courtyard is the single visible environment.
// Keep only the deliberately modeled Elowen, the invisible player collider,
// and the new gold-leaf/firefly particle systems from this runtime layer.
const proceduralDecorMeshes = [...scene.meshes].filter(mesh =>
  !mesh.name.startsWith("elowen-") &&
  !mesh.name.startsWith("player-")
);
proceduralDecorMeshes.forEach(mesh => { mesh.setEnabled(false); mesh.isPickable = false; });
// Load the real Blender-exported courtyard and the fixed protagonist rig.
let courtyardLoaded = false;
let protagonistLoaded = false;
window.__auroraAssetStatus = () => ({ courtyardLoaded, protagonistLoaded, metadataLoaded: Boolean(courtyardMeta), fatal: hasFatalError, colliderIds: courtyardMeta?.obstacles?.map(item => item.id) || [] });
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
    if (remainingLights > 5) throw new Error("Imported GLB exceeded the five-light runtime budget: " + remainingLights);
    // Limit every imported material explicitly as a second line of defense
    // against driver-specific light selection during shader compilation.
    scene.materials.forEach(material => {
      if ("maxSimultaneousLights" in material) material.maxSimultaneousLights = 5;
    });
    blockoutMeshes.forEach(mesh => { mesh.visibility = 0; mesh.isPickable = false; });
    result.meshes.forEach(mesh => {
      if (mesh.getTotalVertices && mesh.getTotalVertices() > 0) {
        mesh.checkCollisions = false;
        mesh.receiveShadows = true;
        if (shadows) shadows.addShadowCaster(mesh);
      }
    });
    // Warm emissive lanterns/windows add depth without an expensive bloom pass.
    scene.materials.forEach(material => {
      const name = (material.name || "").toLowerCase(), color = material.albedoColor;
      if (/snow|ice|frost|winter/i.test(name) && "albedoColor" in material) {
        material.albedoColor = new Color3(0.22, 0.31, 0.24);
        material.roughness = 0.94;
      }
      if (/ground|grass|terrain|moss/i.test(name) && "albedoColor" in material) {
        material.albedoColor = new Color3(0.17, 0.27, 0.19);
      } else if (/path|paving|walkway|slate/i.test(name) && "albedoColor" in material) {
        material.albedoColor = new Color3(0.25, 0.30, 0.31);
      }
      if (/pine|evergreen|conifer/i.test(name) && "albedoColor" in material) {
        material.albedoColor = new Color3(0.08, 0.19, 0.14);
      } else if (/leaf|foliage|canopy|deciduous|autumn/i.test(name) && "albedoColor" in material) {
        material.albedoColor = new Color3(0.68, 0.39, 0.13);
      }
      if (/medallion|emblem|crest/i.test(name) && "albedoColor" in material) {
        material.albedoColor = new Color3(0.10, 0.54, 0.55);
        if ("emissiveColor" in material) material.emissiveColor = new Color3(0.52, 0.34, 0.10);
      }
      if (/coat|robe|jacket|uniform|mantle|student.?cloth/i.test(name) && "albedoColor" in material) {
        material.albedoColor = new Color3(0.12, 0.43, 0.45);
      } else if (/scarf|gold|trim|collar/i.test(name) && "albedoColor" in material) {
        material.albedoColor = new Color3(0.78, 0.55, 0.22);
      } else if (/hair/i.test(name) && "albedoColor" in material) {
        material.albedoColor = new Color3(0.48, 0.24, 0.14);
      }
      const warmPalette = color && color.r > 0.62 && color.g > 0.16 && color.g < 0.78 && color.b < 0.38;
      if (name.includes("lantern") || name.includes("glowing core") || name.includes("amber") || warmPalette) {
        if ("emissiveColor" in material) material.emissiveColor = new Color3(0.95, 0.43, 0.12);
      }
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
    // Blender's authored face points along its front axis; align it to Babylon's
    // forward (+Z) and normalize the imported hierarchy to a clear ~2.15m silhouette.
    characterRoot.rotation.y = Math.PI;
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
      cameraTarget: { x: camera.target.x, y: camera.target.y, z: camera.target.z },
      cameraRadius: camera.radius
    };
    result.meshes.forEach(mesh => {
      mesh.checkCollisions = false;
      mesh.receiveShadows = true;
      mesh.isPickable = false;
    });
    placeholderMeshes.forEach(mesh => { mesh.visibility = 0; mesh.setEnabled(false); mesh.isPickable = false; });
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
  const softwareRenderer = /swiftshader|llvmpipe|software rasterizer/i.test(rendererInfo);
  const selected = mode === "auto" ? (isMobile || softwareRenderer ? "low" : "balanced") : mode;
  const preset = DPR_CAPS[selected] ? selected : "balanced";
  applyRenderScale(preset);
  scene.shadowsEnabled = preset !== "low" && Boolean(shadows);
  const particleScale = preset === "low" ? 0.35 : (preset === "balanced" ? 0.65 : 1);
  autumnLeaves.emitRate = Math.round(8 * particleScale);
  warmFireflies.emitRate = Math.max(1, Math.round(2 * particleScale));
  if (qualityStatus) qualityStatus.textContent =
    preset === "low" ? "Baixa" : (preset === "balanced" ? "Equilibrada" : "Alta");
}
rendererReady = true;
setQuality(pendingQuality);

window.addEventListener("resize", () => {
  engine.resize();
  setOrtho();
});
engine.runRenderLoop(() => {
  try { scene.render(); }
  catch (error) { window.__auroraRenderError = String(error?.stack || error); setFatalError(error, "Falha durante a renderização do cenário"); }
});
setStatus("Piloto técnico Babylon.js · WASD/setas ou controles táteis · progresso salvo automaticamente. Arte final e testes em dispositivos reais ainda pendentes.");
