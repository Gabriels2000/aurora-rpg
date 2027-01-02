import assert from "node:assert/strict";
import {NullEngine,Scene,TransformNode} from "@babylonjs/core";
import {LESSONS,emptyLessonProgress,applyLessonAction,lessonRecord,isValidLessonProgress,normalizeLessonProgress} from "./src/lesson-engine.js";
import {applyLessonAction as fixtureAction,traceSample} from "./test-lesson-gesture-actions.mjs";
import {DEFENSE_LESSON_ID,DEFENSE_SECTOR,defensePracticeAuthorized,defensePracticeView} from "./src/defense-practice.js";
import {DEFENSE_IDENTIFY,DEFENSE_STANCE,DEFENSE_PROTECTION,DEFENSE_LUMEN,DEFENSE_CLARUS,defenseContinuationView,applyDefenseContinuationAction,defenseContinuationActors} from "./src/defense-continuation.js";
import {academicPlan,academicBlocked,academicLocation} from "./src/academic-sectors.js";
import {academicStateFromSave,emptyAcademicAccess,grantAcademicAccess} from "./src/academic-access.js";
import {mountDefensePractice} from "./src/defense-practice-world.js";
import {validatePortableJourney} from "./src/journey.js";
import {planLote8Magic,canPresentLote8Magic} from "./src/lote8-magic-intent.js";
import {learnedQuickSpells} from "./src/quick-spells.js";
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,prepared:true},wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};
let access=emptyAcademicAccess();for(const [sectorId,actorId] of [["academic-floor-2","academic-info-orientacao_academica"],["academic-floor-4","academic-info-sala_de_magia_i"]]){const r=grantAcademicAccess(access,base,{sectorId,actorId});assert(r.changed);access=r.progress;}
const plan=academicPlan(DEFENSE_SECTOR,academicStateFromSave({...base,academicAccess:access},wallet)),blocked=(x,z)=>academicBlocked(plan.id,x,z,plan);
assert(plan.rooms.find(r=>r.id==="arena_de_duelos").locked);
let progress=emptyLessonProgress();assert(!applyLessonAction(progress,DEFENSE_IDENTIFY,{type:"continue"}).changed);
for(const stage of LESSONS.find(l=>l.id===DEFENSE_LESSON_ID).stages)for(const id of stage.type==="dialogue"?["continue"]:[stage.correct]){const r=fixtureAction(progress,DEFENSE_LESSON_ID,{type:stage.type==="dialogue"?"continue":"select",id});assert(r.ok);progress=r.progress;}
assert(lessonRecord(progress,DEFENSE_LESSON_ID).completed);assert.equal(defensePracticeView(progress).step,6);
const original=structuredClone(progress.defensePractice),e=new NullEngine(),s=new Scene(e),world=mountDefensePractice(s,new TransformNode("defesa",s),plan);assert(world?.continuationLayout);
const layout=world.continuationLayout,report=[];
for(const actor of layout.actors){assert(!blocked(actor.x,actor.z));assert.equal(academicLocation(plan.id,actor.x,actor.z,plan).id,"sala_de_defesa");}
let hp=100; // educational actions never consume or return HP.
const action=(actor,override={})=>applyDefenseContinuationAction(progress,{registered:true,events:access.events,actorId:actor.id,room:DEFENSE_SECTOR,position:actor,layout,isBlocked:blocked,...override});
function theory(id){for(let i=0;i<3;i++){const r=applyLessonAction(progress,id,{type:"continue"});assert(r.ok);progress=r.progress;}world.refresh(progress);}
function select(id){const stage=LESSONS.find(l=>l.id===id).stages[lessonRecord(progress,id).stage];const r=applyLessonAction(progress,id,{type:stage.type==="dialogue"?"continue":"select",id:stage.correct});assert(r.ok);progress=r.progress;world.refresh(progress);}
function prevent(id){const stage=LESSONS.find(l=>l.id===id).stages[lessonRecord(progress,id).stage];assert(!applyLessonAction(progress,id,{type:"select",id:stage.correct}).changed);}
const first=layout.identify[0];assert(!action(first).changed);
theory(DEFENSE_IDENTIFY);prevent(DEFENSE_IDENTIFY);assert.equal(world.continuationActors()[0].id,first.id);
assert(!action(first,{events:[]}).changed);assert(!action(first,{position:{x:0,z:0}}).changed);assert(!action(layout.identify[1],{type:"classify",answer:"manifestation"}).changed);
const prompt=action(first);assert(prompt.choices?.length===3&&!prompt.changed);const bad=action(first,{type:"classify",answer:"effect"});assert(bad.changed&&!bad.ok&&bad.progress.defenseContinuation.mistakes===1&&bad.progress.defenseContinuation.identify===0);progress=bad.progress;assert(isValidLessonProgress(progress));world.refresh(progress);
for(const [i,answer] of ["source","manifestation","effect"].entries()){
 if(i===2){select(DEFENSE_IDENTIFY);select(DEFENSE_IDENTIFY);prevent(DEFENSE_IDENTIFY);}
 const actor=layout.identify[i];assert.equal(world.continuationActors()[0].id,actor.id);
 const r=action(actor,{type:"classify",answer});assert(r.ok&&r.changed);progress=r.progress;world.refresh(progress);assert.equal(defenseContinuationView(progress,DEFENSE_IDENTIFY).step,i+1);assert.deepEqual(progress.defensePractice,original);assert(isValidLessonProgress(progress));report.push({id:actor.id,x:actor.x,z:actor.z,step:i+1});select(DEFENSE_IDENTIFY);
 if(i===0)prevent(DEFENSE_IDENTIFY);
}
assert(lessonRecord(progress,DEFENSE_IDENTIFY).completed);assert.deepEqual(progress.defensePractice,original);assert.equal(hp,100);
theory(DEFENSE_STANCE);prevent(DEFENSE_STANCE);assert(world.snapshot().markVisible);
for(const [i,actor] of layout.marks.entries()){
 if(i===2){select(DEFENSE_STANCE);select(DEFENSE_STANCE);prevent(DEFENSE_STANCE);}
 assert.equal(world.continuationActors()[0].id,actor.id);assert.deepEqual(world.snapshot().markPosition,{x:actor.x,z:actor.z});
 assert(!action(actor,{position:{x:actor.x,z:actor.z+.9}}).changed);assert(!action(actor,{type:"cast"}).changed);
 const r=action(actor);assert(r.ok&&r.changed);progress=r.progress;world.refresh(progress);assert(isValidLessonProgress(progress));report.push({id:actor.id,x:actor.x,z:actor.z,distance:Math.hypot(actor.x-actor.target.x,actor.z-actor.target.z),step:i+1});select(DEFENSE_STANCE);
 if(i===0)prevent(DEFENSE_STANCE);
}
assert(lessonRecord(progress,DEFENSE_STANCE).completed);assert(!world.snapshot().markVisible);
assert(world.snapshot().wardProtected&&world.snapshot().counterDissipated);assert.equal(hp,100);assert(defensePracticeAuthorized(progress,access.events));assert(!defensePracticeAuthorized(progress,[]));
assert(!progress.records["y1_defesa_mistica_10"]);assert.deepEqual(learnedQuickSpells({spellUnlocked:true,registered:true,lessonProgress:progress,accessEvents:access.events}).map(s=>s.id),["lumen"]);
const pos={version:1,room:DEFENSE_SECTOR,x:layout.marks[2].x,z:layout.marks[2].z},story={...base,academicAccess:access,lessonProgress:progress};delete story.prepared;
const portable={format:"Aurora.1",records:[pos,story,wallet,{version:1,hp,maxHp:100},null]};assert.deepEqual(validatePortableJourney(structuredClone(portable)),portable);
const malformed=structuredClone(progress);malformed.defenseContinuation.stance=99;assert(!isValidLessonProgress(malformed));const recovered=normalizeLessonProgress(malformed);assert(lessonRecord(recovered,DEFENSE_IDENTIFY).completed);assert.equal(lessonRecord(recovered,DEFENSE_STANCE).stage,3);assert.equal(recovered.defenseContinuation.identify,3);assert.equal(recovered.defenseContinuation.stance,0);assert.deepEqual(recovered.defensePractice,original);
const forged=structuredClone(portable);delete forged.records[1].lessonProgress.defenseContinuation;assert.throws(()=>validatePortableJourney(forged),/incompatível/);
const prior=structuredClone(progress.defenseContinuation);theory(DEFENSE_PROTECTION);prevent(DEFENSE_PROTECTION);
const [guided,solo,recovery]=layout.guards;
assert(!action(solo,{type:"gesture",points:traceSample(solo.pattern)}).changed);
assert(!action(guided,{events:[]}).changed);assert(action(guided).gestureRequired);
let g=action(guided,{type:"gesture",points:traceSample(guided.pattern).reverse()});assert(g.changed&&!g.ok);progress=g.progress;assert.equal(progress.defenseContinuation.protection??0,0);assert(isValidLessonProgress(progress));
g=action(guided,{type:"gesture",points:traceSample(guided.pattern)});assert(g.ok);progress=g.progress;world.refresh(progress);select(DEFENSE_PROTECTION);prevent(DEFENSE_PROTECTION);
assert(!solo.pattern.guide);g=action(solo,{type:"gesture",points:traceSample(solo.pattern)});assert(g.ok);progress=g.progress;world.refresh(progress);assert(world.snapshot().markVisible);assert.equal(world.snapshot().markPosition.x,recovery.x);
select(DEFENSE_PROTECTION);select(DEFENSE_PROTECTION);select(DEFENSE_PROTECTION);prevent(DEFENSE_PROTECTION);
assert(!action(recovery,{position:solo}).changed);g=action(recovery);assert(g.ok&&g.completed);progress=g.progress;world.refresh(progress);select(DEFENSE_PROTECTION);assert(lessonRecord(progress,DEFENSE_PROTECTION).completed);
assert.equal(progress.defenseContinuation.protection,3);assert.equal(progress.defenseContinuation.identify,prior.identify);assert.equal(progress.defenseContinuation.stance,prior.stance);assert(isValidLessonProgress(progress));assert.equal(hp,100);
const forged04=structuredClone(progress);delete forged04.defenseContinuation.protection;assert(!isValidLessonProgress(forged04));const recovered04=normalizeLessonProgress(forged04);assert(lessonRecord(recovered04,DEFENSE_STANCE).completed);assert.equal(lessonRecord(recovered04,DEFENSE_PROTECTION).stage,3);assert.equal(recovered04.defenseContinuation.protection,0);
const portable04=structuredClone(portable);portable04.records[1].lessonProgress=progress;assert.deepEqual(validatePortableJourney(portable04),portable04);assert.deepEqual(learnedQuickSpells({spellUnlocked:true,registered:true,lessonProgress:progress,accessEvents:access.events}).map(s=>s.id),["lumen"]);
assert(!applyLessonAction(progress,DEFENSE_LUMEN,{type:"continue"}).changed);
function completeMagic(n){for(const l of LESSONS.filter(x=>x.subjectId==="magia").slice(0,n)){if(lessonRecord(progress,l.id).completed)continue;for(const stage of l.stages){for(const id of stage.type==="dialogue"?["continue"]:stage.type==="sequence"?stage.order:[stage.correct]){const r=fixtureAction(progress,l.id,{type:stage.type==="dialogue"?"continue":"select",id});assert(r.ok);progress=r.progress;}}}}
completeMagic(4);
function inscription(actor,override={}){return action(actor,{spellUnlocked:true,...override});}
for(const [id,key,actors] of [[DEFENSE_LUMEN,"lumen",layout.light],[DEFENSE_CLARUS,"clarus",layout.clarity]]){
 if(key==="clarus"){assert(!applyLessonAction(progress,id,{type:"continue"}).changed);completeMagic(10);}
 theory(id);prevent(id);
 for(const [i,actor] of actors.entries()){
  assert(!inscription(actor,{spellUnlocked:false,type:"cast",spell:key}).changed);
  if(actor.spell){
   assert(!inscription(actor).changed);
   assert(!inscription(actor,{type:"cast",spell:key==="lumen"?"clarus":"lumen"}).changed);
   const r=inscription(actor,{type:"cast",spell:key});assert(r.ok&&r.changed);
   const state={registered:true,spellUnlocked:true,accessEvents:access.events,lessonProgress:progress};
   const intent=planLote8Magic({spell:key,kind:"defense-inscription",state,room:DEFENSE_SECTOR,actor,authority:r,origin:{...actor,y:0},isBlocked:blocked});
   assert(intent.ok,JSON.stringify(intent));assert(!canPresentLote8Magic(intent));assert(canPresentLote8Magic(intent,{committed:true}));
   assert(!planLote8Magic({spell:key,kind:"defense-inscription",state,room:DEFENSE_SECTOR,actor,authority:r,origin:{...actor,y:0},isBlocked:()=>true}).ok);
   assert(!planLote8Magic({spell:key,kind:"defense-inscription",state,room:DEFENSE_SECTOR,actor,authority:{...r,target:{...actor,target:{...actor.target,z:actor.target.z+2}}},origin:{...actor,y:0},isBlocked:blocked}).ok);
   const before=progress;progress=r.progress;world.refresh(progress);world.animateInscription(before,progress,key);assert(world.snapshot().inscriptionPending);world.syncInscriptionImpact({active:true,variant:key,phase:"release"});assert(world.snapshot().inscriptionPending);world.syncInscriptionImpact({active:true,variant:key,phase:"response"});assert(!world.snapshot().inscriptionPending);
  }else{assert(!inscription(actor,{type:"cast",spell:key}).changed);const r=inscription(actor);assert(r.ok&&r.changed);progress=r.progress;}
  world.refresh(progress);assert.equal(defenseContinuationView(progress,id).step,i+1);assert(isValidLessonProgress(progress));
  if(i<2){const painted=world.snapshot().inscriptionColors;assert.equal(painted[actor.fixture==="demo"?"a":actor.fixture==="ward"?"c":"b"],key==="lumen"?"#ffe89e":"#a9efff");}
  select(id);if(i===1){select(id);select(id);prevent(id);}
 }
 assert(lessonRecord(progress,id).completed);
}
assert.deepEqual(learnedQuickSpells({registered:true,spellUnlocked:true,lessonProgress:progress,accessEvents:access.events}).map(s=>s.id),["lumen","clarus"]);
const portable06=structuredClone(portable);portable06.records[1].lessonProgress=progress;assert.deepEqual(validatePortableJourney(portable06),portable06);
const forged06=structuredClone(progress);delete forged06.records.y1_magia_10;assert(!isValidLessonProgress(forged06));assert(lessonRecord(normalizeLessonProgress(forged06),DEFENSE_LUMEN).completed);
assert(world.snapshot().triangles<5000&&world.snapshot().activeBatches<=10);assert.equal(s.lights.length,0);world.dispose();assert.equal(s.meshes.length,0);e.dispose();
console.log("DEFENSE_02_06_REAL_LAYOUT_GESTURES_LEARNED_LUMEN_CLARUS_INTENT_PORTABLE_PASS",JSON.stringify({report,record:progress.defenseContinuation,original, hp}));
