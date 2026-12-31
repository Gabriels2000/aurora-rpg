import assert from "node:assert/strict";
import {teacherVisibilityRoute} from "./teaching-test-helpers.mjs";
import {astronomyPlan} from "./test-astronomy-fixture.mjs";
import {academicPopulationRoutes,schoolClock} from "./src/school-population.js";
import {academicBlocked} from "./src/academic-sectors.js";
// Actual failed f3b3c0f astronomy-exam return position, not a teleport fixture.
const start={x:2.324870899661391,z:-29.820065088249212};
const blocked=(x,z)=>academicBlocked(astronomyPlan.id,x,z,astronomyPlan),teacher=academicPopulationRoutes(astronomyPlan,blocked).find(r=>r.preferredId==="faculty-isolde-ravenshade");
assert.equal(schoolClock({actionDay:100,actionBlockIndex:6}).subject,"Astronomia");
assert(teacher?.idle);assert(Math.hypot(start.x-teacher.idle.x,start.z-teacher.idle.z)>18);
const route=teacherVisibilityRoute(start,teacher.idle,blocked,2.5);assert(route.length);
let from=start;for(const p of route){const n=Math.ceil(Math.hypot(p.x-from.x,p.z-from.z)/.1);for(let i=0;i<=n;i++)assert(!blocked(from.x+(p.x-from.x)*i/(n||1),from.z+(p.z-from.z)*i/(n||1)));from=p;}
assert(Math.hypot(from.x-teacher.idle.x,from.z-teacher.idle.z)<=2.5);
console.log("TEACHER_CULL_RADIUS_ASTRONOMY_REAL_FAILED_RETURN_POSITION_LEGAL_ROUTE_PASS",{initial:Math.hypot(start.x-teacher.idle.x,start.z-teacher.idle.z),final:from,routeLength:route.length});

// Actual last position in the failed Transfiguration S1 browser report.
// The direct route crosses a bench; a route through the aisle remains legal.
{
 const {academicPlan}=await import("./src/academic-sectors.js");
 const {transfigurationAcademicAccess}=await import("./test-transfiguration-lab-fixture.mjs");
 const plan=academicPlan("academic-floor-4",{version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:102,actionBlockIndex:2,arrivalDayClosed:true,prepared:true,year:1,permissions:transfigurationAcademicAccess().permanent});
 const blocked=(x,z)=>academicBlocked(plan.id,x,z,plan),teacher=academicPopulationRoutes(plan,blocked).find(r=>r.teachingSubject==="Transfiguração");
 const start={x:10.190027257913842,z:-12.500375798829264};
 assert(teacher?.idle);
 const len=Math.ceil(Math.hypot(start.x-teacher.idle.x,start.z-teacher.idle.z)/.1);
 assert(Array.from({length:len+1},(_,i)=>i/len).some(t=>blocked(start.x+(teacher.idle.x-start.x)*t,start.z+(teacher.idle.z-start.z)*t)),"Direct failed route must be obstructed");
 const route=teacherVisibilityRoute(start,teacher.idle,blocked,.9);assert(route.length>=2);
 let from=start;for(const p of route){const n=Math.ceil(Math.hypot(p.x-from.x,p.z-from.z)/.1);for(let i=0;i<=n;i++)assert(!blocked(from.x+(p.x-from.x)*i/(n||1),from.z+(p.z-from.z)*i/(n||1)));from=p;}
 assert(Math.hypot(from.x-teacher.idle.x,from.z-teacher.idle.z)<=.9);
 console.log("TRANSFIG_EXAM_LAST_BENCH_TO_EVELINE_PHYSICAL_ROUTE_PASS",route);
}
