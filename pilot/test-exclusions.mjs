import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
const root = path.dirname(new URL(import.meta.url).pathname);
const scanner = path.join(root, "check-exclusions.mjs");
const probe = path.join(root, "src", "ui", "__scanner_probe__.js");
const clean = spawnSync(process.execPath, [scanner], { encoding: "utf8" });
assert.equal(clean.status, 0, clean.stderr || clean.stdout);
const marker = clean.stdout.match(/PROHIBITED_REFERENCE_SCAN_PASS (\{.*\})/);
assert.ok(marker, "scanner must emit machine-readable coverage");
const report = JSON.parse(marker[1]);
for (const required of ["pilot/src/school-events.js", "pilot/src/ui/corner-hud.js", "pilot/src/cutscenes/after-courtyard.js"]) assert.ok(report.scannedFiles.includes(required), "missing scanner coverage: " + required);
fs.writeFileSync(probe, 'const injected = "pesca";\n');
try {
  const injected = spawnSync(process.execPath, [scanner], { encoding: "utf8" });
  assert.notEqual(injected.status, 0, "scanner must fail on a prohibited token in nested src/");
  assert.match(injected.stderr + injected.stdout, /__scanner_probe__\.js/, "failure must identify nested file");
} finally {
  fs.rmSync(probe, { force: true });
}
fs.writeFileSync(probe, 'const injected = new AudioContext();\n');
try {
  const injected = spawnSync(process.execPath, [scanner], { encoding: "utf8" });
  assert.notEqual(injected.status, 0, "scanner must reject sound APIs outside the sole authorized ambient module");
  assert.match(injected.stderr + injected.stdout, /__scanner_probe__\.js/);
} finally { fs.rmSync(probe, { force: true }); }
console.log("EXCLUSION_SCANNER_COVERAGE_PASS", JSON.stringify({ scannedFileCount: report.scannedFileCount, requiredModules: report.requiredModulesRead, nestedInjectionRejected: true }));
