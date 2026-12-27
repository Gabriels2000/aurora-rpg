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
    () => document.querySelector("#status")?.textContent.includes("Pátio importado do Blender 4.2.9"),
    undefined,
    { timeout: 30000 }
  );
  await page.waitForTimeout(1200);
  await page.screenshot({ path: "../artifacts/aurora-browser-smoke.png" });
  const status = await page.locator("#status").textContent();
  const fps = await page.locator("#fps").textContent();
  if (pageErrors.length) {
    throw new Error("Browser console errors: " + pageErrors.join(" | "));
  }
  console.log(JSON.stringify({ status, fps, screenshot: "artifacts/aurora-browser-smoke.png" }));
} finally {
  await browser.close();
}
