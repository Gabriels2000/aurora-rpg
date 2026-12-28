import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";

const root = path.dirname(new URL(import.meta.url).pathname);
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const parse = (file) => JSON.parse(read(file));
const world = parse("data/world.json");
const story = parse("data/story.json");
const systems = parse("data/systems.json");

// The sole allowed textual matches are the explicit exclusion inventories.
delete world.canonicalScopeExclusions.prohibited;
delete story.excludedFeatures;
delete systems.exclusions;
const canonical = read("../docs/academia-aurora-canon.md")
  .replace(/São proibidos:[^\n]*/gi, "")
  .replace(/Lista de exclusões obrigatórias:[^\n]*/gi, "");
const sources = [
  ["world.json", JSON.stringify(world)],
  ["story.json", JSON.stringify(story)],
  ["systems.json", JSON.stringify(systems)],
  ...[
    "curriculum.json","faculty.json","houses.json","schedule.json","dialogue.json",
    "year1/glossary.json","year1/lessons.json","year1/exams.json","npcs.schema.json",
    "school-events-year1.json"
  ].map(file => [file, read("data/" + file)]),
  ["asset metadata courtyard_meta.json", read("public/assets/courtyard_meta.json")],
  ["package.json", read("package.json")],
  ["runtime main.js", read("src/main.js")],
  ["runtime index.html", read("index.html")],
  ["official canon (excluding the explicit prohibition list)", canonical],
  ["castle expansion plan", read("../docs/CASTELO_VIVO_EXPANSIVEL.md")]
];
const forbidden = /\bskins?\b|\bpesca\b|\bculin[aá]ria\b|\bxadrez\b|\bfotografia\b|\bmodo foto\b|\bjardinagem\b|\bdecora[cç][aã]o\b|\bcolecion[aá]veis pesados\b|\buniformes extras\b|\boutros pets\b|\bother pets\b|\bextra uniforms\b|\bgardening\b|\bchess\b|\bfishing\b|\bcooking\b|\bphotography\b|\bheavy collectibles\b/gi;
const hits = [];
for (const [source, content] of sources) {
  for (const match of content.matchAll(forbidden)) hits.push({ source, match: match[0] });
}
assert.deepEqual(hits, [], "prohibited feature references must be absent outside the explicit exclusion lists");
console.log("PROHIBITED_REFERENCE_SCAN_PASS", JSON.stringify({ scannedSources: sources.length, prohibitedMatches: hits.length, exclusionsAllowedOnlyInInventories: true }));
