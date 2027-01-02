import assert from "node:assert/strict";
import {NullEngine,Scene,TransformNode,Vector3} from "@babylonjs/core";
import {LESSONS,applyLessonAction,lessonRecord,lessonPhysicalRequirement,isValidLessonProgress,normalizeLessonProgress} from "./src/lesson-engine.js";
import {academicPlan,academicBlocked} from "./src/academic-sectors.js";
import {academicStateFromSave} from "./src/academic-access.js";
import {POTION_ACTORS,POTION_PHYSICAL_IDS,POTION_INFUSION_ID,POTION_GLOW_ID,POTION_INFUSION_ACTIONS,POTION_GLOW_ACTIONS,POTION_CLEAN_ID,POTION_HYGIENE_ID,POTION_RECIPE_ID,POTION_RATIO_ID,POTION_MORE_PRACTICE,POTION_SECTOR,potionLabLayout,potionPracticeView,activePotionPracticeView,applyPotionLabAction,potionPracticeAuthorized} from "./src/potion-lab.js";
import {verifiedPotionCheckpoint,completePotionLabFixture,potionAcademicAccess} from "./test-potion-lab-fixture.mjs";
import {mountPotionLab} from "./src/potion-lab-world.js";
import {validatePortableJourney} from "./src/journey.js";
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,academicAccess:potionAcademicAccess};
const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};
const plan=academicPlan(POTION_SECTOR,academicStateFromSave(base,wallet)),layout=potionLabLayout(plan),blocked=(x,z)=>academicBlocked(POTION_SECTOR,x,z,plan);
let p=verifiedPotionCheckpoint();
function advance(id,end){const l=LESSONS.find(l=>l.id===id),r=lessonRecord(p,id);for(const s of l.stages.slice(r.stage,end))for(const k of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const res=applyLessonAction(p,id,{type:s.type==="dialogue"?"continue":"select",id:k});assert(res.ok);p=res.progress;}}
for(const id of POTION_PHYSICAL_IDS.slice(0,12)){advance(id,7);p=completePotionLabFixture(p,id);advance(id,8);}
const original=structuredClone(p),engine=new NullEngine(),scene=new Scene(engine),parent=new TransformNode("test",scene),world=mountPotionLab(scene,parent,plan);world.refresh(p);assert(world.snapshot().demonstration);const count=scene.meshes.length;
const action=(actorId,override={})=>applyPotionLabAction(p,{registered:true,events:potionAcademicAccess.events,actorId,room:POTION_SECTOR,position:layout.actors.find(a=>a.id===actorId),layout,isBlocked:blocked,...override});

for(const id of [POTION_RECIPE_ID,POTION_RATIO_ID]){
 advance(id,7);assert(lessonPhysicalRequirement(p,id));assert(!applyLessonAction(p,id,{type:"select",id:"visual"}).changed);world.refresh(p);assert.equal(world.snapshot().lesson,id);
 const spec=POTION_MORE_PRACTICE[id],samples=[];
 assert(!action(POTION_ACTORS.card,{events:[]}).changed);assert(!action(POTION_ACTORS.card,{position:{x:0,z:0}}).changed);
 for(const [i,a] of spec.actions.entries()){
  const wrong=layout.actors.find(x=>x.id!==a&&x.id!==POTION_ACTORS.card).id;assert(!action(wrong).changed);
  const r=action(a);assert(r.ok&&r.changed,r.message);p=r.progress;world.applied(r,null,performance.now());const snap=world.snapshot();samples.push(snap.recipe);assert(snap.recipe);assert(isValidLessonProgress(p));p=normalizeLessonProgress(JSON.parse(JSON.stringify(p)));assert(scene.meshes.length===count);assert(scene.lights.length===0);
 }
 if(id===POTION_RECIPE_ID){assert.deepEqual(samples[2].placed,["b"]);assert.deepEqual(samples[4].placed,["b","a"]);assert.notDeepEqual(samples[2].objects.b,samples[0].objects.b);assert.notDeepEqual(samples[4].objects.a,samples[0].objects.a);assert.deepEqual(samples.at(-1).objects,samples[0].objects);}
 else{assert.equal(samples[2].scale,"A");assert.equal(samples[2].marks,1);assert.equal(samples[4].scale,"B");assert.equal(samples[4].marks,0);assert.equal(samples[6].marks,2);assert.notEqual(samples[4].pointer[0],samples[6].pointer[0]);}
 assert(samples.at(-1).archived&&samples.at(-1).verified);assert(!lessonPhysicalRequirement(p,id));advance(id,8);assert(lessonRecord(p,id).completed);

}
const story={...base,lessonProgress:p};const packet={format:"Aurora.1",records:[{version:1,room:POTION_SECTOR,x:layout.actors[0].x,z:layout.actors[0].z},story,wallet,null,null]};assert.deepEqual(validatePortableJourney(packet),packet);
world.dispose();parent.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.lights.length,0);scene.dispose();engine.dispose();
console.log("POTION_13_14_REVERSE_SEALED_READING_AND_ABSTRACT_RATIO_DIAL_DISTINCT_ACTIONS_SAVE_PASS");
