import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {NullEngine,Scene,TransformNode,Mesh,VertexBuffer} from "@babylonjs/core";
import {SERVICE_STAFF,SERVICE_TEAM_COUNTS,SERVICE_PALETTES,serviceRoutesFor,serviceAssignments,serviceGreeting,serviceTreatment} from "./src/service-staff.js";
import {academicPlan,academicBlocked,academicLocation} from "./src/academic-sectors.js";
import {gardenPlan,gardenBlocked,gardenLocation} from "./src/greenhouse-garden.js";
import {mountSchoolPopulation,createStudentRoster,createFacultyRoster,academicPopulationRoutes,validPopulationRoutes} from "./src/school-population.js";
import {createNpcBodyParts,NPC_ART_BUDGET} from "./src/lote8-npc-art.js";
import {socialActorNearby} from "./src/school-conversations.js";
const faculty=createFacultyRoster(),students=createStudentRoster(),ids=new Set([...faculty,...students].map(p=>p.id)),names=new Set([...faculty,...students].map(p=>p.name));
assert.equal(faculty.length,36);assert.equal(students.length,192);assert.equal(SERVICE_STAFF.length,4);
assert.deepEqual(SERVICE_TEAM_COUNTS,{legacySlots:37,namedAcademicTeam:36,services:4,team:40,students:192,total:232});
const facultyData=JSON.parse(readFileSync(new URL("./data/faculty.json",import.meta.url))),world=JSON.parse(readFileSync(new URL("./data/world.json",import.meta.url)));
assert.equal(facultyData.staffCount,37);assert.equal(facultyData.currentNamedTeamCount,40);assert.equal(facultyData.currentTotalPopulation,232);
assert.equal(world.population.staff,37);assert.equal(world.population.currentNamedStaff,40);assert.equal(world.population.serviceStaff,4);assert.equal(world.population.currentTotal,232);
assert.equal(new Set(SERVICE_STAFF.map(p=>p.id)).size,4);assert(SERVICE_STAFF.every(p=>p.kind==="service"&&!ids.has(p.id)&&!names.has(p.name)));
const e=new NullEngine(),s=new Scene(e),geom=[];
for(const p of SERVICE_STAFF){const parts=createNpcBodyParts(s,p.appearance,SERVICE_PALETTES[p.appearance]),mesh=Mesh.MergeMeshes(parts,true,true);const tri=mesh.getTotalIndices()/3,b=mesh.getBoundingInfo().boundingBox;assert(tri<=NPC_ART_BUDGET.bodyTriangles);assert(b.maximum.y<=2.14&&b.maximum.y>=2.10);assert(mesh.getVerticesData(VertexBuffer.ColorKind).every(Number.isFinite));geom.push({name:p.name,tri});mesh.dispose();}
const base={questStep:6,registration:5,selectedHouse:"Aurora",prepared:true,spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],permissions:["academic-basement"],year:1};
const f2=academicPlan("academic-floor-2",base),bs=academicPlan("academic-basement",base),routeResults=[];
for(const [room,plan,blocked,loc,center,expected] of [
 ["academic-floor-2",f2,(x,z)=>academicBlocked(f2.id,x,z,f2),(x,z)=>academicLocation(f2.id,x,z,f2),{x:-14,y:0,z:-22},2],
 ["academic-basement",bs,(x,z)=>academicBlocked(bs.id,x,z,bs),(x,z)=>academicLocation(bs.id,x,z,bs),{x:12,y:0,z:-9},1],
 ["garden",gardenPlan,gardenBlocked,gardenLocation,{x:5,y:0,z:-1},1]
]){
 const routes=serviceRoutesFor({sector:room,plan,blocked,authorized:true});assert.equal(routes.length,expected);
 assert.equal(serviceRoutesFor({sector:room,plan,blocked,authorized:false}).length,0);
 assert.equal(validPopulationRoutes(routes,blocked).length,expected);
 for(const r of routes){for(let i=0;i<r.waypoints.length;i++){const a=r.waypoints[i],b=r.waypoints[(i+1)%r.waypoints.length];for(let j=0;j<=20;j++){const x=a[0]+(b[0]-a[0])*j/20,z=a[1]+(b[1]-a[1])*j/20;assert(!blocked(x,z));assert.equal(loc(x,z).id,r.roomId);}}}
 const academic=room==="garden"?[]:academicPopulationRoutes(plan,blocked),root=new TransformNode(room,s);let block=0;
 const pop=mountSchoolPopulation(s,root,{area:room==="garden"?"garden":"academic",blocked,routes:academic,serviceRoutes:routes,getClock:()=>({actionDay:2,actionBlockIndex:block}),includeGhost:false,includeFloatingTome:false});
 const seen=new Map();let first=null;
 for(let i=0;i<100;i++){if(i===55)block=1;pop.update(center,i*.05);const snap=pop.snapshot();assert(snap.active.length<=8&&snap.batchMeshes<=13&&snap.activeBatches<=13);assert.equal(snap.faculty,36);assert.equal(snap.serviceStaff,4);assert.equal(snap.team,40);assert(snap.active.every(a=>!blocked(a.x,a.z)));
  for(const a of snap.active.filter(a=>a.kind==="service")){const record=seen.get(a.id)??{routines:new Set(),positions:new Set()};record.routines.add(a.routine);record.positions.add(a.x.toFixed(2)+","+a.z.toFixed(2));seen.set(a.id,record);}
  if(i===50)first=snap.active.filter(a=>a.kind==="service").map(a=>a.id).sort();
 }
 assert.equal(seen.size,expected);assert([...seen.values()].every(r=>r.positions.size>1));assert.deepEqual(pop.snapshot().active.filter(a=>a.kind==="service").map(a=>a.id).sort(),first);
 const service=pop.socialActors().find(a=>a.kind==="service");assert(service&&service.role&&serviceGreeting(service)?.includes(service.label));
 const contact=[{x:service.x+1.1,z:service.z},{x:service.x-1.1,z:service.z},{x:service.x,z:service.z+1.1},{x:service.x,z:service.z-1.1}].find(p=>!blocked(p.x,p.z)&&socialActorNearby([service],p,blocked));assert(contact);
 const actor=pop.engageCitizen(service.personId,contact);assert(actor&&actor.personId===service.personId);pop.update(contact,5.1);assert(pop.snapshot().active.some(a=>a.id===service.personId&&a.routine==="converse"));pop.releaseCitizen();
 const report={room,services:[...seen].map(([id,r])=>({id,routines:[...r.routines],distinctPositions:r.positions.size})),batches:pop.snapshot().batchMeshes,active:pop.snapshot().active.length};
 if(room==="academic-floor-2"){
  const nurse=service.role==="Enfermeira"?service:pop.socialActors().find(a=>a.role==="Enfermeira");assert(nurse);
  const original={hp:47,maxHp:100};const healed=serviceTreatment({actor:nurse,room,vitals:original,authorized:true});assert(healed.ok&&healed.changed);assert.deepEqual(healed.vitals,{hp:100,maxHp:100});assert.deepEqual(original,{hp:47,maxHp:100});
  assert(!serviceTreatment({actor:nurse,room,vitals:healed.vitals,authorized:true}).changed);
  assert(!serviceTreatment({actor:nurse,room:"garden",vitals:original,authorized:true}).ok);
  assert(!serviceTreatment({actor:nurse,room,vitals:original,authorized:false}).ok);
  assert(!serviceTreatment({actor:{...nurse,kind:"teacher"},room,vitals:original,authorized:true}).ok);
 }
 routeResults.push(report);pop.dispose();root.dispose();assert.equal(s.meshes.length,0);assert.equal(s.materials.length,0);assert.equal(s.geometries.length,0);
}
const main=readFileSync(new URL("./src/main.js",import.meta.url),"utf8");assert(main.includes("serviceStaffDialogue(nearbyActor)")&&main.includes("serviceRecoverHP")&&main.includes("garden?.updateServices?.(player.position,now)"));
assert(main.includes('localStorage.setItem("aurora-rpg-vitals-v1",JSON.stringify({version:1,...result.vitals'));assert(main.includes('playerVitals={...result.vitals};updateCornerHud();'));
e.dispose();console.log("SERVICE_STAFF_CANON_FOUR_STABLE_IDENTITIES_ACTUAL_COLLISION_ROUTINES_AND_HP_ONLY_PASS",JSON.stringify({counts:SERVICE_TEAM_COUNTS,geom,routes:routeResults}));
