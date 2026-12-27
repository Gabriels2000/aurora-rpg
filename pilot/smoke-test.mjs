import { chromium } from "playwright";

const browser = await chromium.launch({
  headless: true,
  args: ["--no-sandbox", "--enable-webgl", "--use-gl=angle", "--use-angle=swiftshader"]
});
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const pageErrors = [];
page.on("pageerror", error => pageErrors.push(error.message));
page.on("requestfailed", request => {
  if (request.url().endsWith(".glb")) pageErrors.push(request.failure()?.errorText || "GLB request failed");
});

try {
  await page.goto("http://127.0.0.1:4173", { waitUntil: "networkidle" });
  await page.waitForFunction(
    () => document.querySelector("#status")?.textContent.includes("ciclo-base carregados"),
    undefined,
    { timeout: 30000 }
  );
  const walkStarted = await page.evaluate(() => {
    if (!window.__auroraWalkCycle) return false;
    window.__auroraWalkCycle.start(true);
    return window.__auroraWalkCycle.isPlaying;
  });
  if (!walkStarted) throw new Error("Walk-cycle animation group did not start");
  await page.waitForTimeout(900);

  // Exercise all eight keys through the real window listeners and render loop.
  // The diagnostic payload records event.code/key, normalized key, dt, projected
  // camera-relative axes, desired position, and the literal collision decisions.
  async function assertFixedCameraMovement(key, label) {
    const before = await page.evaluate(() => ({
      x: window.__auroraDebug.player.position.x,
      z: window.__auroraDebug.player.position.z,
      alpha: window.__auroraDebug.camera.alpha,
      beta: window.__auroraDebug.camera.beta,
      keys: [...window.__auroraDebug.keys],
      paused: window.__auroraDebug.paused,
      input: window.__auroraDebug.input,
      spawnCollision: window.__auroraDebug.spawnCollision,
      activeElement: document.activeElement?.tagName
    }));
    await page.keyboard.down(key);
    await page.waitForTimeout(350);
    const during = await page.evaluate(() => ({
      event: window.__auroraDebug.lastKeyEvent,
      keys: [...window.__auroraDebug.keys],
      paused: window.__auroraDebug.paused,
      input: window.__auroraDebug.input,
      movement: window.__auroraDebug.lastMovement
    }));
    await page.keyboard.up(key);
    await page.waitForTimeout(100);
    const after = await page.evaluate(() => ({
      x: window.__auroraDebug.player.position.x,
      z: window.__auroraDebug.player.position.z,
      alpha: window.__auroraDebug.camera.alpha,
      beta: window.__auroraDebug.camera.beta,
      keys: [...window.__auroraDebug.keys],
      paused: window.__auroraDebug.paused,
      input: window.__auroraDebug.input,
      event: window.__auroraDebug.lastKeyEvent,
      movement: window.__auroraDebug.lastMovement
    }));
    const moved = Math.hypot(after.x - before.x, after.z - before.z) > 0.2;
    const cameraLocked = Math.abs(after.alpha - before.alpha) < 1e-8 &&
      Math.abs(after.beta - before.beta) < 1e-8;
    if (!moved || !cameraLocked || during.paused || !during.keys.length ||
        !during.event || during.movement.dt <= 0) {
      throw new Error(label + " movement/camera/input assertion failed: " +
        JSON.stringify({ before, during, after, moved, cameraLocked }));
    }
  }
  for (const [key, label] of [
    ["w", "W"], ["a", "A"], ["s", "S"], ["d", "D"],
    ["ArrowUp", "ArrowUp"], ["ArrowLeft", "ArrowLeft"],
    ["ArrowDown", "ArrowDown"], ["ArrowRight", "ArrowRight"]
  ]) await assertFixedCameraMovement(key, label);
  await page.screenshot({ path: "../artifacts/aurora-browser-smoke.png" });
  const status = await page.locator("#status").textContent();
  const fps = await page.locator("#fps").textContent();

  // A fresh session intentionally has no save until the first movement/autosave.
  // Capture the live spawn position instead of waiting for a nonexistent initial save.
  const initial = await page.evaluate(() => ({
    x: window.__auroraDebug.player.position.x,
    z: window.__auroraDebug.player.position.z
  }));
  await page.keyboard.down("s");
  await page.waitForTimeout(600);
  await page.keyboard.up("s");
  await page.waitForTimeout(300);
  await page.waitForFunction(
    (initialX) => {
      const saved = JSON.parse(localStorage.getItem("aurora-pilot-v1") || "null");
      // Camera-relative S/down moves diagonally down-right in world coordinates.
      return saved && saved.x > initialX + 0.1;
    },
    initial.x,
    { timeout: 5000 }
  );
  const movementDebug = await page.evaluate(() => ({
    z: window.__auroraDebug.player.position.z,
    colliderZ: window.__auroraDebug.collider.position.z,
    keys: [...window.__auroraDebug.keys],
    saved: JSON.parse(localStorage.getItem("aurora-pilot-v1") || "null")
  }));
  const progressed = movementDebug.saved;
  if (!progressed || !initial || progressed.x <= initial.x) {
    throw new Error("Movement/autosave failed: " + JSON.stringify({ initial, movementDebug }));
  }

  await page.keyboard.up("s");
  await page.evaluate(() => {
    window.__auroraDebug.setPaused(true);
    window.__auroraDebug.saveProgress();
  });
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForFunction(
    () => document.querySelector("#status")?.textContent.includes("ciclo-base carregados"),
    undefined,
    { timeout: 30000 }
  );
  const restoreState = await page.evaluate(() => {
    window.__auroraDebug.setPaused(true);
    return {
      playerZ: window.__auroraDebug.player.position.z,
      saved: JSON.parse(localStorage.getItem("aurora-pilot-v1") || "null")
    };
  });
  const savedPositionRestored = Boolean(
    restoreState.saved &&
    Math.abs(restoreState.playerZ - restoreState.saved.z) < 0.05 &&
    Math.abs(restoreState.saved.z - progressed.z) < 0.05
  );
  if (!savedPositionRestored) {
    throw new Error("Saved player position was not restored: " + JSON.stringify({ progressed, restoreState }));
  }

  // Isolate the interaction test from navigation geometry: movement and collision
  // are tested above; place the player in the portal's interaction radius here.
  await page.evaluate(() => {
    window.__auroraDebug.player.position.set(0, 0, -4.6);
    window.__auroraDebug.collider.position.set(0, 0.86, -4.6);
    window.__auroraDebug.setPaused(true);
  });
  await page.waitForFunction(
    () => window.__auroraDebug.getNearbyActor() === "portal",
    undefined,
    { timeout: 5000 }
  );
  await page.keyboard.press("e");
  await page.waitForFunction(
    () => document.querySelector("#questTitle")?.textContent === "Conheça a Mestra Elowen",
    undefined,
    { timeout: 5000 }
  );
  const storyProgress = await page.evaluate(() => ({
    title: document.querySelector("#questTitle")?.textContent,
    saved: JSON.parse(localStorage.getItem("aurora-rpg-save-v1") || "null"),
    dialog: document.querySelector("#dialogText")?.textContent
  }));
  if (storyProgress.saved?.questStep !== 1 || !storyProgress.dialog) {
    throw new Error("Story interaction/save failed: " + JSON.stringify(storyProgress));
  }
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForFunction(
    () => document.querySelector("#questTitle")?.textContent === "Conheça a Mestra Elowen",
    undefined,
    { timeout: 10000 }
  );
  const storyRestored = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("aurora-rpg-save-v1") || "null")?.questStep === 1
  );
  if (!storyRestored) throw new Error("Story progression was not restored after reload");

  async function placePlayer(x, z) {
    await page.evaluate(({ x, z }) => {
      window.__auroraDebug.setPaused(true);
      window.__auroraDebug.player.position.set(x, 0, z);
      window.__auroraDebug.collider.position.set(x, 0.86, z);
    }, { x, z });
  }
  async function interactAt(id, x, z, nextTitle) {
    await placePlayer(x, z);
    await page.waitForFunction((expectedId) => window.__auroraDebug.getNearbyActor() === expectedId, id, { timeout: 5000 });
    await page.keyboard.press("e");
    await page.waitForFunction((expectedTitle) => document.querySelector("#questTitle")?.textContent === expectedTitle, nextTitle, { timeout: 5000 });
    await page.locator("#dialogClose").click();
  }
  await interactAt("elowen", -6, 1.2, "Consulte o mural");
  await interactAt("mural", 6, 1.2, "Aprenda Lume");
  await interactAt("elowen", -6, 1.2, "Ilumine o pátio");

  async function castAt(id, x, z, expectedCount) {
    await placePlayer(x, z);
    await page.waitForFunction((expectedId) => window.__auroraDebug.getNearbyLantern() === expectedId, id, { timeout: 5000 });
    await page.keyboard.press("1");
    await page.waitForFunction((count) => {
      const save = JSON.parse(localStorage.getItem("aurora-rpg-save-v1") || "null");
      return save?.litLanterns?.length === count;
    }, expectedCount, { timeout: 5000 });
    await page.locator("#dialogClose").click();
  }
  await castAt("west", -10, -1, 1);
  await castAt("east", 10, -1, 2);
  await castAt("gate", 0, -10, 3);
  await page.waitForFunction(
    () => document.querySelector("#questTitle")?.textContent === "Cerimônia de seleção",
    undefined,
    { timeout: 5000 }
  );
  await page.locator('#houseChoices button[data-house="Brumafria"]').click();
  await page.waitForFunction(
    () => document.querySelector("#questTitle")?.textContent === "Primeiro dia concluído",
    undefined,
    { timeout: 5000 }
  );
  const houseSave = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("aurora-rpg-save-v1") || "null")?.selectedHouse
  );
  if (houseSave !== "Brumafria") throw new Error("House selection was not saved: " + houseSave);
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForFunction(
    () => document.querySelector("#questTitle")?.textContent === "Primeiro dia concluído",
    undefined,
    { timeout: 10000 }
  );
  const restoredHouse = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("aurora-rpg-save-v1") || "null")?.selectedHouse
  );
  if (restoredHouse !== "Brumafria") throw new Error("Selected house was not restored: " + restoredHouse);
  await page.setViewportSize({ width: 390, height: 844 });
  const mobileUI = await page.evaluate(() => ({
    touchControls: getComputedStyle(document.querySelector("#touch")).display,
    storyPanelVisible: document.querySelector("#storyPanel").getBoundingClientRect().width > 0,
    questTitle: document.querySelector("#questTitle")?.textContent
  }));
  if (mobileUI.touchControls !== "grid" || !mobileUI.storyPanelVisible) {
    throw new Error("Mobile layout smoke test failed: " + JSON.stringify(mobileUI));
  }
  // Verify the on-screen D-pad actually moves the avatar, not merely renders.
  await page.evaluate(() => {
    window.__auroraDebug.setPaused(false);
    window.__auroraDebug.player.position.set(0, 0, 7);
    window.__auroraDebug.collider.position.set(0, 0.86, 7);
    window.__auroraDebug.saveProgress();
  });
  const touchStart = await page.evaluate(() => window.__auroraDebug.player.position.x);
  const rightButton = page.locator('#touch button[data-dir="right"]');
  await rightButton.dispatchEvent("pointerdown", { pointerId: 77, pointerType: "touch", isPrimary: true, bubbles: true });
  await page.waitForTimeout(550);
  await rightButton.dispatchEvent("pointerup", { pointerId: 77, pointerType: "touch", isPrimary: true, bubbles: true });
  await page.waitForTimeout(120);
  const touchEnd = await page.evaluate(() => window.__auroraDebug.player.position.x);
  if (touchEnd <= touchStart + 0.15) {
    throw new Error("Touch D-pad failed to move player: " + JSON.stringify({ touchStart, touchEnd }));
  }
  if (pageErrors.length) throw new Error("Browser console errors: " + pageErrors.join(" | "));
  console.log(JSON.stringify({
    status, fps, walkStarted, savedPositionRestored, movementDebug, restoreState,
    storyProgress, screenshot: "artifacts/aurora-browser-smoke.png"
  }));
} finally {
  await browser.close();
}
