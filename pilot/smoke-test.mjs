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
  await page.screenshot({ path: "../artifacts/aurora-browser-smoke.png" });
  const status = await page.locator("#status").textContent();
  const fps = await page.locator("#fps").textContent();
  if (pageErrors.length) {
    throw new Error("Browser console errors: " + pageErrors.join(" | "));
  }
  console.log(JSON.stringify({ status, fps, walkStarted, screenshot: "artifacts/aurora-browser-smoke.png" }));
} finally {
  await browser.close();
}
