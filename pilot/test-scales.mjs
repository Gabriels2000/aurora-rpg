import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {Scene,NullEngine} from "@babylonjs/core";
import {plans,firstStations} from "./src/scales/plans.js";
import {buildScale} from "./src/scales/kit.js";
const faculty=readFileSync("data/faculty.json","utf8"),curriculum=JSON.parse(readFileSync("data/curriculum.json"));
const mystical=curriculum.additionalElectives.find(s=>s.id==="escala_mistica");
assert.deepEqual(mystical.teachers,plans[7].teachers);
assert.equal(mystical.plannedLessonCount,28);
const engine=new NullEngine(),scene=new Scene(engine);
for(const plan of plans){
 for(const teacher of plan.teachers)assert(faculty.includes(teacher),teacher);
 const hall=buildScale(scene,plan);
 assert.equal(hall.stops.length,plan.zones.length);
 if(plan.year===8)assert.equal(hall.seats.length,96);
 if(plan.year===7)assert.equal(hall.stairs.length,2);
 if(plan.year===1){
  assert(hall.detail.furnishings===166);assert(hall.detail.symbols>=26);assert.equal(hall.detail.lightsAdded,0);assert.equal(hall.detail.newFootprints,20);assert.equal(hall.detail.libraryVolumes,200);assert.equal(hall.detail.studyObjects,60);
  assert(scene.meshes.length<=11);assert(scene.meshes.reduce((n,m)=>n+m.getTotalIndices()/3,0)<58000);
  const pendants=scene.getMeshByName("Pingentes de âmbar");assert(pendants);hall.view(true);assert(!pendants.isEnabled());hall.view(false);assert(pendants.isEnabled());
  for(const station of firstStations){
   const node=scene.getMeshByName(station.spell),p=node.position.clone();
   hall.trigger(station.spell,0);hall.update(1600);
   assert(!node.position.equals(p)||node.scaling.x>1||node.rotation.y!==0);
   hall.update(3200);assert(node.position.equalsWithEpsilon(p));
  }
 }
 assert(scene.meshes.every(m=>m.getVerticesData("position").every(Number.isFinite)));
 assert.equal(scene.textures.length,1);const tex=scene.textures[0];assert(tex.name.endsWith("grão artesanal local"));assert.equal(tex.getSize().width,64);
 assert(scene.meshes.every(m=>m.getVerticesData("uv").length===m.getTotalVertices()*2));
 console.log(plan.name,hall.seats.length,scene.meshes.length,scene.meshes.reduce((n,m)=>n+m.getTotalIndices()/3,0));
 hall.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.textures.length,0);
}
scene.dispose();engine.dispose();
