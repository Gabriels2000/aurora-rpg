import {NullEngine,Scene,TransformNode} from "@babylonjs/core";
import {mountYear2Roots} from "./src/year2-herbology-roots-world.js";
import {ROOTS_ACTORS,ROOTS_ANNEX,rootsEligible,rootsView,rootsActors,rootsAction,rootsNote,rootsCoherent,rootsTeachingAllowed,cloneRoots} from "./src/year2-herbology-roots.js";
// Explicit combined-year engine fixture, not a complete player playthrough.
import assert from 'node:assert/strict';
import {buildYear1FullCheckpoint} from './test-year1-full-checkpoint.mjs';
import {narrativeFacts,narrativeProgressCoherent,normalizeNarrativeProgress} from './src/narrative-engine.js';
import {validatePortableJourney} from './src/journey.js';
import {closureYear1Fixture} from './test-year1-closure-integration.mjs';
import {year1DepartureDone} from './src/year1-departure.js';
import {year2OpeningAction,year2OpeningView,YEAR2_OPENING_STEPS} from './src/year2-greenhouse-opening.js';
import {YEAR2_ACADEMIC_ANCHOR,YEAR2_ACADEMIC_CONFIRM,YEAR2_ACADEMIC_SUBJECTS,YEAR2_ACADEMIC_CONFLICTS,YEAR2_ACADEMIC_GRID,YEAR2_EARLIEST_DAY,year2CalendarFacts,year2AcademicEntryEligible,year2AcademicEntryAction,year2AcademicEntryCoherent,validYear2AcademicEntry,cloneYear2AcademicEntry,year2AcademicCalendar} from './src/year2-academic-entry.js';
import {calendarAction,calendarProgressValid,calendarResearchFacts} from './src/lote8-calendar.js';
import {gardenActors,gardenLocation,gardenBlocked} from './src/greenhouse-garden.js';
import {academicPlan,academicBlocked,academicLocation} from './src/academic-sectors.js';
import {academicStateFromSave} from './src/academic-access.js';
import {citizenActors} from './src/school-conversations.js';
import {schoolClock,scheduledTeachingSite} from './src/school-population.js';
let {progress:p,facts:fixtureFacts,baseStory,wallet}=structuredClone(closureYear1Fixture);
let story={...baseStory,narrativeProgress:p},ticks=0;
const f=()=>({...fixtureFacts,...calendarResearchFacts(story,wallet),...year2CalendarFacts(story,wallet),actionDay:story.actionDay,actionBlockIndex:story.actionBlockIndex});
const houses={Aurora:'residence-aurora',Brumafria:'residence-brumafria',Raizalta:'residence-raizalta'};
function tick(){
 const period=story.actionBlockIndex,type=period>=11?'rest':'next-period',r=calendarAction(story,wallet,{type,expectedDay:story.actionDay,expectedPeriod:period,ownBed:true,room:houses[story.selectedHouse],actor:'residence-rest'});
 assert(r.ok,r.message);story={...story,actionDay:r.actionDay,actionBlockIndex:r.actionBlockIndex,actionMinute:r.actionMinute,calendarProgress:r.calendarProgress};ticks++;
 assert(calendarProgressValid(story.calendarProgress,story,wallet));
}
function advance(day,block=0){ while(story.actionDay!==day||story.actionBlockIndex!==block){assert(story.actionDay<=day&&ticks<7000);tick();} }
const teacher=citizenActors([{person:{id:'faculty-lysandra-florent',name:'Lysandra Florent',kind:'teacher'},x:-15,z:-2.1,duty:{activity:'teaching',subject:'Herbologia'},route:{roomId:'greenhouse-1',teachingSubject:'Herbologia'}}])[0];
let meeting=null;for(let day=219;day<=225&&!meeting;day++)for(const block of [2,4,6])if(scheduledTeachingSite(teacher,'garden',schoolClock({actionDay:day,actionBlockIndex:block}),true)){meeting={day,block};break;}
assert(meeting);advance(meeting.day,meeting.block);assert(year1DepartureDone(p,f()));assert(!year2AcademicEntryEligible(p,f()));
const plan=academicPlan('academic-floor-2',academicStateFromSave(story,wallet)),coord=plan.actors.find(a=>a.id===YEAR2_ACADEMIC_ANCHOR.id),roomBlocked=(x,z)=>academicBlocked(plan.id,x,z,plan);
assert.equal(academicLocation(plan.id,coord.x,coord.z,plan).id,YEAR2_ACADEMIC_ANCHOR.location);
function posFor(anchor,blocked,location){
 for(let i=0;i<24;i++){const angle=i*Math.PI/12,d=Math.min(anchor.radius,1.8)*.6,x=anchor.x+Math.cos(angle)*d,z=anchor.z+Math.sin(angle)*d;if(location(x,z)!==location(anchor.x,anchor.z))continue;if(Array.from({length:12},(_,j)=>({x:x+(anchor.x-x)*j/11,z:z+(anchor.z-z)*j/11})).every(q=>!blocked(q.x,q.z)))return {x,y:0,z};}
 throw Error('No free authored approach '+anchor.id);
}
for(const step of YEAR2_OPENING_STEPS){
 const moving=typeof step.actor==='string',actor=moving?teacher:step.room==='garden'?gardenActors.find(a=>a.id===step.actor.id):coord;
 const blocked=step.room==='garden'?gardenBlocked:roomBlocked,where=step.room==='garden'?(x,z)=>gardenLocation(x,z).id:(x,z)=>academicLocation(plan.id,x,z,plan).id,position=posFor(actor,blocked,where);
 const context={actor,room:step.room,location:where(position.x,position.z),position,blocked,confirmed:moving};
 let r=year2OpeningAction(p,f(),context);
 if(step.kind==='commit'||step.kind==='teacher')r=year2OpeningAction(p,f(),{...context,type:'confirm',choice:step.id});
 if(step.kind==='report')r=year2OpeningAction(p,f(),{...context,type:'choose',choice:'compare'});
 assert(r.changed,r.message);p={...p,year2Opening:r.record};story={...story,narrativeProgress:p};
}
assert(year2OpeningView(p,f()).done);assert(year2AcademicEntryEligible(p,f()));const prior=structuredClone(story);
assert.equal(year2AcademicCalendar(p,f()).status,'awaiting-confirmation');
const pos=posFor(coord,roomBlocked,(x,z)=>academicLocation(plan.id,x,z,plan).id),a={actor:coord,room:plan.id,location:YEAR2_ACADEMIC_ANCHOR.location,position:pos,isBlocked:roomBlocked,confirmed:true,expectedDay:f().actionDay,expectedBlock:f().actionBlockIndex};
const action=(type='confirm',choice=YEAR2_ACADEMIC_CONFIRM,extra={},progress=p,facts=f())=>year2AcademicEntryAction(progress,facts,{...a,type,choice,...extra});
assert.equal(action('interact').offer,YEAR2_ACADEMIC_CONFIRM);
for(const bad of [{room:'hall'},{location:'secret-room'},{actor:{...coord,x:coord.x+1}},{position:{x:99,z:99,y:0}},{position:{...pos,y:3}},{isBlocked:()=>true},{isBlocked:()=>{throw Error('blocked');}},{confirmed:false},{expectedDay:story.actionDay-1},{expectedBlock:99}])assert(!action('confirm',YEAR2_ACADEMIC_CONFIRM,bad).changed);
assert(!action('confirm','wrong').changed);assert(!action('confirm',YEAR2_ACADEMIC_CONFIRM,{}, {...p,year1Departure:undefined}).changed);assert(!action('confirm',YEAR2_ACADEMIC_CONFIRM,{}, {...p,year2Opening:{...p.year2Opening,events:p.year2Opening.events.slice(0,6)}}).changed);
assert(!action('confirm',YEAR2_ACADEMIC_CONFIRM,{},p,{...f(),year2CalendarEvidence:null}).changed);
const r=action();assert(r.changed);assert.deepEqual(story,prior);
const receipt=r.record;assert(validYear2AcademicEntry(receipt));assert.equal(receipt.startDay,Math.max(story.actionDay+1,YEAR2_EARLIEST_DAY));assert(!validYear2AcademicEntry({...receipt,startDay:receipt.startDay-1}));assert(!validYear2AcademicEntry({...receipt,permission:'new-wing'}));
p={...p,year2AcademicEntry:receipt};story={...story,narrativeProgress:p};
assert(year2AcademicEntryCoherent(receipt,p,f()));assert.deepEqual(cloneYear2AcademicEntry(JSON.parse(JSON.stringify(receipt)),p,f()),receipt);assert(!action().changed);assert.equal(year2AcademicCalendar(p,f()).status,'awaiting-morning');
assert.deepEqual(story.academicAccess,prior.academicAccess);assert.deepEqual(story.lessonProgress,prior.lessonProgress);assert.deepEqual(p.research,prior.narrativeProgress.research);assert.deepEqual(p.year1Departure,prior.narrativeProgress.year1Departure);assert.deepEqual(p.year2Opening,prior.narrativeProgress.year2Opening);
assert(!year2AcademicEntryCoherent({...receipt,confirmedDay:receipt.confirmedDay-1,confirmedRests:receipt.confirmedRests-1},p,f()));
assert(!year2AcademicEntryCoherent(receipt,p,{...f(),actionDay:receipt.startDay})); // no genuine rests
assert(!year2AcademicEntryCoherent(receipt,p,{...f(),year2CalendarEvidence:{...f().year2CalendarEvidence,originDay:receipt.calendarOriginDay+1,rests:receipt.confirmedRests-1}}));
assert(!year2AcademicEntryCoherent(receipt,{...p,year1Departure:undefined},f()));
// Existing calendar advances normally; neither acknowledgment nor waiting writes a clock.
advance(receipt.startDay,0);const start=year2AcademicCalendar(p,f());assert(start.active&&start.year===2&&start.week===1&&start.semester===1&&start.dayInYear===1);assert.equal(story.actionDay,receipt.startDay);
const delayedProgress={...p,year2AcademicEntry:undefined},delayed=year2AcademicEntryAction(delayedProgress,f(),{...a,type:"confirm",choice:YEAR2_ACADEMIC_CONFIRM,expectedDay:story.actionDay,expectedBlock:story.actionBlockIndex});assert(delayed.changed);assert.equal(delayed.record.startDay,story.actionDay+1);assert(!year2AcademicCalendar({...delayedProgress,year2AcademicEntry:delayed.record},f()).active);
assert.equal(story.calendarProgress.rests,receipt.confirmedRests+receipt.startDay-receipt.confirmedDay);
// Fully engine-authored curriculum plus real calendar and separate entry record:
const full=buildYear1FullCheckpoint(),portableStory={...story,lessonProgress:full.story.lessonProgress,narrativeProgress:p};
delete portableStory.prepared;
const legitimateFacts=narrativeFacts(portableStory,wallet);assert(narrativeProgressCoherent(p,legitimateFacts));
assert.equal(year2AcademicCalendar(p,legitimateFacts).status,'active');
const portable={format:'Aurora.1',records:[{...full.position},portableStory,wallet,{version:1,hp:100,maxHp:100},null]};
assert.deepEqual(validatePortableJourney(structuredClone(portable)),portable);
const corrupted={...p,year2AcademicEntry:{...receipt,startDay:receipt.startDay-1}};
assert(!narrativeProgressCoherent(corrupted,legitimateFacts));assert(!normalizeNarrativeProgress(corrupted,legitimateFacts).year2AcademicEntry);
assert.deepEqual(normalizeNarrativeProgress(corrupted,legitimateFacts).year1Departure,p.year1Departure);

// Switch to the FULL 280-engine-lesson story for all practice actions and
// rederive facts from actual calendar/portable wallet, not synthetic booleans.
story=portableStory;
const actual=()=>narrativeFacts(story,wallet),before=structuredClone(story);
assert(rootsEligible(p,actual()));assert(!rootsEligible({...p,year2AcademicEntry:undefined},actual()));
assert(!rootsEligible({...p,year2AcademicEntry:{...receipt,startDay:receipt.startDay-1}},actual()));
function nextTeaching(){for(let i=0;i<100;i++){if(rootsTeachingAllowed(p,actual(),teacher))return;tick();}throw Error("No authorized Year 2 teaching slot");}
nextTeaching();assert.equal(year2AcademicCalendar(p,actual()).week,1);
const teacherPos={x:teacher.x,y:0,z:teacher.z},t=()=>({actor:teacher,room:"garden",position:teacherPos,blocked:gardenBlocked,confirmed:true});
const at=i=>({actor:ROOTS_ACTORS[i],room:"garden",position:{x:ROOTS_ACTORS[i].x,y:0,z:ROOTS_ACTORS[i].z},blocked:gardenBlocked});
function doIt(context,type="interact",choice=null){const r=rootsAction(p,actual(),{...context,type,choice});if(r.changed){p={...p,year2Roots:r.record};story={...story,narrativeProgress:p};assert(narrativeProgressCoherent(p,actual()));}return r;}
assert(!doIt({...t(),confirmed:false},"confirm","briefing").changed);assert(doIt(t()).offer==="briefing");assert(doIt(t(),"confirm","briefing").changed);
const engine=new NullEngine(),scene=new Scene(engine),root=new TransformNode("garden",scene),world=mountYear2Roots(scene,root,p,actual());assert(world&&world.snapshot().models.length===2&&world.snapshot().triangles===584&&scene.lights.length===0);assert.equal(world.actors.length,2);
for(const a of ROOTS_ACTORS){assert(!gardenBlocked(a.x,a.z));assert.equal(gardenLocation(a.x,a.z).id,ROOTS_ANNEX);}
const comparison=ROOTS_ACTORS[2];for(const a of gardenActors)assert(Math.hypot(comparison.x-a.x,comparison.z-a.z)>comparison.radius+(a.radius??0),a.id+" shadows comparison");
assert.equal(world.snapshot().comparisonMarker,false);

assert(!doIt(at(1)).changed);assert(!doIt({...at(0),position:{x:99,z:99}}).changed);assert(!doIt({...at(0),blocked:()=>true}).changed);
assert(doIt(at(0)).changed);assert(doIt(at(1)).changed);
assert(rootsView(p,actual()).trainingDone&&rootsView(p,actual()).waitingWeek);assert.equal(rootsActors(p,actual()).length,0);assert(!doIt(at(2),"choose","structure").changed);world.refresh(p,actual());assert(!world.snapshot().enabled);
const training=structuredClone(story);const rootsPos={version:1,room:"garden",x:ROOTS_ACTORS[1].x,z:ROOTS_ACTORS[1].z},bundle=()=>({format:"Aurora.1",records:[rootsPos,story,wallet,{version:1,hp:100,maxHp:100},null]});assert.deepEqual(validatePortableJourney(structuredClone(bundle())),bundle());
advance(receipt.startDay+7,0);assert.equal(year2AcademicCalendar(p,actual()).week,2);assert(!rootsView(p,actual()).waitingWeek);world.refresh(p,actual());assert(world.snapshot().enabled&&world.actors.length===1);assert(doIt(at(2)).choices.length===3);assert(!doIt(at(2),"choose","species").changed);assert(doIt(at(2),"choose","structure").changed);
nextTeaching();assert.equal(year2AcademicCalendar(p,actual()).week,2);assert(doIt(t()).offer==="report");assert(doIt(t(),"confirm","report").completed);
assert(rootsView(p,actual()).done);assert(rootsNote(p,actual()));assert.deepEqual(cloneRoots(p.year2Roots,p,actual()),p.year2Roots);assert.deepEqual(normalizeNarrativeProgress(p,actual()).year2Roots,p.year2Roots);assert.deepEqual(validatePortableJourney(structuredClone(bundle())),bundle());
const bad={...p,year2Roots:{...p.year2Roots,events:p.year2Roots.events.map((e,i)=>i===3?{...e,day:training.actionDay}:e)}};assert(!rootsCoherent(bad.year2Roots,bad,actual()));assert(!narrativeProgressCoherent(bad,actual()));assert.equal(normalizeNarrativeProgress(bad,actual()).year2Roots,undefined);
assert.deepEqual(story.lessonProgress,before.lessonProgress);assert.deepEqual(story.academicAccess,before.academicAccess);assert.deepEqual(p.year1Departure,before.narrativeProgress.year1Departure);assert.deepEqual(p.year2Opening,before.narrativeProgress.year2Opening);
world.refresh(p,actual());assert(!world.snapshot().enabled&&world.actors.length===0);world.dispose();root.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.materials.length,0);scene.dispose();engine.dispose();
console.log("YEAR2_ROOTS_REAL_ENTRY_WEEK1_WEEK2_TEACHER_TWO_MODELS_PORTABLE_NO_GRANT_PASS",{trainingDay:training.actionDay,reportDay:story.actionDay});
export const completedRootsPacket=structuredClone(bundle());
