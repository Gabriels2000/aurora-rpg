import assert from "node:assert/strict";
import {NullEngine,Scene,TransformNode,Vector3} from "@babylonjs/core";
import {LESSONS,applyLessonAction,lessonRecord,lessonPhysicalRequirement,isValidLessonProgress,normalizeLessonProgress} from "./src/lesson-engine.js";
import {academicPlan,academicBlocked} from "./src/academic-sectors.js";
import {academicStateFromSave} from "./src/academic-access.js";
import {POTION_ACTORS,POTION_LAVENDER_ID,POTION_IDENTIFY_ID,POTION_MEASURES_ID,POTION_LESSON_ID,POTION_LAVENDER_ACTIONS,POTION_SECTOR,potionLabLayout,potionPracticeView,activePotionPracticeView,applyPotionLabAction,potionPracticeAuthorized} from "./src/potion-lab.js";
import {verifiedPotionCheckpoint,completePotionLabFixture,potionAcademicAccess} from "./test-potion-lab-fixture.mjs";
import {mountPotionLab} from "./src/potion-lab-world.js";
import {validatePortableJourney} from "./src/journey.js";
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,academicAccess:potionAcademicAccess};
const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};
const plan=academicPlan(POTION_SECTOR,academicStateFromSave(base,wallet)),layout=potionLabLayout(plan),blocked=(x,z)=>academicBlocked(POTION_SECTOR,x,z,plan);
let p=verifiedPotionCheckpoint();
function advance(id,end){
 const l=LESSONS.find(l=>l.id===id),r=lessonRecord(p,id);
 for(const s of l.stages.slice(r.stage,end))for(const k of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const res=applyLessonAction(p,id,{type:s.type==="dialogue"?"continue":"select",id:k});assert(res.ok);p=res.progress;}
}
advance(POTION_LESSON_ID,8);
for(const id of [POTION_MEASURES_ID,POTION_IDENTIFY_ID]){advance(id,7);p=completePotionLabFixture(p,id);advance(id,8);}
assert(!potionPracticeView(p,POTION_LAVENDER_ID).ready);
const engine=new NullEngine(),scene=new Scene(engine),parent=new TransformNode("test",scene),world=mountPotionLab(scene,parent,plan);world.refresh(p);assert(world.snapshot().identity);
const count=scene.meshes.length;const original=p;
advance(POTION_LAVENDER_ID,7);assert(lessonPhysicalRequirement(p,POTION_LAVENDER_ID));assert(!applyLessonAction(p,POTION_LAVENDER_ID,{type:"select",id:"hold"}).changed);world.refresh(p);
assert.equal(scene.meshes.length,count,"reuse existing meshes");const origins=world.snapshot().lavender.objects;
assert.equal(world.snapshot().lavender.tags[0].name,"Poções · etiqueta moon ");assert.equal(world.snapshot().lavender.tags[1].name,"Poções · etiqueta sun ");assert(!world.snapshot().lavender.tags[2].visible);
const action=(actorId,override={})=>applyPotionLabAction(p,{registered:true,events:potionAcademicAccess.events,actorId,room:POTION_SECTOR,position:layout.actors.find(a=>a.id===actorId),layout,isBlocked:blocked,...override});
assert(!action(POTION_ACTORS.card,{events:[]}).changed);assert(!action(POTION_ACTORS.card,{position:{x:0,z:0}}).changed);
for(const [n,id] of POTION_LAVENDER_ACTIONS.entries()){
 if(n===1||n===4){const incorrect=action(POTION_ACTORS.b);assert(!incorrect.changed&&!incorrect.ok);assert.deepEqual(incorrect.progress,p);}
 const r=action(id);assert(r.ok&&r.changed,r.message);p=r.progress;world.applied(r,null,n*1000);
 assert(isValidLessonProgress(p)&&potionPracticeAuthorized(p,potionAcademicAccess.events));assert.equal(lessonRecord(p,POTION_LAVENDER_ID).stage,7);
 let state=world.snapshot();assert(state.triangles<3000&&state.activeBatches<=12);assert.equal(scene.meshes.length,count);assert.equal(scene.lights.length,0);
 if(state.carrying){const hand=new Vector3(-12.15,1.35,-8.6);world.update(n*1000+10,new Vector3(-12.15,0,-8.6),hand,0);assert.deepEqual(world.snapshot().lavender.objects.a,[-12.15,1.26,-8.6]);}
 if(n===2){assert(state.lavender.placed);assert.notDeepEqual(state.lavender.objects.a,origins.a);world.refresh(normalizeLessonProgress(JSON.parse(JSON.stringify(p))));assert(world.snapshot().lavender.placed);}
 if(n===4)assert.equal(state.lavender.property,"calmante");
 if(n===6)assert.deepEqual(state.lavender.objects.a,origins.a);
}
const state=world.snapshot();assert(state.lavender.archived);assert.equal(state.lavender.property,"calmante");assert.deepEqual(state.lavender.objects,origins);assert(!lessonPhysicalRequirement(p,POTION_LAVENDER_ID));assert(!action(POTION_ACTORS.card).changed);
advance(POTION_LAVENDER_ID,8);assert(lessonRecord(p,POTION_LAVENDER_ID).completed);assert.deepEqual(p.potionPractice,{version:1,step:6,measureStep:13,identifyStep:13,lavenderStep:8});
const location={version:1,room:POTION_SECTOR,x:layout.actors[0].x,z:layout.actors[0].z},portable={format:"Aurora.1",records:[location,{...base,lessonProgress:p},wallet,{version:1,hp:100,maxHp:100},null]};assert.deepEqual(validatePortableJourney(structuredClone(portable)),portable);
const invalid=structuredClone(portable);invalid.records[1].lessonProgress.potionPractice.lavenderStep=9;assert.throws(()=>validatePortableJourney(invalid),/incompatível/);
const legacy=structuredClone(p);delete legacy.potionPractice.lavenderStep;assert(isValidLessonProgress(legacy));assert.equal(activePotionPracticeView(legacy).lesson,POTION_LAVENDER_ID);
world.refresh(original);assert(world.snapshot().identity);assert.equal(scene.meshes.length,count);assert.equal(world.snapshot().triangles,2736);assert(scene.getMeshByName("Poções · etiqueta circle O"));
world.dispose();parent.dispose();assert.equal(scene.meshes.length,0);scene.dispose();engine.dispose();
console.log("POTION_LAVENDER_SEALED_REPLICA_INDEX_PROPERTY_ARCHIVE_PHYSICAL_GATE_PORTABLE_PASS",JSON.stringify({steps:8,batches:state.activeBatches,triangles:state.triangles,archived:state.lavender.archived}));
