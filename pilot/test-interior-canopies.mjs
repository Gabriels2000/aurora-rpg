import {galleryCanopy,receptionCanopy} from "./src/interior-canopies.js";
import {WING_LAYOUT,wingRooms} from "./src/reception.js";
import assert from "node:assert/strict";
import {Scene,NullEngine} from "@babylonjs/core";
import {makeHouseResidence,houseResidences} from "./src/house-residence.js";
const engine=new NullEngine(),scene=new Scene(engine);
function verify(before){
 const items=scene.meshes.filter(m=>m.name.includes("cornijas e cobertura"));
 // Residence canopy keeps its lazy build (triangle budget); gallery and
 // reception roofs below are eager so doorway entry never builds geometry.
 assert(items.length===1&&scene.meshes.length===before+1);
 const mesh=items[0];
 assert(mesh.isEnabled()&&!mesh.isPickable&&mesh.getVerticesData("position").every(Number.isFinite));
 return mesh;
}
for(const house of houseResidences)for(const wing of [null,"feminina","masculina"]){
 const model=makeHouseResidence(scene,house.id,wing),n=scene.meshes.length;
 model.updateCanopy(true);const m=verify(n);
 model.updateCanopy(false);assert(!m.isEnabled());
 model.updateCanopy(true);assert.equal(verify(n),m);
 model.dispose();assert.equal(scene.meshes.length,0);
}
const sideRoofs=galleryCanopy(scene,null,WING_LAYOUT,wingRooms,[]);
assert.equal(scene.meshes.length,2,"both wing roofs prebuilt");
for(const x of [-32,32]){
 sideRoofs.update({x,z:-41},true);
 const live=scene.meshes.filter(m=>m.isEnabled());
 assert.equal(live.length,1);assert(live[0].getVerticesData("position").every(Number.isFinite));
}
// Leaving the wing for the central gallery hides the wing roof (exit bug).
sideRoofs.update({x:8,z:-35},true);assert(!scene.meshes.some(m=>m.isEnabled()),"wing roof left hanging over central gallery");
sideRoofs.update({x:32,z:-41},false);assert(!scene.meshes.some(m=>m.isEnabled()));
sideRoofs.dispose();assert.equal(scene.meshes.length,0);
const receptionRoof=receptionCanopy(scene,null);
assert.equal(scene.meshes.length,1,"reception roof prebuilt");
receptionRoof.update({x:0,z:-20},false);assert(!scene.meshes.some(m=>m.isEnabled()));
receptionRoof.update({x:0,z:-20},true);
assert.equal(scene.meshes.filter(m=>m.isEnabled()).length,1);
assert(scene.meshes[0].getVerticesData("position").every(Number.isFinite));
const centralRoof=scene.meshes[0];centralRoof.computeWorldMatrix(true);
assert(centralRoof.getBoundingInfo().boundingBox.minimumWorld.z<=-48.1);
assert(centralRoof.getBoundingInfo().boundingBox.maximumWorld.y<9);
for(const z of [-42,-45,-47.9]){receptionRoof.update({x:0,z},true);assert(receptionRoof.shown,"uncovered central transition");}
receptionRoof.update({x:0,z:-50},true);assert(!receptionRoof.shown,"gallery roof intruded into actual atrium");
// Bounded: no slab inside wing rooms, past the north arch or at the exit.
receptionRoof.update({x:40,z:-35},true);assert(!scene.meshes.some(m=>m.isEnabled()),"reception slab inside wing room");
receptionRoof.update({x:0,z:-20},true);assert.equal(scene.meshes.filter(m=>m.isEnabled()).length,1);
receptionRoof.update({x:0,z:-9},true);assert(!scene.meshes.some(m=>m.isEnabled()),"reception slab left at south exit");
receptionRoof.update({x:0,z:-20},false);assert(!scene.meshes.some(m=>m.isEnabled()));
receptionRoof.dispose();assert.equal(scene.meshes.length,0);
console.log("RESIDENCE_CANOPIES_9_PASS");
scene.dispose();engine.dispose();
