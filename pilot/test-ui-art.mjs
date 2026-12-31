import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
const manifest=JSON.parse(readFileSync(new URL("../docs/ui-art-original.json",import.meta.url),"utf8"));
assert.equal(manifest.version,1);assert.equal(manifest.externalDownloads,0);assert.equal(manifest.costBRL,0);
assert.equal(manifest.entries.length,16);assert.equal(new Set(manifest.entries.map(x=>x.name)).size,16);
let bytes=0;
for(const entry of manifest.entries){
 const data=readFileSync(new URL("../"+entry.path,import.meta.url));
 assert.equal(data.length,entry.bytes);assert.equal(createHash("sha256").update(data).digest("hex"),entry.sha256);
 assert.equal(data.toString("ascii",0,4),"RIFF");assert.equal(data.toString("ascii",8,12),"WEBP");
 assert.equal(entry.width,320);assert.equal(entry.height,320);assert.ok(entry.bytes<=55*1024);
 assert.match(entry.kind,/not a screenshot/);bytes+=entry.bytes;
}
assert.ok(bytes<=700*1024);
const source=readFileSync(new URL("./src/ui/aurora-ui-art.js",import.meta.url),"utf8");
for(const e of manifest.entries)assert.ok(source.includes('"'+e.name+'"'),e.name);
assert.match(source,/img\.addEventListener\("error"/);
console.log("AURORA_LOCAL_16_ORIGINAL_ILLUSTRATIONS_HASH_BUDGET_OFFLINE_FALLBACK_PASS",bytes);
