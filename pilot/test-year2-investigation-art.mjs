import assert from "node:assert/strict";
import {NullEngine,Scene,TransformNode,FreeCamera,Vector3,HemisphericLight,VertexBuffer} from "@babylonjs/core";
import {createYear2GardenInvestigationArt,YEAR2_GARDEN_VISUAL_POINTS as P} from "./src/year2-investigation-art.js";
import {makeGardenPatina} from "./src/garden-floor-patina.js";
import {gardenBlocked,gardenLocation,greenhousePlanters} from "./src/greenhouse-garden.js";
const e=new NullEngine(),s=new Scene(e),root=new TransformNode("garden",s);
new FreeCamera("camera",new Vector3(16,3,-4),s).setTarget(new Vector3(17,2,-4));new HemisphericLight("existing-light",Vector3.Up(),s);
const tile=makeGardenPatina(s),before={materials:s.materials.length,textures:s.textures.length,lights:s.lights.length};
const art=createYear2GardenInvestigationArt(s,root,{texture:tile});
assert.equal(art.snapshot().active,false);assert(!art.snapshot().meshes.some(m=>m.enabled));
const plant=art.root.getChildMeshes().find(m=>m.name===P.wilted.id),traces=art.root.getChildMeshes().find(m=>m.name===P.traces.id);
assert.equal(art.root.getChildMeshes().length,2);
assert.equal(plant.material,traces.material);assert.equal(plant.material.diffuseTexture,tile);
assert.equal(s.textures.length,before.textures);assert.equal(s.materials.length,before.materials+1);
assert.equal(s.lights.length,before.lights);
assert.equal(gardenLocation(P.wilted.x,P.wilted.z).id,"greenhouse-3");
assert(greenhousePlanters.some(p=>Math.abs(p.x-P.wilted.x)<.62&&Math.abs(p.z-P.wilted.z)<.87));
assert(!gardenBlocked(P.wilted.anchorX,P.wilted.anchorZ));
assert.equal(gardenLocation(P.traces.x,P.traces.z).id,"garden-canopy-walk");
assert(!gardenBlocked(P.traces.anchorX,P.traces.anchorZ));
for(const mesh of [plant,traces]){
 assert(!mesh.isPickable);assert(!mesh.checkCollisions);
 assert(mesh.isVerticesDataPresent(VertexBuffer.ColorKind));assert(mesh.isVerticesDataPresent(VertexBuffer.UVKind));
 assert(mesh.getVerticesData(VertexBuffer.NormalKind).every(Number.isFinite));
 assert(mesh.getVerticesData(VertexBuffer.NormalKind).some(x=>Math.abs(x)>.5));
 console.log(mesh.name,mesh.getTotalIndices()/3);assert(mesh.getTotalIndices()/3<=600);
}
const pos=(p)=>({x:p.anchorX,z:p.anchorZ});
for(const state of [{},{investigationActive:true},{gardenActive:true},{investigationActive:1,gardenActive:true}]){
 art.update(pos(P.wilted),state);
 assert(!art.snapshot().meshes.some(m=>m.enabled));
}
const enabled={investigationActive:true,gardenActive:true};
art.update(pos(P.wilted),enabled);s.render();assert.deepEqual(art.snapshot().meshes.map(m=>m.enabled),[true,false]);
art.update(pos(P.traces),enabled);s.render();assert.deepEqual(art.snapshot().meshes.map(m=>m.enabled),[false,true]);
art.update({x:0,z:0},enabled);assert(!art.snapshot().meshes.some(m=>m.enabled));
root.setEnabled(false);art.update(pos(P.traces),enabled);assert.equal(art.snapshot().active,false);
root.setEnabled(true);art.update(pos(P.traces),enabled);assert(traces.isEnabled());
art.update(pos(P.traces),{...enabled,investigationActive:false});assert(!traces.isEnabled());
console.log("YEAR2_INVESTIGATION_VISUALS_PASS",art.snapshot());
art.dispose();art.dispose();assert.equal(s.textures.length,before.textures);assert.equal(s.materials.length,before.materials);assert.equal(s.lights.length,before.lights);
const standalone=createYear2GardenInvestigationArt(s,root);assert.equal(standalone.snapshot().additionalTextures,1);standalone.dispose();assert.equal(s.textures.length,before.textures);
s.dispose();e.dispose();
