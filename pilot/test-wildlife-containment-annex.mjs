import assert from "node:assert/strict";
import {NullEngine,Scene,VertexBuffer} from "@babylonjs/core";
import {annexUV,annexAtlasBytes} from "./src/annex-surface-paint.js";
import {annexes,annexById,annexBlocked,annexLocation,makeWildlifeAnnex,WILDLIFE_ID,CONTAINMENT_ID} from "./src/wildlife-containment-annex.js";
const atlas=annexAtlasBytes(),pixel=(k,u,v)=>{const q=annexUV(k,u,v);return atlas[(Math.floor(q[1]*256)*512+Math.floor(q[0]*512))*4]};
assert.equal(pixel("neutral",.5,.5),255);
for(const k of ["leaf","petal"])assert(new Set(Array.from({length:21},(_,i)=>pixel(k,i/20,.45))).size>10,"Botanical atlas must retain visibly varying pigment");
const engine=new NullEngine();
for(const a of annexes){
  const scene=new Scene(engine),baseline={meshes:scene.meshes.length,materials:scene.materials.length,lights:scene.lights.length,textures:scene.textures.length};
  assert(annexById(a.id)===a);
  // The approach is accessible, the full-width sealed gate cannot be
  // bypassed through the side banks, and the unlocked bridge is continuous.
  assert(!annexBlocked(a.id,a.entry.x,a.entry.z,false));
  for(let x=-5;x<=5;x+=.10)assert(annexBlocked(a.id,x,a.bridgeLength,false),"sealed gate bypass");
  for(let z=a.bridgeLength+2;z>=-30;z-=.12)assert(!annexBlocked(a.id,0,z,true),a.id+" center route "+z);
  for(let z=.5;z<a.bridgeLength-.5;z+=.2){
   assert(!annexBlocked(a.id,1.4,z,true));assert(!annexBlocked(a.id,-1.4,z,true));
   assert(annexBlocked(a.id,2.28,z,true));assert(annexBlocked(a.id,-2.28,z,true));
   assert.equal(annexLocation(a.id,0,z).id,a.id+"-bridge");
  }
  for(const f of a.fixtures)assert(annexBlocked(a.id,f.x,f.z,true),f.id);
  for(const r of a.rooms)assert.equal(annexLocation(a.id,0,r.z).id,r.id);
  assert(annexBlocked(a.id,NaN,0,true));
  const sealed=makeWildlifeAnnex(scene,a.id),lockedTriangles=sealed.stats.triangles;
  assert(sealed.stats.triangles<=12000);assert(sealed.stats.groups<=10);assert.deepEqual(sealed.stats.paintedAtlas,[512,256]);
  const painted=sealed.root.getChildMeshes().find(m=>m.name.endsWith("-paint-batch"));assert(painted.material.diffuseTexture);const tex=painted.material.diffuseTexture;assert.deepEqual([tex.getSize().width,tex.getSize().height],[512,256]);
  assert.equal(sealed.stats.newLights,0);assert.equal(scene.lights.length,baseline.lights);
  assert.equal(sealed.stats.moving,a.id===WILDLIFE_ID?5:8);
  const moving=sealed.root.getChildTransformNodes(true).filter(n=>/-flight-|-botanical-|-ground-/.test(n.name));
  const before=moving.map(n=>[n.position.asArray(),n.rotation.asArray()]);
  const glow=sealed.root.getChildMeshes().find(m=>m.name.endsWith("-emissive-batch")),positions=()=>Array.from(glow.getVerticesData(VertexBuffer.PositionKind));
  if(a.id===CONTAINMENT_ID){const plants=sealed.root.getChildMeshes().filter(m=>m.name.includes("-botanical-"));assert.equal(plants.length,8);assert(plants.every(m=>m.material===painted.material&&m.getVerticesData(VertexBuffer.UVKind).some((x,i)=>i%2===0&&x>=48/512&&x<=119/512)),"All moving specimens use the actual botanical atlas");}
  const original=positions();assert.equal(sealed.stats.pollen,a.id===WILDLIFE_ID?0:32);
  sealed.animate(2.1,null,true);assert.deepEqual(positions(),original);
  assert.deepEqual(moving.map(n=>[n.position.asArray(),n.rotation.asArray()]),before);
  sealed.animate(2.1,{x:999,z:999});assert.deepEqual(positions(),original);
  sealed.animate(2.2);
  if(a.id===CONTAINMENT_ID){
   const animated=positions();assert.notDeepEqual(animated,original,"pollen actually changes the existing mesh vertices");
   sealed.animate(2.21);assert.deepEqual(positions(),animated,"bounded 10 Hz upload");
   sealed.animate(4,null,true);assert.deepEqual(positions(),animated,"reduced motion");
  }else assert.deepEqual(positions(),original,"reserve lamps are static");
  assert(moving.every((n,i)=>JSON.stringify([n.position.asArray(),n.rotation.asArray()])!==JSON.stringify(before[i])));
  sealed.dispose();
  assert.equal(scene.meshes.length,baseline.meshes);assert.equal(scene.textures.length,baseline.textures);
  const opened=makeWildlifeAnnex(scene,a.id,{authorized:true});
  assert(opened.stats.triangles<lockedTriangles,"opening removes the actual barrier");
  opened.dispose();assert.equal(scene.meshes.length,baseline.meshes);assert.equal(scene.textures.length,baseline.textures);assert.equal(scene.lights.length,baseline.lights);
  console.log("ANNEX_PHYSICAL_GEOMETRY_PASS",a.id,lockedTriangles,opened.stats.groups,opened.stats.moving);
  scene.dispose();
}
assert(annexBlocked("unknown-sector",0,0,true));
engine.dispose();
