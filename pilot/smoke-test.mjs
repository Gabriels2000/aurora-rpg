import { chromium } from "playwright";

const browser = await chromium.launch({
  headless: true,
  args: ["--no-sandbox", "--enable-webgl", "--use-gl=angle", "--use-angle=swiftshader"]
});
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const failures = [];
page.on("pageerror", error => { const item = "pageerror: " + (error.stack || error.message); failures.push(item); console.error(item); });
page.on("console", message => { if (message.type() === "error") { const item = "console.error: " + message.text(); failures.push(item); console.error(item); } });
page.on("requestfailed", request => { const item = "requestfailed: " + request.url() + " " + (request.failure()?.errorText || "unknown"); failures.push(item); console.error(item); });
page.on("response", response => { if (response.status() >= 400) { const item = "HTTP " + response.status() + " " + response.url(); failures.push(item); console.error(item); } });

async function waitFrames(count, timeout = 90000) {
  await page.waitForFunction(n => window.__auroraDebug && window.__auroraDebug.frameCount >= n,
    count, { timeout, polling: 100 });
}
try {
  await page.goto("http://127.0.0.1:4173", { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => window.__auroraDebug && document.querySelector("#status"),
    undefined, { timeout: 45000, polling: 100 });
  await waitFrames(3);
  const baseline = await page.evaluate(() => ({
    renderer: window.__auroraDebug.engine?.webGLVersion || null,
    userAgent: navigator.userAgent,
    debug: window.__auroraDebug.frameCount
  }));
  console.log("BENCHMARK_ENV", JSON.stringify({
    userAgent: baseline.userAgent,
    softwareRendererHint: /SwiftShader|llvmpipe|software/i.test(baseline.userAgent) ||
      /SwiftShader|llvmpipe/i.test(document.querySelector("#renderCanvas")?.getContext("webgl2")?.getParameter(0x1F01) || "")
  }));

  const directions = [
    ["w","W"],["a","A"],["s","S"],["d","D"],
    ["ArrowUp","ArrowUp"],["ArrowLeft","ArrowLeft"],["ArrowDown","ArrowDown"],["ArrowRight","ArrowRight"]
  ];
  const directionReport = [];
  for (const [key,label] of directions) {
    const before = await page.evaluate(() => ({
      x: window.__auroraDebug.player.position.x, z: window.__auroraDebug.player.position.z,
      alpha: window.__auroraDebug.camera.alpha, beta: window.__auroraDebug.camera.beta,
      frame: window.__auroraDebug.frameCount
    }));
    await page.keyboard.down(key);
    let during;
    try {
      await page.waitForFunction(({ start, normalized }) => {
        const d = window.__auroraDebug;
        return d && d.frameCount >= start + 4 &&
          d.keys.has(normalized) && d.lastMovement?.keys?.includes(normalized);
      }, { start: before.frame, normalized: key.startsWith("Arrow") ? key.toLowerCase() : key.toLowerCase() },
      { timeout: 90000, polling: 100 });
      during = await page.evaluate(() => ({
        x: window.__auroraDebug.player.position.x, z: window.__auroraDebug.player.position.z,
        frame: window.__auroraDebug.frameCount, movement: window.__auroraDebug.lastMovement
      }));
    } finally { await page.keyboard.up(key); }
    await waitFrames((during?.frame || before.frame) + 2);
    const after = await page.evaluate(() => ({
      x: window.__auroraDebug.player.position.x, z: window.__auroraDebug.player.position.z,
      alpha: window.__auroraDebug.camera.alpha, beta: window.__auroraDebug.camera.beta,
      frame: window.__auroraDebug.frameCount
    }));
    const moved = Math.hypot(after.x-before.x, after.z-before.z) > 0.08;
    const cameraLocked = Math.abs(after.alpha-before.alpha)<1e-8 && Math.abs(after.beta-before.beta)<1e-8;
    const pass = Boolean(moved && cameraLocked && during && after.frame > before.frame);
    const record = { key: label, result: pass ? "PASS" : "FAIL", moved, cameraLocked,
      frames: after.frame-before.frame, delta: { x: +(after.x-before.x).toFixed(3), z: +(after.z-before.z).toFixed(3) } };
    directionReport.push(record); console.log("DIRECTION", JSON.stringify(record));
    if (!pass) throw new Error("Direction assertion failed: " + JSON.stringify({ record, before, during, after }));
  }

  // Position persistence is checked against the live position, not a fixed X threshold
  // that can be invalidated by collision resolution or a slow software renderer.
  const current = await page.evaluate(() => ({
    x: window.__auroraDebug.player.position.x, z: window.__auroraDebug.player.position.z
  }));
  await page.evaluate(() => { window.__auroraDebug.saveProgress(); window.__auroraDebug.saveStory(); });
  await page.waitForFunction(({x,z}) => {
    const saved = JSON.parse(localStorage.getItem("aurora-pilot-v1") || "null");
    return saved && Math.abs(saved.x-x)<0.02 && Math.abs(saved.z-z)<0.02;
  }, current, { timeout: 15000, polling: 100 });
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("aurora-pilot-v1") || "null"));
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => window.__auroraDebug && document.querySelector("#status"),
    undefined, { timeout: 45000, polling: 100 });
  await waitFrames(2);
  const restored = await page.evaluate(() => ({
    x: window.__auroraDebug.player.position.x, z: window.__auroraDebug.player.position.z,
    saved: JSON.parse(localStorage.getItem("aurora-pilot-v1") || "null")
  }));
  const persistencePass = Math.abs(restored.x-saved.x)<0.05 && Math.abs(restored.z-saved.z)<0.05;
  if (!persistencePass) throw new Error("Position persistence FAIL " + JSON.stringify({saved,restored}));

  // Story-flow is still covered here; this pilot test uses debug placement only for
  // interaction coverage, not as evidence of walkable-route completion.
  await page.evaluate(() => {
    window.__auroraDebug.player.position.set(0,0,-4.6);
    window.__auroraDebug.collider.position.set(0,0.86,-4.6);
    window.__auroraDebug.setPaused(true);
  });
  await page.waitForFunction(() => window.__auroraDebug.getNearbyActor()==="portal", undefined,{timeout:15000,polling:100});
  await page.keyboard.press("e");
  await page.waitForFunction(() => document.querySelector("#questTitle")?.textContent==="Conheça a Mestra Elowen",undefined,{timeout:15000,polling:100});
  const status=await page.locator("#status").textContent();
  await page.screenshot({path:"../artifacts/aurora-browser-smoke.png"});
  if (failures.length) throw new Error("Browser errors: "+failures.join(" | "));
  console.log(JSON.stringify({directionReport,persistencePass,saved,restored,status,screenshot:"artifacts/aurora-browser-smoke.png"}));
} finally { await browser.close(); }
