// Explicit structural prerequisite checkpoint, not a browser playthrough.
import assert from "node:assert/strict";
import {buildYear1FullCheckpoint} from "./test-year1-full-checkpoint.mjs";
import {closureYear1Fixture} from "./test-year1-closure-integration.mjs";
import {year2OpeningAction,YEAR2_OPENING_STEPS,year2OpeningView} from "./src/year2-greenhouse-opening.js";
import {YEAR2_ACADEMIC_ANCHOR,YEAR2_ACADEMIC_CONFIRM,year2AcademicEntryAction,year2AcademicCalendar} from "./src/year2-academic-entry.js";
import {narrativeFacts,narrativeProgressCoherent} from "./src/narrative-engine.js";
import {calendarAction,calendarProgressValid} from "./src/lote8-calendar.js";
import {gardenActors,gardenLocation,gardenBlocked} from "./src/greenhouse-garden.js";
import {academicPlan,academicLocation,academicBlocked} from "./src/academic-sectors.js";
import {academicStateFromSave} from "./src/academic-access.js";
import {academicPopulationRoutes,schoolClock,scheduledTeachingSite} from "./src/school-population.js";
import {citizenActors} from "./src/school-conversations.js";
import {validatePortableJourney} from "./src/journey.js";
export function posFor(anchor,blocked,location){
 for(let i=0;i<24;i++){const angle=i*Math.PI/12,d=Math.min(anchor.radius,1.8)*.6,x=anchor.x+Math.cos(angle)*d,z=anchor.z+Math.sin(angle)*d;if(location(x,z)!==location(anchor.x,anchor.z))continue;if(Array.from({length:12},(_,j)=>({x:x+(anchor.x-x)*j/11,z:z+(anchor.z-z)*j/11})).every(q=>!blocked(q.x,q.z)))return {x,y:0,z};}
 throw Error("No authored approach to "+anchor.id);
}
export function calendarUntil(story,wallet,predicate){
 let count=0;while(!predicate(story)){
  assert(++count<3500,"No legitimate academic period found");
  const period=story.actionBlockIndex,r=calendarAction(story,wallet,{type:period>=11?"rest":"next-period",expectedDay:story.actionDay,expectedPeriod:period,ownBed:true,room:"residence-"+story.selectedHouse.toLowerCase(),actor:"residence-rest"});assert(r.ok,r.message);
  story={...story,actionDay:r.actionDay,actionBlockIndex:r.actionBlockIndex,actionMinute:r.actionMinute,calendarProgress:r.calendarProgress};
  assert(calendarProgressValid(story.calendarProgress,story,wallet));
 }
 return {story,count};
}
export function magicaCheckpoint(story,wallet,week){
 const result=calendarUntil(story,wallet,s=>{const f=narrativeFacts(s,wallet),v=year2AcademicCalendar(s.narrativeProgress,f);return v.active&&v.week===week&&v.teachingDay&&v.subject==="Magia"&&schoolClock(s).subject==="Magia";});
 return result;
}
export function buildNebellaCheckpoint(){
 const full=buildYear1FullCheckpoint(),{wallet}=full;
 let p=structuredClone(closureYear1Fixture.progress),story={...full.story,narrativeProgress:p};
 story=calendarUntil(story,wallet,s=>schoolClock(s).subject==="Herbologia").story;
 const f=()=>narrativeFacts(story,wallet);
 const coordPlan=academicPlan("academic-floor-2",academicStateFromSave(story,wallet)),coord=coordPlan.actors.find(a=>a.id===YEAR2_ACADEMIC_ANCHOR.id);
 const cb=(x,z)=>academicBlocked(coordPlan.id,x,z,coordPlan),cl=(x,z)=>academicLocation(coordPlan.id,x,z,coordPlan).id;
 const lysandra=citizenActors([{person:{id:"faculty-lysandra-florent",name:"Lysandra Florent",kind:"teacher"},x:-15,z:-2.1,duty:{activity:"teaching",subject:"Herbologia"},route:{roomId:"greenhouse-1",teachingSubject:"Herbologia"}}])[0];
 assert(scheduledTeachingSite(lysandra,"garden",schoolClock(story),true));
 for(const step of YEAR2_OPENING_STEPS){
  const moving=typeof step.actor==="string",actor=moving?lysandra:step.room==="garden"?gardenActors.find(a=>a.id===step.actor.id):coord;
  const blocked=step.room==="garden"?gardenBlocked:cb,where=step.room==="garden"?(x,z)=>gardenLocation(x,z).id:cl,position=posFor(actor,blocked,where),ctx={actor,room:step.room,location:where(position.x,position.z),position,blocked,confirmed:moving};
  let result=year2OpeningAction(p,f(),ctx);
  if(step.kind==="commit"||step.kind==="teacher")result=year2OpeningAction(p,f(),{...ctx,type:"confirm",choice:step.id});
  if(step.kind==="report")result=year2OpeningAction(p,f(),{...ctx,type:"choose",choice:"compare"});
  assert(result.changed,result.message);p={...p,year2Opening:result.record};story={...story,narrativeProgress:p};
 }
 assert(year2OpeningView(p,f()).done);
 const a={actor:coord,room:coordPlan.id,location:YEAR2_ACADEMIC_ANCHOR.location,position:posFor(coord,cb,cl),isBlocked:cb,confirmed:true,expectedDay:f().actionDay,expectedBlock:f().actionBlockIndex,type:"confirm",choice:YEAR2_ACADEMIC_CONFIRM};
 const entry=year2AcademicEntryAction(p,f(),a);assert(entry.changed,entry.message);p={...p,year2AcademicEntry:entry.record};story={...story,narrativeProgress:p};
 const cp=magicaCheckpoint(story,wallet,1);story=cp.story;
 const plan=academicPlan("academic-floor-4",academicStateFromSave(story,wallet)),blocked=(x,z)=>academicBlocked(plan.id,x,z,plan),loc=(x,z)=>academicLocation(plan.id,x,z,plan).id;
 const route=academicPopulationRoutes(plan,blocked).find(r=>r.roomId==="sala_de_magia_i"&&r.teachingSubject==="Magia");
 assert(route);const teacher=citizenActors([{person:{id:"faculty-celestine-arvand",name:"Celestine Arvand",kind:"teacher"},x:route.idle.x,z:route.idle.z,duty:{activity:"teaching",subject:"Magia"},route}])[0];assert(scheduledTeachingSite(teacher,plan.id,schoolClock(story),true));
 const position={version:1,room:plan.id,...posFor(teacher,blocked,loc)};delete position.y;
 assert(narrativeProgressCoherent(story.narrativeProgress,narrativeFacts(story,wallet)));
 const file={format:"Aurora.1",records:[position,story,wallet,{version:1,hp:100,maxHp:100},null]};assert.deepEqual(validatePortableJourney(structuredClone(file)),file);
 return {story,wallet,position,file,plan};
}
