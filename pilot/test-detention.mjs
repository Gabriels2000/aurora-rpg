import assert from "node:assert/strict";
import {NullEngine,Scene} from "@babylonjs/core";
import {academicSectors,academicPlan,academicBlocked,academicLocation,makeAcademicSector,canRestoreAcademicPosition} from "./src/academic-sectors.js";
import {serviceRoutesFor,serviceAssignments} from "./src/service-staff.js";
import {citizenActors,socialActorNearby} from "./src/school-conversations.js";
import {DETENTION_ROOM,DETENTION_SECTOR,DETENTION_TYPES,DETENTION_SUPERVISOR,DETENTION_SUPERVISOR_POINT,emptyDetention,assignDetentionRecord,detentionAction,detentionSummary,detentionRecordValid,detentionCoherent,detentionTaskActor,restoreDetention,currentDetention} from "./src/detention.js";
import {mountDetentionWorld} from "./src/detention-world.js";
const story={questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,prepared:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,arrivalDayClosed:true},id=DETENTION_SECTOR,p=academicPlan(id,story),blocked=(x,z)=>academicBlocked(id,x,z,p);
assert.equal(academicSectors.reduce((n,s)=>n+s.rooms.length,0),53);
assert(p.rooms.some(r=>r.id===DETENTION_ROOM&&r.minX===-20.4&&r.maxZ===7.75));
assert.equal(p.rooms.find(r=>r.id==="grande_salao_e_refeitorio").z,-37.4);
assert.equal(academicLocation(id,-12,2.9,p).id,DETENTION_ROOM);
const routes=serviceRoutesFor({sector:id,plan:p,blocked,authorized:true,detentionDuty:true});
const route=routes.find(r=>r.detentionSupervisor);assert(route,"caretaker route blocked");
assert.equal(serviceAssignments(routes,{block:5,registered:true}).find(r=>r.route.detentionSupervisor)?.person.id,DETENTION_SUPERVISOR);
const supervisor={id:"school-citizen-"+DETENTION_SUPERVISOR,personId:DETENTION_SUPERVISOR,kind:"service",roomId:DETENTION_ROOM,radius:1.55,...DETENTION_SUPERVISOR_POINT};
const actualShifted=serviceAssignments(routes,{block:0,registered:true}).find(a=>a.route.detentionSupervisor);
const shiftedActor=citizenActors([{...actualShifted,x:-6.453,z:3.700}])[0];
assert.equal(shiftedActor.radius,2.10);assert(socialActorNearby([shiftedActor],{x:-7.911,z:4.352},blocked));
assert.equal(citizenActors([{...actualShifted,route:{...actualShifted.route,detentionSupervisor:false},x:-6.453,z:3.700}])[0].radius,1.55);
const grid=.25,point=({x,z})=>[Math.round(x/grid),Math.round(z/grid)],key=([x,z])=>x+","+z,first=point(p.entry),reachable=new Set([key(first)]),q=[first];
for(let i=0;i<q.length;i++){const [x,z]=q[i];for(const [dx,dz]of [[1,0],[-1,0],[0,1],[0,-1]]){const next=[x+dx,z+dz];if(!reachable.has(key(next))&&!blocked(next[0]*grid,next[1]*grid)&&!blocked((x+dx/2)*grid,(z+dz/2)*grid)){reachable.add(key(next));q.push(next);}}}
const canReach=a=>reachable.has(key(point(a)))&&!blocked(a.x,a.z);
assert(canReach(supervisor));
const act=(record,actor,position=actor)=>detentionAction(record,{actor,position:{...position,y:0},room:id,blocked,registered:true});
const engine=new NullEngine(),scene=new Scene(engine),sector=makeAcademicSector(scene,id,story),world=mountDetentionWorld(scene,sector.root,p);
assert(sector.stats.triangles<25000,"original static sector cap preserved");assert.equal(sector.stats.batches,11);
assert.equal(scene.lights.length,0);
try{
 let progress=emptyDetention();
 for(const [i,d]of DETENTION_TYPES.entries()){
   const offenseId="fixture:offense-"+(i+1),assignment=assignDetentionRecord(progress,{offenseId,house:"Aurora",day:2});
   assert(assignment.changed);progress=assignment.record;
   assert.equal(currentDetention(progress).type,d.id);
   assert.equal(detentionSummary(progress).housePointAdjustment.Aurora,-5*(i+1));
   assert(!assignDetentionRecord(progress,{offenseId,house:"Aurora",day:2}).changed);
   assert(!act(progress,d.steps[0]).changed);
   assert(!act(progress,supervisor,{x:0,z:6}).changed);
   let result=act(progress,supervisor);assert(result.changed);progress=result.record;assert(detentionSummary(progress).serving);
   for(const [j,a]of d.steps.entries()){
     assert(canReach(a),a.id+" blocked or unreachable");
     assert(canRestoreAcademicPosition(id,a.x,a.z,story));
     assert.deepEqual(detentionTaskActor(progress),a);
     assert(!act(progress,a,{x:0,z:6}).changed);
     world.refresh(progress);world.setVisible(true);assert(world.status().activeTarget);
     result=act(progress,a);assert(result.changed,a.id);progress=result.record;
     const restored=restoreDetention(JSON.parse(JSON.stringify(progress)),"Aurora");assert.deepEqual(restored,progress);progress=restored;
     assert.equal(currentDetention(progress).step,j+1);
     if(j===2){const forged=structuredClone(progress);forged.receipts.at(-1).penalty=0;assert(!detentionRecordValid(forged));}
   }
   result=act(progress,supervisor);assert(result.changed);progress=result.record;
   assert(!detentionSummary(progress).serving);assert.equal(detentionSummary(progress).completed,i+1);
   assert.equal(detentionSummary(progress).housePointAdjustment.Aurora,-5*(i+1));world.refresh(progress);
 }
 assert(detentionCoherent(progress,story));assert(!detentionCoherent(progress,{...story,selectedHouse:"Raizalta"}));
 assert(!detentionCoherent(progress,{...story,arrivalDayClosed:false}));
 const caught=assignDetentionRecord(emptyDetention(),{offenseId:"forbidden-library:attempt-1",house:"Aurora",day:2}).record;
 assert(!detentionCoherent(caught,story));assert(detentionCoherent(caught,{...story,narrativeProgress:{forbiddenLibrary:{infraction:1}}}));
 console.log("DETENTION_FIVE_TYPES_30_MANUAL_ACTIONS_PHYSICAL_FLOOD_SAVE_ONCE_PENALTY_PASS",JSON.stringify({rooms:p.rooms.length,triangles:sector.stats.triangles,batches:sector.stats.batches,world:world.status(),ledger:detentionSummary(progress),reachable:reachable.size}));
}finally{world.dispose();sector.dispose();scene.dispose();engine.dispose();}
