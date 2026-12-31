import assert from "node:assert/strict";
import {NullEngine,Scene,VertexBuffer} from "@babylonjs/core";
import {EXTERIOR_PROFILE,makeCastleExterior,exteriorClearsSight,distantMasonryTint} from "./src/castle-exterior.js";
const engine=new NullEngine(),scene=new Scene(engine);
assert.equal(EXTERIOR_PROFILE.levelCount,8);assert.deepEqual(EXTERIOR_PROFILE.canonicalTowers,["Torre do Relógio","Torre Norte","Torre Sul"]);assert(EXTERIOR_PROFILE.scenicOnly);assert.equal(EXTERIOR_PROFILE.messengerTower.levels,3);assert(EXTERIOR_PROFILE.messengerTower.scenicOnly);assert.equal(EXTERIOR_PROFILE.messengerTower.minY,0);assert(EXTERIOR_PROFILE.messengerTower.x<-27&&EXTERIOR_PROFILE.messengerTower.z<-31);
const court=makeCastleExterior(scene,{sector:"court"}),garden=makeCastleExterior(scene,{sector:"garden"});
const triangles=x=>x.batches.reduce((n,m)=>n+m.getTotalIndices()/3,0);
for(const [model,maxZ] of [[court,-12.2],[garden,-29]]){
 assert.equal(model.batches.length,2);assert(model.bounds.maxZ<maxZ);
 for(const m of model.batches){assert(m.isWorldMatrixFrozen&&m.material.isFrozen&&!m.checkCollisions&&!m.isPickable);assert.equal(m.metadata.levels,8);assert(m.metadata.scenicOnly);}
 assert(exteriorClearsSight({x:0,y:14,z:10},{x:0,y:0,z:-9},model.bounds));
 const inside={x:(model.bounds.minX+model.bounds.maxX)/2,y:10,z:(model.bounds.minZ+model.bounds.maxZ)/2};
 assert(!exteriorClearsSight(inside,{x:0,y:0,z:0},model.bounds));
 model.updateVisibility(inside,{x:0,y:0,z:0});assert(model.batches.every(m=>!m.isVisible));
 model.updateVisibility({x:0,y:14,z:10},{x:0,y:0,z:0});assert(model.batches.every(m=>m.isVisible));
}
assert(court.bounds.maxX-court.bounds.minX>=62);assert(court.bounds.maxY>=32);
assert(triangles(court)<2200);assert(triangles(garden)<triangles(court)*.75);
// Same meshes and materials; the near facade remains original, the garden
// masonry alone receives an authored, bounded depth tint in its vertex data.
const base=[.10,.16,.21],near=distantMasonryTint(base,28,0),far=distantMasonryTint(base,45,21);
assert(far.every((x,i)=>x>near[i]&&x-base[i]<.045));
assert.deepEqual(distantMasonryTint(base,999,999),far);
const closeMasonry=court.batches[0].getVerticesData(VertexBuffer.ColorKind);
const farMasonry=garden.batches[0].getVerticesData(VertexBuffer.ColorKind);
const quantizedDistinct=d=>new Set(Array.from({length:d.length/4},(_,i)=>Array.from(d.slice(i*4,i*4+3)).map(x=>x.toFixed(3)).join(','))).size;
assert(quantizedDistinct(farMasonry)>quantizedDistinct(closeMasonry));
for(const m of [...court.batches,...garden.batches])assert.equal(m.material.maxSimultaneousLights,3);
assert.deepEqual([triangles(court),triangles(garden)],[2184,1587]);
const counts={court:triangles(court),garden:triangles(garden)};
const observers=scene.onBeforeRenderObservable.observers.length;
garden.dispose();assert.equal(scene.onBeforeRenderObservable.observers.filter(o=>!o._willBeUnregistered).length,observers-1);
assert(garden.batches.every(m=>m.isDisposed()));
court.dispose();assert(court.batches.every(m=>m.isDisposed()));scene.dispose();engine.dispose();
console.log("CASTLE_EXTERIOR_8_STOREYS_CANONICAL_TOWERS_LOD_SIGHTLINE_AND_DISPOSAL_PASS",JSON.stringify({...counts,bounds:court.bounds}));
