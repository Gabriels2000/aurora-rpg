import {NullEngine,Scene,TransformNode} from "@babylonjs/core";
import {NEBELLA_SPEC,NEBELLA_STATION,NEBELLA_LESSONS,nebellaView,nebellaAction,nebellaCoherent,validNebellaShape,cloneNebella,mountNebellaModel} from "./src/year2-nebella.js";
import {readFileSync} from "node:fs";
// Integration through genuine exam-engine records + explicit full-year fixture.
// Static world layout and canonical actor API are tested; no browser claim.
import assert from 'node:assert/strict';
import {closureYear1Fixture} from './test-year1-closure-integration.mjs';
import {year1DepartureDone,year1Report} from './src/year1-departure.js';
import {validYear2Opening,year2OpeningView,year2OpeningCoherent,year2OpeningAction,year2OpeningNote,cloneYear2Opening,YEAR2_OPENING_STEPS} from './src/year2-greenhouse-opening.js';
import {gardenActors,gardenLocation,gardenBlocked} from './src/greenhouse-garden.js';
import {academicPlan,academicBlocked,academicLocation} from './src/academic-sectors.js';
import {academicStateFromSave} from './src/academic-access.js';
import {citizenActors} from './src/school-conversations.js';
import {schoolClock,scheduledTeachingSite} from './src/school-population.js';
import {narrativeProgressCoherent,normalizeNarrativeProgress,narrativeView} from './src/narrative-engine.js';
let {progress:p,facts:f,baseStory,wallet}=structuredClone(closureYear1Fixture);
assert(year1DepartureDone(p,f));assert(year2OpeningView(p,f).eligible);
const state=academicStateFromSave(baseStory,wallet),plan=academicPlan('academic-floor-2',state);
const coord=plan.actors.find(a=>a.id==='academic-info-coordenacao_academica');
assert(coord);assert.equal(academicLocation('academic-floor-2',coord.x,coord.z,plan).id,'coordenacao_academica');
const teacher=citizenActors([{person:{id:'faculty-lysandra-florent',name:'Lysandra Florent',kind:'teacher'},x:-15,z:-2.1,duty:{activity:'teaching',subject:'Herbologia'},route:{roomId:'greenhouse-1',teachingSubject:'Herbologia'}}])[0];
let schedule=null;for(let day=219;day<=225&&!schedule;day++)for(const block of [2,4,6])if(scheduledTeachingSite(teacher,'garden',schoolClock({actionDay:day,actionBlockIndex:block}),true)){schedule={day,block};break;}
assert(schedule);f={...f,actionDay:schedule.day};
assert(!year2OpeningView({...p,year1Departure:undefined},f).eligible);
assert(!year2OpeningView({...p,semesterMagicExamS2:undefined},f).eligible);
assert(!validYear2Opening({version:1,events:Array(7),approach:'compare'}));
function posFor(anchor,blocked,location){
 for(let i=0;i<24;i++){
  const ang=i*Math.PI/12,dist=Math.min(anchor.radius,1.8)*.6,x=anchor.x+Math.cos(ang)*dist,z=anchor.z+Math.sin(ang)*dist;
  if(location(x,z)!==location(anchor.x,anchor.z))continue;
  if(Array.from({length:12},(_,j)=>({x:x+(anchor.x-x)*j/11,z:z+(anchor.z-z)*j/11})).every(q=>!blocked(q.x,q.z)))return {x,y:0,z};
 }
 throw new Error('No physical approach to '+anchor.id);
}
const prior=JSON.parse(JSON.stringify(p)),change=(context,type='interact',choice=null,extra={})=>year2OpeningAction(p,f,{...context,type,choice,...extra});
let steps=0;
for(const s of YEAR2_OPENING_STEPS){
 const moving=typeof s.actor==='string',actor=moving?teacher:s.room==='garden'?gardenActors.find(a=>a.id===s.actor.id):coord;
 assert(actor);const blocked=s.room==='garden'?gardenBlocked:(x,z)=>academicBlocked(s.room,x,z,plan),location=s.room==='garden'?(x,z)=>gardenLocation(x,z).id:(x,z)=>academicLocation(s.room,x,z,plan).id;
 assert.equal(location(actor.x,actor.z),s.location);
 const position=posFor(actor,blocked,location),context={actor,room:s.room,location:location(position.x,position.z),position,blocked,confirmed:moving};
 assert.equal(change(context,'interact',null,{room:'hall'}).changed,false);
 assert.equal(change(context,'interact',null,{position:{x:99,y:0,z:99}}).changed,false);
 assert.equal(change(context,'interact',null,{blocked:()=>true}).changed,false);
 if(moving)assert.equal(change(context,'interact',null,{confirmed:false}).changed,false);
 let r=change(context);
 if(s.kind==='commit'||s.kind==='teacher'){assert.equal(r.offer,s.id);assert(!r.changed);assert(!change(context,'confirm','bad').changed);r=change(context,'confirm',s.id);}
 if(s.kind==='report'){assert(r.choices?.length===3);assert(!change(context,'choose','claim').changed);r=change(context,'choose','compare');}
 assert(r.changed,s.id+': '+r.message);p={...p,year2Opening:r.record};steps++;
 assert.equal(year2OpeningView(p,f).count,steps);assert(narrativeProgressCoherent(p,f));
 assert.deepEqual(normalizeNarrativeProgress(JSON.parse(JSON.stringify(p)),f).year2Opening,p.year2Opening);
 assert(!change(context).changed);
}
assert.equal(steps,7);assert(year2OpeningView(p,f).done);assert(year2OpeningNote(p,f));assert(year1DepartureDone(p,f));assert.equal(year1Report(p,f).exams,20);
assert.deepEqual(p.research,prior.research);
assert.deepEqual(p.year1Departure,prior.year1Departure);
assert(!Object.hasOwn(p.year2Opening,'seal'));assert(!Object.hasOwn(p.year2Opening,'permission'));
assert.equal(narrativeView(p,f).year2Opening.done,true);
assert(!year2OpeningCoherent(p.year2Opening,p,{...f,actionDay:218}));
assert(!cloneYear2Opening(p.year2Opening,{...p,year1Departure:undefined},f));
assert(!normalizeNarrativeProgress({...p,year1Departure:undefined},f).year2Opening);
console.log('YEAR2_GREENHOUSE_OPENING_SEVEN_REAL_LAYOUT_ANCHORS_TEACHER_SCOPE_NO_SEAL_SAVED_PASS',schedule);

// The enrollment adapter is intentionally a test double: the production
// baseline has no verified Year 2 matriculation yet. Without it the module
// must refuse every action, even after the seven real opening anchors.
const catalog=JSON.parse(readFileSync(new URL("../docs/planning/curriculum-eight-years.json",import.meta.url))),magic=catalog.years.find(y=>y.year===2).subjects.find(x=>x.subjectId==="magia");
assert.equal(magic.competencies[0].id,NEBELLA_SPEC.id);assert.deepEqual(magic.lessonPlan.slice(0,2).map(l=>l.id),NEBELLA_LESSONS);
const enrolledDay=f.actionDay;
const verify=(p,f)=>({year:2,week:Math.floor((f.actionDay-enrolledDay)/7)+1,enrolledDay});
assert(!nebellaView(undefined,p,f).eligible);assert(!nebellaView(undefined,{...p,year2Opening:undefined},f,verify).eligible);
assert(!nebellaView(undefined,p,f,()=>({year:1,week:1,enrolledDay})).eligible);assert(!nebellaView(undefined,p,f,()=>({year:2,week:1,enrolledDay:enrolledDay-1})).eligible);
const magicPlan=academicPlan("academic-floor-4",state),blocked=(x,z)=>academicBlocked("academic-floor-4",x,z,magicPlan),loc=(x,z)=>academicLocation("academic-floor-4",x,z,magicPlan).id;
const stationPos=posFor(NEBELLA_STATION,blocked,loc);assert.equal(loc(stationPos.x,stationPos.z),NEBELLA_STATION.roomId);
const professor=magicPlan.rooms?.find(r=>r.id==="sala_de_magia_i");
const facultyRoutes=(await import("./src/school-population.js")).academicPopulationRoutes(magicPlan,blocked);
const route=facultyRoutes.find(r=>r.roomId==="sala_de_magia_i"&&r.teachingSubject==="Magia");assert(route);
const celestine=citizenActors([{person:{id:"faculty-celestine-arvand",name:"Celestine Arvand",kind:"teacher"},x:route.idle.x,z:route.idle.z,duty:{activity:"teaching",subject:"Magia"},route}])[0];
const ctxTeacher={actor:celestine,room:"academic-floor-4",location:loc(celestine.x,celestine.z),position:posFor(celestine,blocked,loc),confirmed:true,isBlocked:blocked};assert.equal(ctxTeacher.location,"sala_de_magia_i");
const ctxStation={actor:NEBELLA_STATION,room:"academic-floor-4",location:NEBELLA_STATION.roomId,position:stationPos,isBlocked:blocked,supervised:true};
const engine=new NullEngine(),scene=new Scene(engine),root=new TransformNode("nebella-test",scene),model=mountNebellaModel(scene,root);
const firstBudget=model.status();assert(firstBudget.triangles<=300&&firstBudget.batches===4);assert.equal(scene.lights.length,0);
let r,time=100,visuals=[];
const action=(a,ver=verify)=>nebellaAction(r,p,f,ver,a);
assert(!nebellaAction(r,p,f,undefined,{...ctxTeacher,type:"confirm"}).changed);
for(const s of NEBELLA_SPEC.steps){
 if(s.week===2&&f.actionDay<enrolledDay+7){assert(nebellaView(r,p,f,verify).awaitingWeek);assert(!action({...ctxStation,type:"gesture"}).changed);f={...f,actionDay:enrolledDay+7};}
 assert.equal(nebellaView(r,p,f,verify).next.id,s.id);
 let result;
 if(s.kind==="teacher"){
  assert(!action({...ctxTeacher,confirmed:false,type:"confirm"}).changed);
  assert(!action({...ctxTeacher,position:{x:99,y:0,z:99},type:"confirm"}).changed);
  if(s.id!=="begin"){const bad=action({...ctxTeacher,type:"explain",choice:"all"});assert(bad.changed&&!bad.ok);assert.deepEqual(bad.choices.map(c=>c.id),["local","all","door"],"Incorrect explanation must keep all retry choices");assert.equal(bad.record.events.length,r.events.length);r=bad.record;result=action({...ctxTeacher,type:"explain",choice:"local"});}
  else result=action({...ctxTeacher,type:"confirm"});
 }else{
  assert(!action({...ctxStation,type:"interact",supervised:false}).changed);assert(!action({...ctxStation,type:"interact",isBlocked:()=>true}).changed);
  const offer=action({...ctxStation,type:"interact"}),pattern=offer.pattern;
  let trace;
  if(s.kind==="gesture"){const points=pattern.points;trace=points.flatMap((a,i)=>i===points.length-1?[a]:Array.from({length:10},(_,j)=>a.map((v,k)=>v+(points[i+1][k]-v)*j/10)));const bad=action({...ctxStation,type:"gesture",section:s.section,points:[...trace].reverse()});assert(bad.changed&&!bad.ok);assert.equal(bad.record.events.length,r.events.length);r=bad.record;}
  const args={...ctxStation,type:s.kind==="observe"?"demo":"gesture",section:s.section,points:trace};
  assert(!action({...args,section:(s.section+1)%3}).prepared);
  const prepare=action(args);assert(prepare.prepared&&!prepare.changed);assert(!action({...ctxStation,type:"observe-response",receipt:prepare.token}).changed);
  assert(model.begin(prepare.token,time));assert(!model.begin(prepare.token,time));assert(!model.update(time+500));assert.equal(model.status().visible.filter(Boolean).length,3);
  const receipt=model.update(time+1300);assert(receipt);const after=model.status();assert(!after.visible[s.section]);assert.equal(after.visible.filter(Boolean).length,2);visuals.push({section:s.section,budget:after});
  result=action({...ctxStation,type:"observe-response",receipt});assert(result.changed);assert(!action({...ctxStation,type:"observe-response",receipt}).changed);time+=2000;
 }
 assert(result.ok&&result.changed,result.message);r=result.record;assert(nebellaCoherent(r,p,f,verify));assert.deepEqual(cloneNebella(JSON.parse(JSON.stringify(r)),p,f,verify),r);
 if(s.id==="guided-review"){assert.deepEqual(nebellaView(r,p,f,verify).lessonsCompleted,[NEBELLA_LESSONS[0]]);assert(!nebellaView(r,p,f,verify).mastered);}
}
assert(nebellaView(r,p,f,verify).mastered);assert.equal(nebellaView(r,p,f,verify).lessonsCompleted.length,2);assert.equal(visuals.length,4);
assert(!nebellaCoherent(r,p,f,undefined));assert(!nebellaCoherent(r,{...p,year2Opening:undefined},f,verify));assert(!validNebellaShape({...r,events:r.events.slice().reverse()}));assert(!nebellaCoherent({...r,events:r.events.map(e=>({...e,week:32}))},p,f,verify));
model.dispose();root.dispose();assert.equal(scene.meshes.length,0);scene.dispose();engine.dispose();
console.log("NEBELLA_SECA_YEAR2_ISOLATED_TWO_LESSONS_REAL_LOCAL_MIST_RECEIPTS_GATES_PASS",JSON.stringify({steps:r.events.length,mistakes:r.mistakes,visuals,geometry:firstBudget}));
