import {
  ArcRotateCamera, Color3, Color4, DirectionalLight, Engine, HemisphericLight,
  MeshBuilder, PBRMaterial, Scene, ShadowGenerator, StandardMaterial, Vector3
} from "@babylonjs/core";

const canvas = document.getElementById("renderCanvas");
const engine = new Engine(canvas, true, {
  antialias: !((navigator.hardwareConcurrency || 4) <= 4 || (navigator.deviceMemory || 8) <= 4),
  preserveDrawingBuffer: false,
  stencil: true,
  adaptToDeviceRatio: true,
  powerPreference: "low-power"
});
const lowPower = (navigator.hardwareConcurrency || 4) <= 4 || (navigator.deviceMemory || 8) <= 4;\nengine.setHardwareScalingLevel(lowPower ? 1.35 : 1);\nconst scene = new Scene(engine);
scene.clearColor = new Color4(0.68, 0.77, 0.81, 1);
scene.fogMode = Scene.FOGMODE_EXP2;
scene.fogDensity = 0.008;
scene.fogColor = new Color3(0.68, 0.77, 0.81);
scene.collisionsEnabled = true;

const camera = new ArcRotateCamera("isometric-camera", -Math.PI / 4, 1.02, 19, new Vector3(0, 0, 0), scene);
camera.mode = ArcRotateCamera.ORTHOGRAPHIC_CAMERA;
camera.inputs.clear();
camera.lowerBetaLimit = 0.8;
camera.upperBetaLimit = 1.15;
camera.attachControl(canvas, false);
const setOrtho = () => {
  const aspect = engine.getRenderWidth() / Math.max(1, engine.getRenderHeight());
  const halfH = 9.2;
  camera.orthoTop = halfH;
  camera.orthoBottom = -halfH;
  camera.orthoLeft = -halfH * aspect;
  camera.orthoRight = halfH * aspect;
};
setOrtho();

scene.ambientColor = new Color3(0.24, 0.27, 0.31);
new HemisphericLight("sky-fill", new Vector3(0, 1, 0), scene).intensity = 0.82;
const sun = new DirectionalLight("winter-sun", new Vector3(-0.55, -1, 0.45), scene);
sun.position = new Vector3(-12, 18, -8);
sun.intensity = 1.25;
const shadows = new ShadowGenerator(1024, sun);
shadows.useBlurExponentialShadowMap = true;
shadows.blurKernel = 16;

function material(name, color, roughness = 0.9, metallic = 0) {
  const m = new PBRMaterial(name, scene);
  m.albedoColor = Color3.FromHexString(color);
  m.roughness = roughness;
  m.metallic = metallic;
  return m;
}
const mats = {
  snow: material("snow", "#e5eceb"),
  stone: material("courtyard-stone", "#879398"),
  wall: material("academy-limestone", "#c7bba7"),
  roof: material("slate-roof", "#46596c"),
  trim: material("warm-trim", "#c6a66e", 0.48, 0.22),
  glass: material("blue-glass", "#83b7c4", 0.22, 0.18),
  grass: material("evergreen", "#426556"),
  wood: material("wood", "#624c3e"),
  robe: material("student-robe", "#536d91"),
  skin: material("skin", "#d4a587"),
  hair: material("hair", "#45352e")
};

function add(mesh, mat, cast = true) {
  mesh.material = mat;
  mesh.checkCollisions = true;
  if (cast) shadows.addShadowCaster(mesh);
  mesh.receiveShadows = true;
  return mesh;
}

const ground = add(MeshBuilder.CreateGround("courtyard-ground", { width: 42, height: 34, subdivisions: 1 }, scene), mats.snow, false);
ground.checkCollisions = true;

function box(name, w, h, d, x, y, z, mat, collision = true) {
  const mesh = MeshBuilder.CreateBox(name, { width: w, height: h, depth: d }, scene);
  mesh.position.set(x, y, z);
  mesh.checkCollisions = collision;
  return add(mesh, mat);
}
function tree(x, z, scale = 1) {
  const trunk = MeshBuilder.CreateCylinder("pine-trunk", { height: 1.2 * scale, diameter: 0.34 * scale }, scene);
  trunk.position.set(x, 0.6 * scale, z);
  add(trunk, mats.wood);
  for (let i = 0; i < 3; i++) {
    const crown = MeshBuilder.CreateCylinder("pine-crown", {
      height: 2.0 * scale, diameterTop: 0, diameterBottom: (2.0 - i * 0.35) * scale, tessellation: 7
    }, scene);
    crown.position.set(x, (1.35 + i * 0.65) * scale, z);
    add(crown, mats.grass);
  }
}
function building(x, z, w, d, tower = false) {
  box("academy-wing", w, 3.8, d, x, 1.9, z, mats.wall);
  // Two sloped roof planes create a readable pitched silhouette in the blockout.
  const roofA = MeshBuilder.CreateBox("roof-slope", { width: w + 0.6, height: 0.22, depth: d / 2 + 0.45 }, scene);
  roofA.position.set(x, 4.0, z - d / 4);
  roofA.rotation.x = -0.56;
  add(roofA, mats.roof);
  const roofB = MeshBuilder.CreateBox("roof-slope", { width: w + 0.6, height: 0.22, depth: d / 2 + 0.45 }, scene);
  roofB.position.set(x, 4.0, z + d / 4);
  roofB.rotation.x = 0.56;
  add(roofB, mats.roof);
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
    add(shaft, mats.wall);
    const cap = MeshBuilder.CreateCylinder("tower-spire", { height: 2.4, diameterTop: 0, diameterBottom: 2.8, tessellation: 8 }, scene);
    cap.position.set(x + w * 0.32, 9.2, z);
    add(cap, mats.roof);
  }
}

building(-7, -8, 8, 5, true);
building(7, -8, 8, 5, false);
for (let x = -12; x <= 12; x += 3) {
  tree(x, -12, 0.9);
  tree(x, 11, 1);
}
for (let z = -6; z <= 7; z += 3) {
  box("stone-path", 5.4, 0.12, 2.8, 0, 0.02, z, mats.stone, false);
}
for (const x of [-9, -5, 5, 9]) {
  const pole = MeshBuilder.CreateCylinder("lantern-post", { height: 2.6, diameter: 0.12 }, scene);
  pole.position.set(x, 1.3, -1);
  add(pole, mats.trim);
  const glow = MeshBuilder.CreateBox("lantern-glow", { size: 0.48 }, scene);
  glow.position.set(x, 2.65, -1);
  add(glow, mats.trim, false);
}

// Protagonist: simple articulated placeholder, to be replaced by a Blender-rigged GLB.
const player = new TransformNode("player-root", scene);
const torso = MeshBuilder.CreateCapsule("player-torso", { height: 1.25, radius: 0.32 }, scene);
torso.parent = player;
torso.position.y = 1.05;
add(torso, mats.robe);
const head = MeshBuilder.CreateSphere("player-head", { diameter: 0.52, segments: 12 }, scene);
head.parent = player;
head.position.y = 1.9;
add(head, mats.skin);
const hair = MeshBuilder.CreateSphere("player-hair", { diameter: 0.54, segments: 10 }, scene);
hair.parent = player;
hair.position.set(0, 2.08, -0.04);
hair.scaling.y = 0.52;
add(hair, mats.hair);
const legs = [-0.16, 0.16].map((x, i) => {
  const leg = MeshBuilder.CreateCapsule("player-leg-" + i, { height: 0.78, radius: 0.12 }, scene);
  leg.parent = player;
  leg.position.set(x, 0.42, 0);
  add(leg, mats.roof);
  return leg;
});
player.position.set(0, 0, 4);\n// Invisible collision body: visual meshes never collide with one another.\nconst collider = MeshBuilder.CreateCapsule("player-collider", { height: 1.7, radius: 0.34 }, scene);\ncollider.isVisible = false;\ncollider.isPickable = false;\ncollider.checkCollisions = true;\ncollider.ellipsoid = new Vector3(0.34, 0.82, 0.34);\ncollider.position.set(0, 0.86, 4);

const keys = new Set();
const directions = new Set();
window.addEventListener("keydown", e => {
  const k = e.key.toLowerCase();
  if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) e.preventDefault();
  keys.add(k);
});
window.addEventListener("keyup", e => keys.delete(e.key.toLowerCase()));
window.addEventListener("blur", () => { keys.clear(); directions.clear(); });
document.querySelectorAll("[data-dir]").forEach(button => {
  const dir = button.dataset.dir;
  const down = e => { e.preventDefault(); directions.add(dir); };
  const up = e => { e.preventDefault(); directions.delete(dir); };
  button.addEventListener("pointerdown", down);
  button.addEventListener("pointerup", up);
  button.addEventListener("pointercancel", up);
  button.addEventListener("pointerleave", up);
});

let walkPhase = 0;
let lastTime = performance.now();
let fpsFrames = 0;
let fpsElapsed = 0;\nlet saveElapsed = 0;
let saved = null;
try { saved = JSON.parse(localStorage.getItem("aurora-pilot-v1") || "null"); } catch {}
if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.z)) {\n  player.position.set(saved.x, 0, saved.z);\n  collider.position.set(saved.x, 0.86, saved.z);\n}

scene.onBeforeRenderObservable.add(() => {
  const now = performance.now();
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;
  let x = Number(keys.has("d") || keys.has("arrowright") || directions.has("right")) - Number(keys.has("a") || keys.has("arrowleft") || directions.has("left"));
  let z = Number(keys.has("s") || keys.has("arrowdown") || directions.has("down")) - Number(keys.has("w") || keys.has("arrowup") || directions.has("up"));
  const length = Math.hypot(x, z);
  if (length > 0) {
    x /= length; z /= length;
    const speed = 4.0;
    const next = player.position.add(new Vector3(x * speed * dt, 0, z * speed * dt));
    next.x = Math.max(-16, Math.min(16, next.x));
    next.z = Math.max(-12, Math.min(12, next.z));
    player.position.copyFrom(next);
    player.rotation.y = Math.atan2(x, z);
    walkPhase += dt * 9;
    legs[0].rotation.x = Math.sin(walkPhase) * 0.5;
    legs[1].rotation.x = -Math.sin(walkPhase) * 0.5;
  } else {
    legs.forEach(leg => leg.rotation.x *= 0.78);
  }
  const target = player.position.add(new Vector3(0, 0, 0));
  camera.target = Vector3.Lerp(camera.target, target, 1 - Math.pow(0.001, dt));
  fpsFrames++;
  fpsElapsed += dt;
  if (fpsElapsed >= 0.5) {
    document.getElementById("fps").textContent = "FPS " + Math.round(fpsFrames / fpsElapsed);
    fpsFrames = 0; fpsElapsed = 0;
  }
});

window.addEventListener("beforeunload", () => {
  localStorage.setItem("aurora-pilot-v1", JSON.stringify({ x: player.position.x, z: player.position.z }));
});
window.addEventListener("resize", () => { engine.resize(); setOrtho(); });

engine.runRenderLoop(() => scene.render());
document.getElementById("status").textContent =
  "Piloto Babylon.js ativo · blockout técnico · WASD/setas ou controles táteis · progresso salvo localmente. Modelos finais, colisões refinadas e teste em dispositivos reais ainda pendentes.";
