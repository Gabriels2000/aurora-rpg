import {createDissipatioSelection,DEFENSE_DISSIPATIO_GESTURE} from "./src/defense-dissipatio-foundation.js";
import {traceSample} from "./test-lesson-gesture-actions.mjs";
import assert from "node:assert/strict";
import {NullEngine,Scene,TransformNode} from "@babylonjs/core";
import {academicPlan,academicBlocked,academicLocation} from "./src/academic-sectors.js";
import {academicStateFromSave,emptyAcademicAccess,grantAcademicAccess} from "./src/academic-access.js";
import {LESSONS,emptyLessonProgress,lessonRecord,applyLessonAction,normalizeLessonProgress,isValidLessonProgress} from "./src/lesson-engine.js";
import {applyLessonAction as fixtureAction} from "./test-lesson-gesture-actions.mjs";
import {DEFENSE_DISSIPATIO,defenseContinuationView,applyDefenseContinuationAction} from "./src/defense-continuation.js";
import {mountDefensePractice} from "./src/defense-practice-world.js";
import {createPracticeChallenge} from "./src/practice-challenge.js";
import {validatePortableJourney} from "./src/journey.js";
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,prepared:true},wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]},sector="academic-floor-3";
let access=emptyAcademicAccess();for(const [sectorId,actorId] of [["academic-floor-2","academic-info-orientacao_academica"],["academic-floor-4","academic-info-sala_de_magia_i"]]){const r=grantAcademicAccess(access,base,{sectorId,actorId});assert(r.changed);access=r.progress;}
const plan=academicPlan(sector,academicStateFromSave({...base,academicAccess:access},wallet)),blocked=(x,z)=>academicBlocked(sector,x,z,plan);
let p=emptyLessonProgress();
for(const lesson of LESSONS.filter(l=>l.subjectId==="magia"&&Number(l.id.split("_").at(-1))<=10||l.subjectId==="defesa_mistica"&&Number(l.id.split("_").at(-1))<=9)){
 for(const s of lesson.stages)for(const id of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const r=fixtureAction(p,lesson.id,{type:s.type==="dialogue"?"continue":"select",id});assert(r.ok,r.message);p=r.progress;}}
const exam=LESSONS.find(l=>l.id===DEFENSE_DISSIPATIO);
for(let i=0;i<3;i++){const r=applyLessonAction(p,exam.id,{type:"continue"});assert(r.ok);p=r.progress;}
const engine=new NullEngine(),scene=new Scene(engine),root=new TransformNode("defense-intensity",scene),world=mountDefensePractice(scene,root,plan),layout=world.continuationLayout;
assert(layout.dissipatio.every(a=>!blocked(a.x,a.z)&&academicLocation(sector,a.x,a.z,plan).id==="sala_de_defesa"));
world.refresh(p);
const action=(actor,extra={})=>applyDefenseContinuationAction(p,{registered:true,events:access.events,actorId:actor.id,room:sector,position:{x:actor.x,y:0,z:actor.z},layout,isBlocked:blocked,spellUnlocked:true,settled:world.barrierSettled(),dissipatioSettled:world.dissipatioSettled(),...extra});

for(let step=0;step<2;step++){
 const a=layout.dissipatio[step];assert(action(a).dissipatioRequired);assert(!action(a,{events:[]}).changed);
 assert(!action(a,{type:"dissipatio-select",selectionReceipt:{exercise:"defense-dissipatio"}}).changed);
 const selection=createDissipatioSelection();let final;
 const initial=selection.snapshot();assert(!selection.select(initial.definition.nodes.find(n=>n.glyph!==initial.definition.reference).id).ok);
 for(let round=0;round<2;round++){const v=selection.snapshot();for(const n of v.definition.nodes.filter(n=>n.glyph===v.definition.reference))final=selection.select(n.id);}
 const receipt=final.receipt,params={type:step?"dissipatio-gesture":"dissipatio-select",selectionReceipt:receipt,points:step?traceSample(a.pattern):undefined};
 if(step)assert(!action(a,{...params,points:traceSample(a.pattern).reverse()}).changed);
 const result=action(a,params);assert(result.changed&&result.ok,result.message);p=result.progress;world.refresh(p);
 if(step){
   assert(world.animateDissipatio(result.dissipatioEffect,1000));assert.equal(world.snapshot().dissipatio.remaining,3);world.update(1550);assert(world.snapshot().dissipatio.remaining>0&&world.snapshot().dissipatio.remaining<3);assert.equal(world.snapshot().dissipatio.protectedMarkers,2);world.update(2100);assert(world.dissipatioSettled());assert.equal(world.snapshot().dissipatio.remaining,0);assert.equal(world.snapshot().dissipatio.protectedMarkers,2);
 }
 const stage=exam.stages[3+step];for(const id of stage.order){const r=fixtureAction(p,exam.id,{type:"select",id});assert(r.ok,r.message);p=r.progress;}world.refresh(p);
}
for(let k=5;k<7;k++)p=applyLessonAction(p,exam.id,{type:"continue"}).progress;
world.refresh(p);assert(world.dissipatioSettled());
assert(!action(layout.dissipatio[2],{dissipatioSettled:false}).changed);
const last=action(layout.dissipatio[2]);assert(last.ok&&last.completed);p=last.progress;
for(const id of exam.stages[7].order){const r=fixtureAction(p,exam.id,{type:"select",id});assert(r.ok,r.message);p=r.progress;}
assert(lessonRecord(p,exam.id).completed);assert(isValidLessonProgress(p));assert.deepEqual(normalizeLessonProgress(JSON.parse(JSON.stringify(p))),p);
const story={...base,academicAccess:access,lessonProgress:p};delete story.prepared;const packet={format:"Aurora.1",records:[{version:1,room:sector,x:layout.dissipatio[2].x,z:layout.dissipatio[2].z},story,wallet,null,null]};assert.deepEqual(validatePortableJourney(packet),packet);
world.dispose();root.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.lights.length,0);scene.dispose();engine.dispose();
console.log("DEFENSE_10_DISSIPATIO_TWO_REAL_SELECTIONS_GESTURE_PROTECTED_3D_MARKERS_SAVE_PASS");
