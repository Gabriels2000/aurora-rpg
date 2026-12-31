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
for(const id of POTION_S2_IDS.slice(0,4)){const c=canon.find(l=>l.id===id),a=LESSONS.find(l=>l.id===id);assert.equal(a.title,c.activity.topic);assert.equal(a.teacher,c.teacher);assert.deepEqual(a.prerequisites,c.prerequisites);assert.deepEqual(a.stages.map(s=>s.phase),c.activity.steps);}
let p=verifiedPotionCheckpoint();
function advance(id,end){const l=LESSONS.find(l=>l.id===id),r=lessonRecord(p,id);for(const s of l.stages.slice(r.stage,end))for(const k of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const res=applyLessonAction(p,id,{type:s.type==="dialogue"?"continue":"select",id:k});assert(res.ok);p=res.progress;}}
for(const id of POTION_PHYSICAL_IDS.slice(0,14)){advance(id,7);p=completePotionLabFixture(p,id);advance(id,8);}
const original=structuredClone(p),engine=new NullEngine(),scene=new Scene(engine),parent=new TransformNode("test",scene),world=mountPotionLab(scene,parent,plan);world.refresh(p);assert(world.snapshot().recipe);const count=scene.meshes.length;
const action=(actorId,override={})=>applyPotionLabAction(p,{registered:true,events:potionAcademicAccess.events,actorId,room:POTION_SECTOR,position:layout.actors.find(a=>a.id===actorId),layout,isBlocked:blocked,...override});

for(const id of POTION_S2_IDS.slice(0,4)){
 advance(id,7);assert(lessonPhysicalRequirement(p,id));assert(!applyLessonAction(p,id,{type:"select",id:"visual"}).changed);world.refresh(p);assert.equal(world.snapshot().lesson,id);
 const spec=POTION_MORE_PRACTICE[id],samples=[];
 assert(!action(POTION_ACTORS.card,{events:[]}).changed);assert(!action(POTION_ACTORS.card,{position:{x:0,z:0}}).changed);
 for(const [i,a] of spec.actions.entries()){
  const wrong=layout.actors.find(x=>x.id!==a&&x.id!==POTION_ACTORS.card).id;assert(!action(wrong).changed);
  const r=action(a);assert(r.ok&&r.changed,r.message);p=r.progress;world.applied(r,null,performance.now());const snap=world.snapshot();samples.push(snap.s2);assert(snap.s2);assert(snap.triangles<3000&&snap.activeBatches<=12);assert(isValidLessonProgress(p));p=normalizeLessonProgress(JSON.parse(JSON.stringify(p)));assert(scene.meshes.length===count);assert(scene.lights.length===0);
 }
 if(id===POTION_REACTION_ID){assert.equal(samples[1].pattern,"divergente");assert(samples[1].motes);assert.equal(samples[3].pattern,"repouso");assert(!samples[3].motes);}
 if(id===POTION_RHYTHM_ID){assert.equal(samples[2].pattern,"irregular");assert.equal(samples[5].pattern,"regular");assert.notDeepEqual(samples[2].pointer,samples[5].pointer);assert(!samples[7].active);}
 if(id===POTION_FOCUS_ID){assert.equal(samples[2].placed,"a");assert(samples[2].spread>samples[4].spread);assert.equal(samples[4].pattern,"convergente");assert.notDeepEqual(samples[2].objects.a,samples[0].objects.a);assert.deepEqual(samples.at(-1).objects,samples[0].objects);}
 if(id===POTION_INK_ID){assert(samples[2].plate&&!samples[2].mark);assert(samples[4].mark&&samples[5].mark);assert(!samples[6].mark&&!samples.at(-1).mark);assert.deepEqual(samples.at(-1).objects,samples[0].objects);}
 const forged=structuredClone(p);forged.records[id].stage=8;delete forged.potionPractice[spec.key];assert(!isValidLessonProgress(forged));const recovered=normalizeLessonProgress(forged);assert(isValidLessonProgress(recovered));assert.equal(recovered.records[id].stage,7);

 assert(samples.at(-1).archived&&samples.at(-1).verified);assert(!lessonPhysicalRequirement(p,id));advance(id,8);assert(lessonRecord(p,id).completed);

}
const story={...base,lessonProgress:p};const packet={format:"Aurora.1",records:[{version:1,room:POTION_SECTOR,x:layout.actors[0].x,z:layout.actors[0].z},story,wallet,null,null]};assert.deepEqual(validatePortableJourney(packet),packet);
world.refresh(original);assert(world.snapshot().recipe);assert.equal(scene.meshes.length,count);world.dispose();parent.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.lights.length,0);scene.dispose();engine.dispose();
console.log("POTION_15_18_DIVERGENCE_RHYTHM_FOCUS_REVEAL_RESTORE_PHYSICAL_GATE_SAVE_PASS");
