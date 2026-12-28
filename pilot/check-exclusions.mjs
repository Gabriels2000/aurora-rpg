import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
const pilotRoot = path.dirname(new URL(import.meta.url).pathname);
const repoRoot = path.resolve(pilotRoot, "..");
const ignoredDirectories = new Set([".git", "node_modules", "dist", "coverage", "artifacts"]);
const sourceExtensions = new Set([".js", ".mjs", ".json", ".html", ".webmanifest", ".md", ".yml", ".yaml", ".css", ".py"]);
const walk = (absolute, relative, output) => {
  for (const entry of fs.readdirSync(absolute, { withFileTypes: true }).sort((a,b)=>a.name.localeCompare(b.name))) {
    if (entry.isDirectory()) {
      if (ignoredDirectories.has(entry.name) || relative === "pilot/public" && entry.name === "data") continue;
      walk(path.join(absolute, entry.name), path.posix.join(relative, entry.name), output);
    } else if (entry.isFile() && sourceExtensions.has(path.extname(entry.name).toLowerCase())) {
      output.push({ path: path.posix.join(relative, entry.name), absolute: path.join(absolute, entry.name) });
    }
  }
};
const files = [];
for (const dir of ["pilot/src", "pilot/data", "pilot/public/assets", "pilot/scripts", "blender", ".github", "docs"]) {
  const absolute = path.join(repoRoot, dir);
  if (fs.existsSync(absolute)) walk(absolute, dir, files);
}
for (const file of ["README.md", "index.html", "pilot/README.md", "pilot/TEST_PLAN.md", "pilot/index.html", "pilot/package.json", "manifest.webmanifest", "sw.js"]) {
  const absolute = path.join(repoRoot, file);
  if (fs.existsSync(absolute)) files.push({ path: file, absolute });
}
files.sort((a,b)=>a.path.localeCompare(b.path));
const forbidden = new RegExp([
  "\\bskins?\\b", "\\bpesca\\b", "\\bculin[aá]ria\\b", "\\bxadrez\\b",
  "\\bfotografia\\b", "\\bmodo foto\\b", "\\bjardinagem\\b", "\\bdecora[cç][aã]o\\b",
  "\\bcolecion[aá]veis pesados\\b", "\\buniformes extras\\b", "\\boutros pets\\b",
  "\\bother pets\\b", "\\bextra uniforms\\b", "\\bgardening\\b", "\\bchess\\b",
  "\\bfishing\\b", "\\bcooking\\b", "\\bphotography\\b", "\\bheavy collectibles\\b"
].join("|"), "gi");
const hits = [];
for (const file of files) {
  let content = fs.readFileSync(file.absolute, "utf8");
  if (file.path.endsWith(".json")) {
    const data = JSON.parse(content);
    if (file.path === "pilot/data/world.json") delete data.canonicalScopeExclusions?.prohibited;
    if (file.path === "pilot/data/story.json") delete data.excludedFeatures;
    if (file.path === "pilot/data/systems.json") delete data.exclusions;
    content = JSON.stringify(data);
  } else if (file.path === "docs/academia-aurora-canon.md") {
    content = content.split(/\r?\n/).filter(line => !/^\s*(?:São proibidos:|Lista de exclusões obrigatórias:)/i.test(line)).join("\n");
  }
  const rawLines = content.split(/\r?\n/);
  for (const match of content.matchAll(forbidden)) {
    const line = content.slice(0, match.index).split(/\r?\n/).length;
    const sourceLine = rawLines[line - 1] || "";
    const technicalSkinReference = match[0].toLowerCase() === "skin" && (
      (file.path === ".github/workflows/aurora-pilot-build.yml" && /skin attributes missing/i.test(sourceLine)) ||
      (file.path === "blender/build_courtyard.py" && (/\bELSKIN=mat\(/.test(sourceLine) || /,ELSKIN\)/.test(sourceLine))) ||
      (file.path === "blender/build_protagonist_rig.py" && (/\bSKIN=mat\(/.test(sourceLine) || /,SKIN[,)]/.test(sourceLine))) ||
      (file.path === "index.html" && (/\bskin:mat\(/.test(sourceLine) || /\bskin=mat\(/.test(sourceLine) || /,skin[,)]/.test(sourceLine)))
    );
    if (!technicalSkinReference) hits.push({ file: file.path, line, match: match[0] });
  }
}
assert.deepEqual(hits, [], "prohibited references must be absent outside explicit exclusion inventories");
const requiredModules = ["pilot/src/school-events.js", "pilot/src/ui/corner-hud.js", "pilot/src/cutscenes/after-courtyard.js"];
for (const required of requiredModules) assert.ok(files.some(file => file.path === required), "scanner must read " + required);
console.log("PROHIBITED_REFERENCE_SCAN_PASS", JSON.stringify({
  scannedFileCount: files.length, scannedFiles: files.map(file => file.path),
  requiredModulesRead: requiredModules,
  ignoredDirectories: [...ignoredDirectories, "pilot/public/data (generated build copy)", "non-source/binary extensions (including GLB assets)"],
  prohibitedMatches: hits.length
}));
