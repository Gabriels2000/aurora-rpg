import assert from "node:assert/strict";
import {gardenWalkRoute,gardenSegmentClear} from "./herbology-walk-route.mjs";
import {gardenBlocked} from "./src/greenhouse-garden.js";
import {herbologyLab} from "./test-herbology-practice-fixture.mjs";
import {HERBOLOGY_ADVANCED} from "./src/herbology-advanced-lessons.js";
import {HERBOLOGY_ACTORS as A} from "./src/herbology-practice.js";
const teacher={x:-15,z:-4.67},stuck={x:14.99987179841157,z:-5.181263593655851},legacy={x:15,z:-9.745};
assert(!gardenBlocked(stuck.x,stuck.z));assert(!gardenSegmentClear(stuck,legacy,0),"old path crossed the solid greenhouse rear wall");
assert(gardenBlocked(15,-5.6));const actual=[];
const recover=gardenWalkRoute(stuck,legacy);let old=stuck;for(const [i,p] of recover.entries()){assert(gardenSegmentClear(old,p,i===0?0:.20));assert(gardenSegmentClear(p,p));old=p;}assert.deepEqual(recover.at(-1),legacy);
for(const spec of HERBOLOGY_ADVANCED){
 const targets=["Partial","Full","Partial","Label","Partial","Record"].map(k=>herbologyLab.actors.find(a=>a.id===A[spec.key+k]));targets.push(teacher);
 let from=teacher;for(const target of targets){const route=gardenWalkRoute(from,target);let prev=from;for(const p of route){assert(gardenSegmentClear(prev,p),JSON.stringify({prev,p}));prev=p;}assert.deepEqual(route.at(-1),target);actual.push({id:spec.id,from:[from.x,from.z],to:[target.x,target.z],waypoints:route.map(p=>[p.x,p.z])});from=target;}
}
assert.equal(actual.length,28);
console.log("HERBOLOGY_15_18_28_LEGAL_CLEARANCE_SAFE_WALK_SEGMENTS_PASS",JSON.stringify(actual));
