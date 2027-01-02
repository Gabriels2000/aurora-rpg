import assert from "node:assert/strict";
import { NullEngine, Scene, TransformNode } from "@babylonjs/core";
import { ECONOMY_KEY, discoveries, claimDiscovery, readDiscoveryItems, mountHallExploration } from "./src/exploration.js";
import { blocked, stops } from "./src/reception.js";
const map=new Map();
const storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[{id:"field_notebook",name:"Caderno de campo",quantity:1}],custom:"preserved"};
storage.setItem(ECONOMY_KEY,JSON.stringify(wallet));
for(const d of discoveries){
  assert(!blocked(d.x,d.z),"Discovery anchor blocked: "+d.id);
  assert(!stops.some(stop=>Math.hypot(d.x-stop.x,d.z-stop.z)<d.radius),"Actor overlap: "+d.id);
}
assert.equal(claimDiscovery(storage,"unknown").status,"unknown");
assert.equal(claimDiscovery(storage,discoveries[0].id,true).status,"interact-needed");
assert.equal(claimDiscovery(storage,discoveries[1].id).status,"light-needed");
assert.deepEqual(JSON.parse(storage.getItem(ECONOMY_KEY)),wallet);
assert.equal(claimDiscovery(storage,discoveries[0].id).status,"collected");
assert.equal(claimDiscovery(storage,discoveries[0].id).status,"claimed");
assert.equal(claimDiscovery(storage,discoveries[1].id,true).status,"collected");
assert.equal(claimDiscovery(storage,discoveries[1].id,true).status,"claimed");
const after=JSON.parse(storage.getItem(ECONOMY_KEY));
assert.equal(after.inventory.length,3);
for(const key of ["studentCoins","cutsceneCompleted","custom"])assert.equal(after[key],wallet[key]);
assert.deepEqual(readDiscoveryItems(storage).map(d=>d.item.id),discoveries.map(d=>d.item.id));
assert.deepEqual(readDiscoveryItems({getItem:()=>JSON.stringify(after)}),discoveries);
const blockedStorage={getItem:()=>JSON.stringify(wallet),setItem:()=>{throw new Error("quota");}};
assert.equal(claimDiscovery(blockedStorage,discoveries[0].id).status,"unavailable");
assert.equal(claimDiscovery({getItem:()=>null},discoveries[0].id).status,"unavailable");
assert.equal(claimDiscovery({getItem:()=>JSON.stringify({...wallet,cutsceneCompleted:false})},discoveries[0].id).status,"unavailable");

// Babylon's resource lifecycle must work without textures, lights or a GPU.
const engine=new NullEngine(),scene=new Scene(engine),root=new TransformNode("hall",scene);
const initialMeshes=scene.meshes.length, initialMaterials=scene.materials.length;
const exploration=mountHallExploration(scene,root,storage);
assert.equal(exploration.actors.length,2);
assert(exploration.isClaimed(discoveries[0].id));
assert(exploration.isClaimed(discoveries[1].id));
assert(scene.meshes.length>initialMeshes);
assert.equal(scene.lights.length,0);
exploration.dispose();
assert.equal(scene.meshes.length,initialMeshes);
assert.equal(scene.materials.length,initialMaterials);
engine.dispose();
console.log("EXPLORATION_ONE_TIME_REWARD_ANCHORS_AND_DISPOSAL_PASS");
