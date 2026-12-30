import assert from "node:assert/strict";
import {NullEngine,Scene,TransformNode,Vector3} from "@babylonjs/core";
import {LESSONS,applyLessonAction,lessonRecord,lessonPhysicalRequirement,isValidLessonProgress,normalizeLessonProgress} from "./src/lesson-engine.js";
import {academicPlan,academicBlocked} from "./src/academic-sectors.js";
import {academicStateFromSave} from "./src/academic-access.js";
import {POTION_ACTORS,POTION_PHYSICAL_IDS,POTION_INFUSION_ID,POTION_GLOW_ID,POTION_INFUSION_ACTIONS,POTION_GLOW_ACTIONS,POTION_CLEAN_ID,POTION_HYGIENE_ID,POTION_MORE_PRACTICE,POTION_SECTOR,potionLabLayout,potionPracticeView,activePotionPracticeView,applyPotionLabAction,potionPracticeAuthorized} from "./src/potion-lab.js";
import {verifiedPotionCheckpoint,completePotionLabFixture,potionAcademicAccess} from "./test-potion-lab-fixture.mjs";
import {mountPotionLab} from "./src/potion-lab-world.js";
import {validatePortableJourney} from "./src/journey.js";
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,academicAccess:potionAcademicAccess};
const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};
const plan=academicPlan(POTION_SECTOR,academicStateFromSave(base,wallet)),layout=potionLabLayout(plan),blocked=(x,z)=>academicBlocked(POTION_SECTOR,x,z,plan);
let p=verifiedPotionCheckpoint();
function advance(id,end){const l=LESSONS.find(l=>l.id===id),r=lessonRecord(p,id);for(const s of l.stages.slice(r.stage,end))for(const k of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const res=applyLessonAction(p,id,{type:s.type==="dialogue"?"continue":"select",id:k});assert(res.ok);p=res.progress;}}
for(const id of POTION_PHYSICAL_IDS.slice(0,10)){advance(id,7);p=completePotionLabFixture(p,id);advance(id,8);}
const original=structuredClone(p),engine=new NullEngine(),scene=new Scene(engine),parent=new TransformNode("test",scene),world=mountPotionLab(scene,parent,plan);world.refresh(p);assert(world.snapshot().demonstration);const count=scene.meshes.length;
const action=(actorId,override={})=>applyPotionLabAction(p,{registered:true,events:potionAcademicAccess.events,actorId,room:POTION_SECTOR,position:layout.actors.find(a=>a.id===actorId),layout,isBlocked:blocked,...override});

for(const id of [POTION_CLEAN_ID,POTION_HYGIENE_ID]){
 advance(id,7);assert(lessonPhysicalRequirement(p,id));assert(!applyLessonAction(p,id,{type:"select",id:"visual"}).changed);world.refresh(p);assert.equal(world.snapshot().lesson,id);
 const spec=POTION_MORE_PRACTICE[id],origin=world.snapshot().liquidColor,samples=[];
 assert(!action(POTION_ACTORS.card,{events:[]}).changed);assert(!action(POTION_ACTORS.card,{position:{x:0,z:0}}).changed);assert(!action(POTION_ACTORS.b).changed);
 for(const a of spec.actions){const r=action(a);assert(r.ok&&r.changed,r.message);p=r.progress;world.applied(r,null,performance.now());const snap=world.snapshot();samples.push({step:snap.step,color:snap.liquidColor,clarity:snap.demonstration.clarity,surface:snap.demonstration.surface,carrying:snap.carrying});assert(isValidLessonProgress(p));p=normalizeLessonProgress(JSON.parse(JSON.stringify(p)));assert(scene.meshes.length===count);assert(scene.lights.length===0);}
 assert(samples.some(x=>x.surface&&!x.clarity&&x.color.toLowerCase()==="#8e7559"));assert(samples.some(x=>x.surface&&x.clarity&&x.color.toLowerCase()==="#9cdad8"));
 assert.equal(samples.at(-1).surface,false);assert.equal(samples.at(-1).carrying,null);assert(!lessonPhysicalRequirement(p,id));advance(id,8);assert(lessonRecord(p,id).completed);
}
const story={...base,lessonProgress:p};const packet={format:"Aurora.1",records:[{version:1,room:POTION_SECTOR,x:layout.actors[0].x,z:layout.actors[0].z},story,wallet,null,null]};assert.deepEqual(validatePortableJourney(packet),packet);
world.dispose();parent.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.lights.length,0);scene.dispose();engine.dispose();
console.log("POTION_11_12_REAL_PHYSICAL_MODEL_CLOUDY_CLEAR_TWO_SEPARATE_INSTRUMENT_CYCLES_SAVE_PASS");
