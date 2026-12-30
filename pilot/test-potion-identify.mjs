import assert from "node:assert/strict";
import {NullEngine,Scene,TransformNode,Vector3} from "@babylonjs/core";
import {LESSONS,applyLessonAction,lessonRecord,lessonPhysicalRequirement,isValidLessonProgress,normalizeLessonProgress} from "./src/lesson-engine.js";
import {academicPlan,academicBlocked} from "./src/academic-sectors.js";
import {academicStateFromSave} from "./src/academic-access.js";
import {POTION_ACTORS,POTION_IDENTIFY_ID,POTION_MEASURES_ID,POTION_LESSON_ID,POTION_IDENTIFY_ACTIONS,POTION_SECTOR,potionLabLayout,potionPracticeView,activePotionPracticeView,applyPotionLabAction,potionPracticeAuthorized} from "./src/potion-lab.js";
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
advance(POTION_LESSON_ID,8);advance(POTION_MEASURES_ID,7);p=completePotionLabFixture(p,POTION_MEASURES_ID);advance(POTION_MEASURES_ID,8);
assert(!potionPracticeView(p,POTION_IDENTIFY_ID).ready);advance(POTION_IDENTIFY_ID,7);assert(lessonPhysicalRequirement(p,POTION_IDENTIFY_ID));
assert(!applyLessonAction(p,POTION_IDENTIFY_ID,{type:"select",id:"separate"}).changed);
const engine=new NullEngine(),scene=new Scene(engine),parent=new TransformNode("test",scene),world=mountPotionLab(scene,parent,plan);world.refresh(p);
const origin=world.snapshot().identity.objects;assert(world.snapshot().identity.labels);assert.equal(scene.lights.length,0);
const action=(actorId,override={})=>applyPotionLabAction(p,{registered:true,events:potionAcademicAccess.events,actorId,room:POTION_SECTOR,position:layout.actors.find(a=>a.id===actorId),layout,isBlocked:blocked,...override});
assert(!action(POTION_ACTORS.decoy).changed);assert(!action(POTION_ACTORS.card,{events:[]}).changed);assert(!action(POTION_ACTORS.card,{position:{x:0,z:0}}).changed);
for(const [n,id] of POTION_IDENTIFY_ACTIONS.entries()){
 const r=action(id);assert(r.ok&&r.changed,r.message);p=r.progress;world.applied(r,null,n*1000);
 assert(isValidLessonProgress(p)&&potionPracticeAuthorized(p,potionAcademicAccess.events));assert.equal(lessonRecord(p,POTION_IDENTIFY_ID).stage,7);
 let state=world.snapshot();assert.equal(state.step,n+1);assert(state.triangles<3000);assert(state.activeBatches<=12);
 if(state.carrying){const hand=new Vector3(-12.15,1.35,-8.6);world.update(n*1000+10,new Vector3(-12.15,0,-8.6),hand,0);state=world.snapshot();assert.deepEqual(state.identity.objects[state.carrying],[-12.15,1.26,-8.6]);}
 if(n===2||n===7){assert(state.identity.placed);assert.notDeepEqual(state.identity.objects[state.identity.placed],origin[state.identity.placed]);}
 if(n===5)assert.deepEqual(state.identity.objects.a,origin.a);
 if(n===10)assert.deepEqual(state.identity.objects.b,origin.b);
 if(n===11){assert(!action(POTION_ACTORS.pot).changed,"divergent object must never enter verified support");world.refresh(normalizeLessonProgress(JSON.parse(JSON.stringify(p))));assert.equal(world.snapshot().carrying,"decoy");}
}
const state=world.snapshot();assert.equal(state.identity.confirmed,2);assert(state.identity.quarantined);assert.notDeepEqual(state.identity.objects.decoy,origin.decoy);assert.deepEqual(state.identity.objects.a,origin.a);assert.deepEqual(state.identity.objects.b,origin.b);
assert(!lessonPhysicalRequirement(p,POTION_IDENTIFY_ID));assert(!action(POTION_ACTORS.card).changed);
advance(POTION_IDENTIFY_ID,8);assert(lessonRecord(p,POTION_IDENTIFY_ID).completed);assert.deepEqual(p.potionPractice,{version:1,step:6,measureStep:13,identifyStep:13});
const location={version:1,room:POTION_SECTOR,x:layout.actors[0].x,z:layout.actors[0].z};const portable={format:"Aurora.1",records:[location,{...base,lessonProgress:p},wallet,{version:1,hp:100,maxHp:100},null]};assert.deepEqual(validatePortableJourney(structuredClone(portable)),portable);
const invalid=structuredClone(portable);invalid.records[1].lessonProgress.potionPractice.identifyStep=14;assert.throws(()=>validatePortableJourney(invalid),/incompatível/);
const legacy=structuredClone(p);delete legacy.potionPractice.identifyStep;assert(isValidLessonProgress(legacy));assert.equal(activePotionPracticeView(legacy).lesson,POTION_IDENTIFY_ID);
world.dispose();parent.dispose();assert.equal(scene.meshes.length,0);scene.dispose();engine.dispose();
console.log("POTION_IDENTIFY_PHYSICAL_LABEL_CARRY_VERIFY_RETURN_QUARANTINE_GATE_PORTABLE_PASS",JSON.stringify({steps:13,batches:state.activeBatches,triangles:state.triangles,confirmed:state.identity.confirmed,quarantined:state.identity.quarantined}));
