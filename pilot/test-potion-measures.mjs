import assert from "node:assert/strict";
import {NullEngine,Scene,TransformNode} from "@babylonjs/core";
import {LESSONS,applyLessonAction,lessonRecord,lessonPhysicalRequirement,emptyLessonProgress,isValidLessonProgress,normalizeLessonProgress} from "./src/lesson-engine.js";
import {academicPlan,academicBlocked} from "./src/academic-sectors.js";
import {academicStateFromSave} from "./src/academic-access.js";
import {POTION_ACTORS,POTION_MEASURES_ID,POTION_LESSON_ID,POTION_MEASURE_ACTIONS,POTION_SECTOR,potionLabLayout,potionPracticeView,activePotionPracticeView,applyPotionLabAction,potionPracticeAuthorized} from "./src/potion-lab.js";
import {verifiedPotionCheckpoint,potionAcademicAccess} from "./test-potion-lab-fixture.mjs";
import {mountPotionLab} from "./src/potion-lab-world.js";
import {validatePortableJourney} from "./src/journey.js";
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,academicAccess:potionAcademicAccess};
const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};
const plan=academicPlan(POTION_SECTOR,academicStateFromSave(base,wallet)),layout=potionLabLayout(plan);
const blocked=(x,z)=>academicBlocked(POTION_SECTOR,x,z,plan);
let p=verifiedPotionCheckpoint();
function advance(id,end){
 const l=LESSONS.find(l=>l.id===id),r=lessonRecord(p,id);
 for(const s of l.stages.slice(r.stage,end))for(const id2 of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const res=applyLessonAction(p,id,{type:s.type==="dialogue"?"continue":"select",id:id2});assert(res.ok);p=res.progress;}
}
assert(!potionPracticeView(p,POTION_MEASURES_ID).ready);
advance(POTION_LESSON_ID,8);advance(POTION_MEASURES_ID,7);
assert(lessonPhysicalRequirement(p,POTION_MEASURES_ID));assert.equal(activePotionPracticeView(p).lesson,POTION_MEASURES_ID);
assert(!applyLessonAction(p,POTION_MEASURES_ID,{type:"select",id:"stop"}).changed);
const engine=new NullEngine(),scene=new Scene(engine),parent=new TransformNode("test",scene),world=mountPotionLab(scene,parent,plan);world.refresh(p);
assert.equal(world.snapshot().measure.marks,0);const action=(actorId,override={})=>applyPotionLabAction(p,{registered:true,events:potionAcademicAccess.events,actorId,room:POTION_SECTOR,position:layout.actors.find(a=>a.id===actorId),layout,isBlocked:blocked,...override});
assert(!action(POTION_ACTORS.pot).changed);assert(!action(POTION_ACTORS.card,{events:[]}).changed);assert(!action(POTION_ACTORS.card,{position:{x:0,z:0}}).changed);
let prev=world.snapshot().measure.pointerX;
for(const [n,actorId] of POTION_MEASURE_ACTIONS.entries()){
 const r=action(actorId);assert(r.ok&&r.changed,r.message);p=r.progress;world.applied(r,null,n*1000);
 assert(isValidLessonProgress(p)&&potionPracticeAuthorized(p,potionAcademicAccess.events));assert.equal(lessonRecord(p,POTION_MEASURES_ID).stage,7);
 const state=world.snapshot();assert.equal(state.step,n+1);assert(state.triangles<3000);assert(state.activeBatches<=12);assert.equal(scene.lights.length,0);
 if(actorId===POTION_ACTORS.pot&&n<12)assert(state.measure.pointerX>prev,"physical indicator moves on each adjustment");
 if(n===4||n===9)assert(!action(POTION_ACTORS.pot).changed,"excess marks cannot be registered");
 prev=state.measure.pointerX;
 if(n===3){const restored=normalizeLessonProgress(JSON.parse(JSON.stringify(p)));world.refresh(restored);assert.deepEqual(world.snapshot().measure,state.measure);}
}
assert.equal(world.snapshot().measure.archived,2);assert.equal(world.snapshot().measure.marks,0);assert(!lessonPhysicalRequirement(p,POTION_MEASURES_ID));assert(!action(POTION_ACTORS.card).changed);
advance(POTION_MEASURES_ID,8);assert(lessonRecord(p,POTION_MEASURES_ID).completed);assert.equal(p.potionPractice.step,6);assert.equal(p.potionPractice.measureStep,13);
const location={version:1,room:POTION_SECTOR,x:layout.actors[0].x,z:layout.actors[0].z};
const portable={format:"Aurora.1",records:[location,{...base,lessonProgress:p},wallet,{version:1,hp:100,maxHp:100},null]};assert.deepEqual(validatePortableJourney(structuredClone(portable)),portable);
const invalid=structuredClone(portable);invalid.records[1].lessonProgress.potionPractice.measureStep=14;assert.throws(()=>validatePortableJourney(invalid),/incompatível/);
const legacy=structuredClone(p);delete legacy.potionPractice;assert(isValidLessonProgress(legacy));assert.equal(activePotionPracticeView(legacy).lesson,POTION_MEASURES_ID);
const preservedLegacy=structuredClone(p);preservedLegacy.potionPractice.step=0;
assert(isValidLessonProgress(preservedLegacy));assert.equal(activePotionPracticeView(preservedLegacy).lesson,POTION_LESSON_ID);
const revived=applyPotionLabAction(preservedLegacy,{registered:true,events:potionAcademicAccess.events,actorId:POTION_ACTORS.card,room:POTION_SECTOR,position:layout.actors[0],layout,isBlocked:blocked});
assert(revived.changed&&revived.ok);assert.equal(revived.progress.potionPractice.measureStep,13);assert.equal(revived.progress.potionPractice.step,1);
const old=verifiedPotionCheckpoint();assert(isValidLessonProgress(old));assert.deepEqual(normalizeLessonProgress(old),old);
const physical=world.snapshot();world.dispose();parent.dispose();assert.equal(scene.meshes.length,0);scene.dispose();engine.dispose();
console.log("POTION_MEASURES_REAL_INDICATOR_TWO_SCALES_CARDS_OBSERVATION_GATE_PORTABLE_PASS",JSON.stringify({steps:13,batches:physical.activeBatches,triangles:physical.triangles,archived:physical.measure.archived}));
