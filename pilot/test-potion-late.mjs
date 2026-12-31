import {verifiedPotionS1Story} from "./test-potion-semester-exam.mjs";
import {calendarAction} from "./src/lote8-calendar.js";
import {narrativeFacts} from "./src/narrative-engine.js";
import {potionExamGrade} from "./src/year1-potion-exam.js";
import {POTION_LATE_IDS,potionLateGate,potionLateVisual,hasPotionLateProgress,discardPotionLateProgress} from "./src/potion-late-lessons.js";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {NullEngine,Scene,TransformNode,Vector3} from "@babylonjs/core";
import {LESSONS,applyLessonAction,lessonRecord,lessonPhysicalRequirement,isValidLessonProgress,normalizeLessonProgress} from "./src/lesson-engine.js";
import {academicPlan,academicBlocked} from "./src/academic-sectors.js";
import {academicStateFromSave} from "./src/academic-access.js";
import {POTION_ACTORS,POTION_PHYSICAL_IDS,POTION_INFUSION_ID,POTION_GLOW_ID,POTION_INFUSION_ACTIONS,POTION_GLOW_ACTIONS,POTION_CLEAN_ID,POTION_HYGIENE_ID,POTION_RECIPE_ID,POTION_RATIO_ID,POTION_MORE_PRACTICE,POTION_S2_IDS,POTION_REACTION_ID,POTION_RHYTHM_ID,POTION_FOCUS_ID,POTION_INK_ID,POTION_SECTOR,potionLabLayout,potionPracticeView,activePotionPracticeView,applyPotionLabAction,potionPracticeAuthorized} from "./src/potion-lab.js";
import {verifiedPotionCheckpoint,completePotionLabFixture,potionAcademicAccess} from "./test-potion-lab-fixture.mjs";
import {mountPotionLab} from "./src/potion-lab-world.js";
import {validatePortableJourney} from "./src/journey.js";
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,academicAccess:potionAcademicAccess};
const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};
const plan=academicPlan(POTION_SECTOR,academicStateFromSave(base,wallet)),layout=potionLabLayout(plan),blocked=(x,z)=>academicBlocked(POTION_SECTOR,x,z,plan);
const canon=JSON.parse(readFileSync(new URL("./data/year1/lessons.json",import.meta.url))).lessons;
for(const id of POTION_LATE_IDS){const c=canon.find(l=>l.id===id),a=LESSONS.find(l=>l.id===id);assert.equal(a.title,c.activity.topic);assert.equal(a.teacher,c.teacher);assert.deepEqual(a.prerequisites,c.prerequisites);assert.deepEqual(a.stages.map(s=>s.phase),c.activity.steps);}
let p=verifiedPotionCheckpoint();
function advance(id,end){const l=LESSONS.find(l=>l.id===id),r=lessonRecord(p,id);for(const s of l.stages.slice(r.stage,end))for(const k of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const res=applyLessonAction(p,id,{type:s.type==="dialogue"?"continue":"select",id:k});assert(res.ok);p=res.progress;}}
for(const id of POTION_PHYSICAL_IDS.slice(0,18)){advance(id,7);p=completePotionLabFixture(p,id);advance(id,8);}
const original=structuredClone(p),engine=new NullEngine(),scene=new Scene(engine),parent=new TransformNode("test",scene),world=mountPotionLab(scene,parent,plan);world.refresh(p);assert(world.snapshot().s2);const count=scene.meshes.length;
const action=(actorId,override={})=>applyPotionLabAction(p,{registered:true,events:potionAcademicAccess.events,actorId,room:POTION_SECTOR,position:layout.actors.find(a=>a.id===actorId),layout,isBlocked:blocked,lateAuthorized:true,...override});

for(const id of POTION_LATE_IDS){
 advance(id,7);assert(lessonPhysicalRequirement(p,id));assert(!applyLessonAction(p,id,{type:"select",id:"visual"}).changed);world.refresh(p);assert.equal(world.snapshot().lesson,id);
 const spec=POTION_MORE_PRACTICE[id],samples=[];
 assert(!action(POTION_ACTORS.card,{lateAuthorized:false}).changed);assert(!action(POTION_ACTORS.card,{events:[]}).changed);assert(!action(POTION_ACTORS.card,{position:{x:0,z:0}}).changed);
 for(const [i,a] of spec.actions.entries()){
  const wrong=layout.actors.find(x=>x.id!==a&&x.id!==POTION_ACTORS.card).id;assert(!action(wrong).changed);
  const r=action(a);assert(r.ok&&r.changed,r.message);p=r.progress;world.applied(r,null,performance.now());const snap=world.snapshot();samples.push(snap.s2);assert(snap.s2);assert(snap.triangles<3000&&snap.activeBatches<=12,JSON.stringify({id,i,tri:snap.triangles,batches:snap.activeBatches,phase:snap.s2}));assert(isValidLessonProgress(p));p=normalizeLessonProgress(JSON.parse(JSON.stringify(p)));assert(scene.meshes.length===count);assert(scene.lights.length===0);
 }
 assert(samples.some(x=>x.cards>=1));assert(samples.at(-1).archived&&samples.at(-1).verified);
 const n=Number(id.slice(-2));
 if(n===19)assert(samples.some(x=>x.pattern==="gotas"&&x.motes));
 if(n===20){assert(samples.some(x=>x.pattern==="floral_inicial"));assert(samples.some(x=>x.pattern==="floral_preservado"));}
 if(n===21){assert(samples.some(x=>x.marks===1));assert(samples.some(x=>x.marks===3));}
 if(n===22){assert(samples.some(x=>x.pattern==="ocorrencia"));assert(samples.some(x=>x.cards===2));}
 if(n===23){assert(samples.some(x=>x.placed.length===2));assert.deepEqual(samples.at(-1).placed,[]);}
 if(n===24){assert(samples.some(x=>x.marks===2));assert(samples.some(x=>x.marks===1));}
 if(n===25)assert(samples.some(x=>x.pattern==="acompanhada"));
 if(n===26){assert(samples.some(x=>x.pattern==="seguranca_divergente"));assert(samples.some(x=>x.pattern==="seguranca_corrigida"));}
 if(n===27){assert(samples.some(x=>x.pattern==="caderno_a"));assert(samples.some(x=>x.pattern==="caderno_b"));}
 if(n===28){assert(samples.some(x=>x.placed.length===2));assert(samples.some(x=>x.pattern==="aplicacao_final"));}
 const forged=structuredClone(p);forged.records[id].stage=8;delete forged.potionPractice[spec.key];assert(!isValidLessonProgress(forged));const recovered=normalizeLessonProgress(forged);assert(isValidLessonProgress(recovered));assert.equal(recovered.records[id].stage,7);

 assert(samples.at(-1).archived&&samples.at(-1).verified);assert(!lessonPhysicalRequirement(p,id));advance(id,8);assert(lessonRecord(p,id).completed);

}
assert(hasPotionLateProgress(p));assert(!hasPotionLateProgress(discardPotionLateProgress(p)));assert(potionLateGate(114,{total:86}));assert(!potionLateGate(113,{total:86}));assert(!potionLateGate(114,null));
let story={...verifiedPotionS1Story,lessonProgress:p};
while(story.actionDay<114){const period=story.actionBlockIndex,r=calendarAction(story,wallet,{type:period===11?"rest":"next-period",expectedDay:story.actionDay,expectedPeriod:period,room:"residence-aurora",ownBed:true,actor:"residence-rest"});assert(r.changed,r.message);const {actionDay,actionBlockIndex,actionMinute,calendarProgress}=r;story={...story,actionDay,actionBlockIndex,actionMinute,calendarProgress};}
assert(potionLateGate(story.actionDay,potionExamGrade(story.narrativeProgress.semesterPotionExam,narrativeFacts(story,wallet))));
const packet={format:"Aurora.1",records:[{version:1,room:POTION_SECTOR,x:layout.actors[0].x,z:layout.actors[0].z},story,wallet,null,null]};assert.deepEqual(validatePortableJourney(packet),packet);assert.throws(()=>validatePortableJourney({...packet,records:[packet.records[0],{...story,narrativeProgress:{...story.narrativeProgress,semesterPotionExam:undefined}},wallet,null,null]}),/incompatível/);
world.refresh(original);assert(world.snapshot().s2);assert.equal(scene.meshes.length,count);world.dispose();parent.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.lights.length,0);scene.dispose();engine.dispose();
console.log("POTION_19_28_TEN_PHYSICAL_STATES_GATE_RESTORE_FORGERY_PASS");
