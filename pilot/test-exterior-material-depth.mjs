import assert from "node:assert/strict";
import {NullEngine,Scene,VertexBuffer,MeshBuilder} from "@babylonjs/core";
import {distantMasonryPixels,distantMasonrySample,distantMasonryUV,mapExteriorFinish} from "./src/distant-masonry-atlas.js";
import {gardenPatinaPixels} from "./src/garden-floor-patina.js";
import {makeCloisterCourt} from "./src/cloister-court.js";
import {makeOutdoorDistrict,ARTES_ID,FUNDADORES_ID} from "./src/outdoor-districts.js";
import {makeGreenhouseGarden,gardenPlan} from "./src/greenhouse-garden.js";
const stats=a=>{
 const s=[...a].sort((x,y)=>x-y),quantile=p=>s[Math.floor((s.length-1)*p)];
 return {min:s[0],p10:quantile(.10),p90:quantile(.90),max:s.at(-1),mean:a.reduce((x,y)=>x+y,0)/a.length};
};
const kinds=["neutral","stoneClose","wood","metal","foliage","wall","tower","slate"];
const distribution=Object.fromEntries(kinds.map(kind=>[kind,stats(Array.from({length:4096},(_,i)=>distantMasonrySample(kind,(i%64+.5)/64,(Math.floor(i/64)+.5)/64)))]));
assert.equal(distantMasonryPixels().byteLength,512*512*4);assert.deepEqual(distribution.neutral,{min:255,p10:255,p90:255,max:255,mean:255});
for(const k of kinds.slice(1)){const s=distribution[k];assert(s.p90-s.p10>=16,k+JSON.stringify(s));assert(s.mean>=169&&s.mean<=242);}
for(const kind of kinds)for(const u of [0,.5,1])for(const v of [0,.5,1]){
 const [x,y]=distantMasonryUV(kind,u,v),ix=Math.round(x*512),iy=Math.round(y*512);
 assert(ix>=0&&ix<512&&iy>=0&&iy<512);
 const [a,b]=distantMasonryUV(kind,0,0).map(v=>v*512),[c,d]=distantMasonryUV(kind,1,1).map(v=>v*512);
 const texel=distantMasonryPixels()[(iy*512+ix)*4],expected=kind==="neutral"?255:distantMasonrySample(kind,Math.max(0,Math.min(1,(ix-a)/(c-a))),Math.max(0,Math.min(1,(iy-b)/(d-b))));
 assert.equal(texel,expected,JSON.stringify({kind,u,v,texel,expected}));
}
const T=Math.PI*2,previous=[],current=gardenPatinaPixels().filter((_,i)=>i%4===0);
for(let y=0;y<128;y++)for(let x=0;x<128;x++){
 const u=x/128*T,v=y/128*T;
 previous.push(Math.round(226+18*Math.sin(u*3+v*2)*Math.cos(v*4-u*2)+8*Math.sin(u*17+v*13)*Math.cos(v*19-u*11)+3*Math.sin(u*37-v*29)*Math.cos(u*21+v*31)));
}
const pre=stats(previous),post=stats(current);
assert.equal(gardenPatinaPixels().byteLength,128*128*4);assert(Math.abs(pre.mean-post.mean)<7);assert(post.p90-post.p10>pre.p90-pre.p10);
const engine=new NullEngine(),scene=new Scene(engine),before=JSON.stringify(gardenPlan);
const testBox=MeshBuilder.CreateBox("finish probe",{size:1},scene);
for(const [key,kind] of [["wood","wood"],["gold","metal"],["leaf2","foliage"],["path","stoneClose"],["slate","slate"],["water","neutral"],["paper","neutral"]]){
 mapExteriorFinish(testBox,key);const uv=testBox.getVerticesData(VertexBuffer.UVKind);
 const [loU,loV]=distantMasonryUV(kind,0,0),[hiU,hiV]=distantMasonryUV(kind,1,1);
 for(let i=0;i<uv.length;i+=2)assert(uv[i]>=loU-1e-6&&uv[i]<=hiU+1e-6&&uv[i+1]>=loV-1e-6&&uv[i+1]<=hiV+1e-6);
 // Restoring the normal primitive's original UVs before next sample.
 const temp=MeshBuilder.CreateBox("default UV",{size:1},scene);testBox.setVerticesData(VertexBuffer.UVKind,temp.getVerticesData(VertexBuffer.UVKind));temp.dispose();
}
testBox.dispose();
for(const world of [()=>makeCloisterCourt(scene),()=>makeOutdoorDistrict(scene,ARTES_ID),()=>makeOutdoorDistrict(scene,FUNDADORES_ID)]){
 const d=world(),atlas=d.exterior.batches[0].material.albedoTexture;
 const local=d.root.getChildMeshes().filter(m=>!d.exterior.batches.includes(m));
 assert(local.length>0&&local.every(m=>m.material.albedoTexture===atlas));
 assert.equal(scene.textures.filter(t=>t===atlas).length,1);assert.equal(d.exterior.batches[1].material.albedoTexture.name,"Aurora • vitrais de chumbo e diamantes");
 assert.equal(scene.lights.length,0);
 assert(local.some(m=>m.getVerticesData(VertexBuffer.UVKind).some(u=>u>.50)));
 console.log("SHARED_EXTERIOR_ATLAS",d.stats);
 d.dispose();assert(!scene.textures.includes(atlas));assert.equal(scene.meshes.length,0);
}
const g=makeGreenhouseGarden(scene),texture=g.investigationPatina();
for(const name of ["Musgo","Cantaria","Terra dos vasos","Cedro","Ferro"]){
 const m=g.root.getChildMeshes().find(m=>m.name==="Jardins • "+name);
 assert(m?.material.diffuseTexture===texture,name);
}
for(const position of [{x:0,z:-24},{x:0,z:-52},{x:-24,z:-37},{x:24,z:-37},{x:0,z:-15}]){
 g.updateReserve(position,1000);const opaque=g.root.getChildMeshes().filter(m=>m.name.endsWith("cantaria e plantas"));
 assert(opaque.every(m=>m.material.diffuseTexture===texture));assert(scene.textures.includes(texture));
 assert.equal(scene.textures.filter(t=>t===texture).length,1);
}
assert.equal(JSON.stringify(gardenPlan),before);assert.equal(scene.lights.length,0);g.dispose();assert(!scene.textures.includes(texture));assert.equal(scene.meshes.length,0);
console.log("EXTERIOR_SHARED_TEXTURES_CONTRAST_UV_NUMERICAL_PASS",JSON.stringify({distribution,pre,post}));
scene.dispose();engine.dispose();
