import assert from "node:assert/strict";
import {NullEngine,Scene} from "@babylonjs/core";
import {mountScenicGround} from "./src/scenic-ground.js";
import {academicPlan,academicSectors} from "./src/academic-sectors.js";
import {gardenPlan} from "./src/greenhouse-garden.js";
import {plan as hallPlan} from "./src/reception.js";
import {ARRIVAL_EXTENSION_BOUNDS} from "./src/arrival-court-plan.js";
import {cloisterPlan} from "./src/cloister-court.js";
import {houseResidences,residencePlan} from "./src/house-residence.js";
import {outdoorDistricts} from "./src/outdoor-districts.js";
import {ceremonyPlan} from "./src/ceremony-room.js";
import {corujalPlan} from "./src/corujal.js";
const engine=new NullEngine(),scene=new Scene(engine),view=mountScenicGround(scene);
const cases=[["court",ARRIVAL_EXTENSION_BOUNDS],["garden",gardenPlan.bounds],["cloister",cloisterPlan.bounds],
 ...outdoorDistricts.map(d=>[d.id,d.plan.bounds]),["hall",hallPlan.bounds,true],["ceremony",ceremonyPlan.bounds,true],
 ["corujal",corujalPlan.bounds,true],...houseResidences.map(h=>[h.id,residencePlan(h.id).bounds,true]),
 ...academicSectors.map(s=>[s.id,academicPlan(s.id).bounds,true])];
let max=0;
for(const [id,bounds,interior] of cases){
 view.set(id,bounds,interior);
 const mesh=scene.meshes[0];
 assert.equal(scene.meshes.length,1);assert.equal(scene.lights.length,0);
 assert(!mesh.isPickable&&!mesh.checkCollisions);
 if(id==="court"){assert(mesh.metadata.courtLandform&&mesh.metadata.trees>=24);assert(mesh.getTotalIndices()/3<2500);const n=mesh.getVerticesData("normal");for(let i=1;i<17*19*3;i+=3)assert(n[i]>.9,"landscape top faces the sky");mesh.setEnabled(false);mesh.visibility=0;view.set(id,bounds,interior);assert(mesh.isEnabled()&&mesh.visibility===1);}
 view.set(id,bounds,interior);assert.equal(scene.meshes[0],mesh);
 const v=mesh.getVerticesData("position");assert(v.every(Number.isFinite));
 for(let i=0;i<v.length;i+=3){
   if(v[i+1]>=0)assert(v[i]<bounds.minX||v[i]>bounds.maxX||v[i+2]<bounds.minZ||v[i+2]>bounds.maxZ,id);
 }
 max=Math.max(max,mesh.getTotalIndices()/3);
}
view.dispose();assert.equal(scene.meshes.length,0);scene.dispose();engine.dispose();
console.log("SCENIC_GROUND_PASS",cases.length,max);
