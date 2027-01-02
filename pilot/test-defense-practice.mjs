import assert from "node:assert/strict";
import {NullEngine,Scene,TransformNode} from "@babylonjs/core";
import {academicPlan,academicBlocked,academicLocation,canAccessAcademicRoom} from "./src/academic-sectors.js";
import {grantAcademicAccess,emptyAcademicAccess,academicStateFromSave} from "./src/academic-access.js";
import {LESSONS,emptyLessonProgress,applyLessonAction,lessonRecord,isValidLessonProgress,normalizeLessonProgress,completedLessons} from "./src/lesson-engine.js";
import {DEFENSE_LESSON_ID,DEFENSE_ACTORS,DEFENSE_PATTERNS,DEFENSE_SECTOR,DEFENSE_ROOM,defensePracticeLayout,applyDefensePracticeAction,defensePracticeAuthorized,defensePracticeView,recoverDefenseTheory} from "./src/defense-practice.js";
import {mountDefensePractice} from "./src/defense-practice-world.js";
import {traceSample} from "./test-lesson-gesture-actions.mjs";
import {validatePortableJourney} from "./src/journey.js";
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true};
const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};let access=emptyAcademicAccess();
for(const [sectorId,actorId] of [["academic-floor-2","academic-info-orientacao_academica"],["academic-floor-4","academic-info-sala_de_magia_i"]]){
 const granted=grantAcademicAccess(access,{...base,prepared:true},{sectorId,actorId});assert(granted.changed);access=granted.progress;
}
const state=academicStateFromSave({...base,academicAccess:access},wallet),plan=academicPlan(DEFENSE_SECTOR,state),layout=defensePracticeLayout(plan);
assert(layout);assert.equal(layout.actors.length,6);assert(!canAccessAcademicRoom(DEFENSE_SECTOR,"arena_de_duelos",state));
const blocked=(x,z)=>academicBlocked(DEFENSE_SECTOR,x,z,plan);
for(const a of layout.actors){assert(!blocked(a.x,a.z),a.id);assert.equal(academicLocation(DEFENSE_SECTOR,a.x,a.z,plan).id,DEFENSE_ROOM);}
assert.equal(defensePracticeLayout(academicPlan("academic-floor-4",state)),null);
const lesson=LESSONS.find(l=>l.id===DEFENSE_LESSON_ID);assert.equal(lesson.stages.length,8);assert.equal(lesson.teacher,"Theron Voss");
let progress=emptyLessonProgress();
const action=(actorId,override={})=>{const actor=layout.actors.find(a=>a.id===actorId);return applyDefensePracticeAction(progress,{registered:true,events:access.events,actorId,room:DEFENSE_SECTOR,position:actor,layout,isBlocked:blocked,...override});};
assert(!action(DEFENSE_ACTORS.demo).changed);
for(let i=0;i<3;i++){const r=applyLessonAction(progress,DEFENSE_LESSON_ID,{type:"continue"});assert(r.ok&&r.changed);progress=r.progress;}
assert.equal(lessonRecord(progress,DEFENSE_LESSON_ID).stage,3);
assert(!applyLessonAction(progress,DEFENSE_LESSON_ID,{type:"select",id:"safe"}).changed);
assert(!action(DEFENSE_ACTORS.demo,{events:[]}).changed);assert(!action(DEFENSE_ACTORS.demo,{room:"hall"}).changed);assert(!action(DEFENSE_ACTORS.demo,{position:{x:0,z:0}}).changed);assert(!action(DEFENSE_ACTORS.demo,{isBlocked:()=>true}).changed);assert(!action(DEFENSE_ACTORS.neutral).changed);
const engine=new NullEngine(),scene=new Scene(engine),parent=new TransformNode("sala-real",scene),world=mountDefensePractice(scene,parent,plan);assert(world);world.refresh(progress);
assert(!world.snapshot().demoVisible&&!world.snapshot().wardProtected&&!world.snapshot().counterDissipated);
let t=0;
function apply(actorId,override={}){const r=action(actorId,override);assert(r.ok&&r.changed,r.message);progress=r.progress;t+=1400;world.applied(r,t);world.update(t+800);assert(isValidLessonProgress(progress)&&defensePracticeAuthorized(progress,access.events));return r;}
apply(DEFENSE_ACTORS.demo);assert(world.snapshot().demoVisible);
assert(!action(DEFENSE_ACTORS.ward).changed);
apply(DEFENSE_ACTORS.cue);
const ward=action(DEFENSE_ACTORS.ward);assert(ward.gestureRequired);assert(!ward.changed);assert(!world.snapshot().wardProtected);
const wrong=action(DEFENSE_ACTORS.ward,{type:"gesture",points:traceSample(DEFENSE_PATTERNS.ward).reverse()});assert(wrong.changed&&!wrong.ok);assert.equal(wrong.record.step,2);assert.equal(wrong.record.mistakes,1);progress=wrong.progress;
assert(!world.snapshot().wardProtected);
progress=normalizeLessonProgress(JSON.parse(JSON.stringify(progress)));assert.equal(progress.defensePractice.mistakes,1);
apply(DEFENSE_ACTORS.ward,{type:"gesture",points:traceSample(DEFENSE_PATTERNS.ward)});assert(world.snapshot().wardProtected);assert.equal(world.snapshot().wardColor,"stable");
let r=applyLessonAction(progress,DEFENSE_LESSON_ID,{type:"select",id:"safe"});assert(r.ok&&r.changed);progress=r.progress;
assert(!applyLessonAction(progress,DEFENSE_LESSON_ID,{type:"select",id:"stabilize"}).changed);
assert(!action(DEFENSE_ACTORS.neutral).changed);
apply(DEFENSE_ACTORS.nextCue);assert(action(DEFENSE_ACTORS.counter).gestureRequired);
apply(DEFENSE_ACTORS.counter,{type:"gesture",points:traceSample(DEFENSE_PATTERNS.counter)});world.update(t+1400);
assert(world.snapshot().counterDissipated);assert(world.snapshot().counterScale<.6);assert(world.snapshot().neutralUnchanged);
r=applyLessonAction(progress,DEFENSE_LESSON_ID,{type:"select",id:"stabilize"});assert(r.ok);progress=r.progress;
for(let i=0;i<2;i++){r=applyLessonAction(progress,DEFENSE_LESSON_ID,{type:"continue"});assert(r.ok);progress=r.progress;}
assert(!applyLessonAction(progress,DEFENSE_LESSON_ID,{type:"select",id:"observe"}).changed);
apply(DEFENSE_ACTORS.demo);assert(defensePracticeView(progress).done);assert.equal(completedLessons(progress).length,0);
r=applyLessonAction(progress,DEFENSE_LESSON_ID,{type:"select",id:"observe"});assert(r.ok&&r.completed);progress=r.progress;
assert.equal(completedLessons(progress).length,1);assert(!action(DEFENSE_ACTORS.demo).changed);
const final=world.snapshot();assert.equal(final.wardColor,"stable");assert.equal(final.counterColor,"stable");assert(final.activeBatches<=10&&final.triangles<5000);assert.equal(scene.lights.length,0);
world.refresh(progress);assert(world.snapshot().wardProtected&&world.snapshot().counterDissipated);
const story={...base,academicAccess:access,lessonProgress:progress},at=layout.actors[0],pos={version:1,room:DEFENSE_SECTOR,x:at.x,z:at.z};
const portable={format:"Aurora.1",records:[pos,story,wallet,{version:1,hp:100,maxHp:100},null]};assert.deepEqual(validatePortableJourney(structuredClone(portable)),portable);
const tampered=structuredClone(portable);delete tampered.records[1].lessonProgress.defensePractice;assert.throws(()=>validatePortableJourney(tampered),/incompatível/);
const grantRemoved=structuredClone(portable);delete grantRemoved.records[1].academicAccess;grantRemoved.records[0]={version:1,room:"court",x:0,z:10};assert.throws(()=>validatePortableJourney(grantRemoved),/incompatível/);
const recovered=recoverDefenseTheory(progress);assert(!recovered.defensePractice);assert.equal(lessonRecord(recovered,DEFENSE_LESSON_ID).stage,3);assert(isValidLessonProgress(recovered));
r=applyLessonAction(progress,"y1_historia_01",{type:"continue"});assert(r.ok);assert.deepEqual(r.progress.defensePractice,progress.defensePractice);
world.dispose();parent.dispose();assert.equal(scene.meshes.length,0);assert(scene.materials.every(m=>!m.name.startsWith("Defesa")));scene.dispose();engine.dispose();
console.log("DEFENSE_PHYSICAL_SIX_STEPS_GUIDED_WARD_COUNTER_RETRY_AUTHORIZED_ROOM_PORTABLE_NO_EARLY_MASTERY_PASS",JSON.stringify({steps:progress.defensePractice.step,mistakes:progress.defensePractice.mistakes,batches:final.activeBatches,triangles:final.triangles}));
