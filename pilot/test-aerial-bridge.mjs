import assert from "node:assert/strict";
import {NullEngine,Scene,VertexBuffer,ArcRotateCamera,Vector3} from "@babylonjs/core";
import {AERIAL_BRIDGES,aerialBridgeById,aerialBridgePlan,canEnterAerialBridge,aerialBridgeBlocked,aerialBridgeStep,aerialBridgeCrossing,aerialBridgeSourceCrossing,canRestoreAerialBridge,aerialEndpointAllowed,makeAerialBridgeSector} from "./src/aerial-bridge.js";
import {BRIDGE_SCENIC_LENGTH,aerialBridgeGeometry,bridgeWorldPoint,BRIDGE_SCENIC_A,BRIDGE_SCENIC_B} from "./src/aerial-bridge-geometry.js";
import {makeCastleExterior} from "./src/castle-exterior.js";
const s={questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],prepared:true,year:1,permissions:["academic-floor-7","academic-floor-8","academic-north-tower","academic-south-tower","academic-clock-tower"],permanentPermissions:["academic-floor-4","academic-floor-6"]};
const id="bridge-messengers-north",b=aerialBridgeById(id);
assert.equal(AERIAL_BRIDGES.length,6);assert.equal(new Set(AERIAL_BRIDGES.map(b=>b.id)).size,6);
assert.equal(AERIAL_BRIDGES.filter(b=>b.status==="physical-kit-ready").length,4);
for(const planned of AERIAL_BRIDGES.slice(4)){assert(!canEnterAerialBridge(planned.id,s));assert.equal(aerialBridgePlan(planned.id,s),null);}
for(const e of AERIAL_BRIDGES.slice(0,4).flatMap(b=>[b.a,b.b]))assert(aerialEndpointAllowed(e,s),JSON.stringify(e));
assert(!AERIAL_BRIDGES[4].b.sector&&!AERIAL_BRIDGES[5].b.sector);
assert(canEnterAerialBridge(id,s));
for(const denied of [{...s,year:8,permissions:[]},{...s,permissions:s.permissions.filter(p=>p!=="academic-north-tower")},{...s,permanentPermissions:[]},{...s,registration:4},{...s,temporaryRestrictions:[id]},{...s,temporaryRestrictions:["messenger-tower"]},{...s,temporaryRestrictions:["academic-north-tower"]}]){
 assert(!canEnterAerialBridge(id,denied));assert(!canRestoreAerialBridge(id,0,0,denied));assert(!aerialBridgeCrossing(id,denied,{x:0,z:0},{x:.2,z:0}));
}
const p=aerialBridgePlan(id,s),half=p.length/2;
assert.equal(p.length,BRIDGE_SCENIC_LENGTH);assert.equal(p.actors.length,2);
for(const [key,dir] of [["a",-1],["b",1]]){
 const entry=b[key],source={x:entry.trigger-entry.normal*.20,z:entry.wallZ},to={x:entry.trigger+entry.normal*.05,z:entry.wallZ};
 const enter=aerialBridgeSourceCrossing(id,key,s,entry.sector,source,to);assert(enter&&enter.sector===id);
 assert(!aerialBridgeBlocked(p,enter.spawn.x,enter.spawn.z));
 assert(!aerialBridgeSourceCrossing(id,key,s,entry.sector,{...source,z:source.z+2},{...to,z:to.z+2}));
 const exit=p.ends.find(e=>e.key!==key),direction=-dir;
 let q={...enter.spawn},steps=0;
 // Continue physically toward the opposite end; no crossing before the
 // actual threshold. This is a simulation of bounded player steps, not
 // evidence of live browser input.
 while((exit.trigger-q.x)*direction>.18&&steps++<100){const next={x:q.x+direction*.18,z:0};assert(aerialBridgeStep(p,q,next));q=next;}
 const cross=aerialBridgeCrossing(id,s,q,{x:q.x+direction*.23,z:0});
 assert(cross&&cross.key!==key);assert.equal(cross.destination,b[cross.key].sector);assert.deepEqual(cross.destinationSpawn,{x:b[cross.key].x,z:b[cross.key].z,y:b[cross.key].height});
 assert(steps>25&&steps<100);
}
assert(!aerialBridgeCrossing(id,s,{x:0,z:0},{x:.25,z:0}));
assert(!aerialBridgeStep(p,{x:-1,z:0},{x:1,z:0}));
for(const z of [-2,-1.2,1.2,2])assert(aerialBridgeBlocked(p,0,z));
assert(!canRestoreAerialBridge(id,half+1,0,s));assert(!canRestoreAerialBridge(id,NaN,0,s));
assert(canRestoreAerialBridge(id,0,0,s));
const a=bridgeWorldPoint(-half,0,0),v=bridgeWorldPoint(half,0,0);
assert(Math.hypot(a.x-BRIDGE_SCENIC_A.x,a.z-BRIDGE_SCENIC_A.z)<.001);assert(Math.hypot(v.x-BRIDGE_SCENIC_B.x,v.z-BRIDGE_SCENIC_B.z)<.001);
const engine=new NullEngine(),scene=new Scene(engine),camera=new ArcRotateCamera("camera",.8,1.15,9,Vector3.Zero(),scene);scene.activeCamera=camera;
const world=makeAerialBridgeSector(scene,id,s);assert.equal(world.stats.batches,1);assert.equal(world.stats.triangles,132);assert.equal(scene.lights.length,0);
const mesh=world.root.getChildMeshes()[0],vertices=mesh.getVerticesData(VertexBuffer.PositionKind);
assert(mesh.isWorldMatrixFrozen&&!mesh.checkCollisions);
assert(vertices.some((v,i)=>i%3===1&&Math.abs(v-1.06)<.001));
assert(vertices.some((v,i)=>i%3===1&&Math.abs(v+1.62)<.001));
const vista=world.root.getChildMeshes()[1];assert(vista&&!vista.checkCollisions&&!vista.isPickable&&vista.material===mesh.material);assert(world.stats.sceneryTriangles>0&&world.stats.totalTriangles<1300&&world.stats.totalBatches===2);assert(mesh.material.diffuseTexture);
scene.render();world.dispose();assert.equal(scene.meshes.length,0);
for(const sector of ["court","garden"]){const ext=makeCastleExterior(scene,{sector});assert.equal(ext.art.aerialBridgeRetained.parts,6);assert.equal(ext.art.aerialBridgeRetained.triangles,48);assert.equal(ext.batches.length,2);ext.dispose();}
scene.dispose();engine.dispose();
console.log("AERIAL_BRIDGE_GUARDED_6_CONNECTION_MANIFEST_4_PHYSICAL_KITS_2_WAY_THRESHOLD_AND_GEOMETRY_PASS");
