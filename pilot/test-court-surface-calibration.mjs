import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {Color3} from "@babylonjs/core";
import {COURTYARD_SURFACE_PROFILE,ARRIVAL_SURFACE_PROFILE,calibrateCourtyardSurface,balanceArrivalSurface} from "./src/court-surface-calibration.js";
const sha=b=>createHash("sha256").update(b).digest("hex");
// Certify the exact current embedded source texture bytes and dimensions
// profile separately from the runtime guard. A future source-map change
// requires a new measured calibration instead of silently overbrightening.
const glb=readFileSync(new URL("./public/assets/aurora_academy_courtyard.glb",import.meta.url)),n=glb.readUInt32LE(12);
assert.equal(glb.toString("ascii",0,4),"glTF");
const doc=JSON.parse(glb.toString("utf8",20,20+n)),bin=glb.subarray(20+n+8);
const originalMaterial=(name,p)=>{
 const texture={gammaSpace:true,name:name+" (Base Color)",getSize:()=>({width:p.size,height:p.size}),sentinel:"preserved"};
 return {name,albedoTexture:texture,albedoColor:new Color3(...p.oldGain),emissiveColor:new Color3(...p.oldEmission),roughness:.78,metallic:0};
};
for(const [name,p] of Object.entries(COURTYARD_SURFACE_PROFILE)){
 const mat=doc.materials.find(m=>m.name===name),t=doc.textures[mat.pbrMetallicRoughness.baseColorTexture.index],img=doc.images[t.source??t.extensions.EXT_texture_webp.source],v=doc.bufferViews[img.bufferView];assert.equal(img.mimeType,"image/webp");
 assert.equal(sha(bin.subarray(v.byteOffset??0,(v.byteOffset??0)+v.byteLength)),p.textureSha256,name+" source texture changed; remeasure before calibration");
 const material=originalMaterial(name,p),texture=material.albedoTexture;
 const audit=calibrateCourtyardSurface(material);assert.equal(audit.status,"applied");assert.deepEqual(material.albedoColor.asArray(),p.gain);assert.deepEqual(material.emissiveColor.asArray(),p.emission);
 assert.equal(material.albedoTexture,texture);assert.equal(material.roughness,.78);assert.equal(material.metallic,0);
 const hardware=originalMaterial(name,p);hardware.albedoTexture.gammaSpace=false;hardware.albedoTexture._texture={_gammaSpace:true,_useSRGBBuffer:true};
 assert.equal(calibrateCourtyardSurface(hardware).status,"applied");assert.deepEqual(hardware.albedoColor.asArray(),p.gain);
 // Legitimate night is not counteracted by added emission.
 assert(p.emission.every((v,i)=>v<=p.oldEmission[i]),name);
 for(const altered of [
   {name:"Different map"},
   {gammaSpace:false},
   {getSize:()=>({width:p.size*2,height:p.size})}
 ]){
  const bad=originalMaterial(name,p);Object.assign(bad.albedoTexture,altered);
  assert.equal(calibrateCourtyardSurface(bad).status,"skipped-unverified-texture");
  assert.deepEqual(bad.albedoColor.asArray(),p.oldGain);assert.deepEqual(bad.emissiveColor.asArray(),p.oldEmission);
 }
}
const unaltered=originalMaterial("Academy stone",{size:256,oldGain:[.86,.86,.8],oldEmission:[.055,.06,.05]});
assert.equal(calibrateCourtyardSurface(unaltered),null);assert.deepEqual(unaltered.albedoColor.asArray(),[.86,.86,.8]);
const local=readFileSync(new URL("./public/assets/materials/moss-ground.webp",import.meta.url));assert.equal(sha(local),ARRIVAL_SURFACE_PROFILE.textureSha256);
const grass={albedoColor:Color3.FromHexString("#435b51"),emissiveColor:new Color3(.006,.010,.006),albedoTexture:null};
assert(!balanceArrivalSurface(grass,null));assert(!balanceArrivalSurface(grass,{url:"unrelated.webp",gammaSpace:true}));
const tex={url:"/assets/materials/moss-ground.webp",gammaSpace:true};grass.albedoTexture=tex;
assert(balanceArrivalSurface(grass,tex));assert.deepEqual(grass.albedoColor.asArray(),ARRIVAL_SURFACE_PROFILE.gain);assert.equal(grass.albedoTexture,tex);assert.deepEqual(grass.emissiveColor.asArray(),ARRIVAL_SURFACE_PROFILE.emission);
console.log("COURTYARD_EXACT_TEXTURE_GUARDED_CALIBRATION_NIGHT_AND_LOCAL_TURF_PASS",JSON.stringify({materials:Object.keys(COURTYARD_SURFACE_PROFILE),glbSha:sha(glb),localTextureSha:sha(local)}));
