// Offline provenance gate for the audited local files. Does not infer rights
// from names or download any assets; manifest changes require review.
import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
import {createHash} from "node:crypto";
import {dirname,resolve} from "node:path";
import {fileURLToPath} from "node:url";
const root=resolve(dirname(fileURLToPath(import.meta.url)),"..");
const manifest=JSON.parse(readFileSync(resolve(root,"docs/assets-manifest.json"),"utf8"));
assert.equal(manifest.schemaVersion,1);assert.equal(manifest.newSpend,0);assert.equal(manifest.newExternalAssetDownloads,0);
assert.equal(new Set(manifest.assets.map(a=>a.id)).size,manifest.assets.length);
assert(manifest.recommendedSpecificResources.length<=3);
for(const a of manifest.assets){
 for(const key of ["id","author","sourceUrl","license","acquisition","modifications","attribution","sectors","status"])assert(a[key],a.id+" missing "+key);
 assert(Array.isArray(a.sectors)&&a.sectors.length);
 if(a.file&&a.status==="local"){
  const file=resolve(root,a.file),bytes=readFileSync(file);
  assert.equal(bytes.length,a.bytes,a.id+" size mismatch");
  assert.equal(createHash("sha256").update(bytes).digest("hex"),a.sha256,a.id+" hash mismatch");
  if(a.file.endsWith(".webp")){
   assert.equal(bytes.toString("ascii",0,4),"RIFF");assert.equal(bytes.toString("ascii",8,12),"WEBP");assert.equal(a.license,"CC0-1.0");
   assert(a.bytes<=180*1024);assert.equal(a.width,1024);assert.equal(a.height,1024);
  }
  if(a.file.endsWith(".glb")){
   assert.equal(bytes.toString("ascii",0,4),"glTF");
   const jsonLen=bytes.readUInt32LE(12),g=JSON.parse(bytes.toString("utf8",20,20+jsonLen));
   const ps=(g.meshes||[]).flatMap(m=>m.primitives),tri=ps.filter(p=>(p.mode??4)===4).reduce((sum,p)=>sum+(p.indices!==undefined?g.accessors[p.indices].count:g.accessors[p.attributes.POSITION].count)/3,0);
   assert.equal(tri,a.triangles);assert.equal(ps.length,a.primitives);assert.equal(g.asset.generator,a.generator);
   assert.deepEqual(g.extensionsUsed||[],a.extensions);assert(!a.extensions.includes("EXT_meshopt_compression"));assert.deepEqual((g.animations||[]).map(x=>x.name),a.animations);
  }
 }else if(a.status==="local-procedural"){
  assert(a.sourceFiles?.length);for(const f of a.sourceFiles)assert(existsSync(resolve(root,f)),a.id+" missing "+f);
 }else if(a.status==="evaluated-not-acquired")assert.equal(a.file,null);
}
console.log("AURORA_LOCAL_ASSET_PROVENANCE_HASH_GLB_FORMAT_AND_NO_NEW_ASSET_PASS");
