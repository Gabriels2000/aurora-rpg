import assert from "node:assert/strict";
import {NullEngine,Scene,TransformNode,Vector3} from "@babylonjs/core";
import {LESSONS,applyLessonAction,lessonRecord,lessonPhysicalRequirement,isValidLessonProgress,normalizeLessonProgress} from "./src/lesson-engine.js";
import {academicPlan,academicBlocked} from "./src/academic-sectors.js";
import {academicStateFromSave} from "./src/academic-access.js";
import {POTION_ACTORS,POTION_PHYSICAL_IDS,POTION_INFUSION_ID,POTION_GLOW_ID,POTION_INFUSION_ACTIONS,POTION_GLOW_ACTIONS,POTION_SECTOR,potionLabLayout,potionPracticeView,activePotionPracticeView,applyPotionLabAction,potionPracticeAuthorized} from "./src/potion-lab.js";
import {verifiedPotionCheckpoint,completePotionLabFixture,potionAcademicAccess} from "./test-potion-lab-fixture.mjs";
import {mountPotionLab} from "./src/potion-lab-world.js";
import {validatePortableJourney} from "./src/journey.js";
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,academicAccess:potionAcademicAccess};
const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};
const plan=academicPlan(POTION_SECTOR,academicStateFromSave(base,wallet)),layout=potionLabLayout(plan),blocked=(x,z)=>academicBlocked(POTION_SECTOR,x,z,plan);
let p=verifiedPotionCheckpoint();
function advance(id,end){const l=LESSONS.find(l=>l.id===id),r=lessonRecord(p,id);for(const s of l.stages.slice(r.stage,end))for(const k of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const res=applyLessonAction(p,id,{type:s.type==="dialogue"?"continue":"select",id:k});assert(res.ok);p=res.progress;}}
for(const id of POTION_PHYSICAL_IDS.slice(0,8)){advance(id,7);p=completePotionLabFixture(p,id);advance(id,8);}
const original=structuredClone(p),engine=new NullEngine(),scene=new Scene(engine),parent=new TransformNode("test",scene),world=mountPotionLab(scene,parent,plan);world.refresh(p);assert(world.snapshot().instrument);const count=scene.meshes.length;
const action=(actorId,override={})=>applyPotionLabAction(p,{registered:true,events:potionAcademicAccess.events,actorId,room:POTION_SECTOR,position:layout.actors.find(a=>a.id===actorId),layout,isBlocked:blocked,...override});
let peak=0,tri=0;
for(const [id,actions] of [[POTION_INFUSION_ID,POTION_INFUSION_ACTIONS],[POTION_GLOW_ID,POTION_GLOW_ACTIONS]]){
 assert(!potionPracticeView(p,id).ready);advance(id,7);assert(lessonPhysicalRequirement(p,id));assert(!applyLessonAction(p,id,{type:"select",id:id===POTION_INFUSION_ID?"refuse":"hold"}).changed);
 world.refresh(p);assert.equal(scene.meshes.length,count);assert.equal(world.snapshot().lesson,id);const origin=world.snapshot().demonstration.objects,rest=world.snapshot().demonstration.emission;
 assert(!action(POTION_ACTORS.card,{events:[]}).changed);assert(!action(POTION_ACTORS.card,{position:{x:0,z:0}}).changed);
 for(const [n,actor] of actions.entries()){
  if(n===1){const wrong=action(id===POTION_INFUSION_ID?POTION_ACTORS.b:POTION_ACTORS.a);assert(!wrong.changed&&!wrong.ok);}
  if(n===3){const wrong=action(POTION_ACTORS.gauge);assert(!wrong.changed&&!wrong.ok);}
  const r=action(actor);assert(r.ok&&r.changed,r.message);p=r.progress;world.applied(r,null,n*1000);const state=world.snapshot();
  assert(isValidLessonProgress(p)&&potionPracticeAuthorized(p,potionAcademicAccess.events));assert.equal(lessonRecord(p,id).stage,7);assert.equal(scene.meshes.length,count);assert.equal(scene.lights.length,0);
  peak=Math.max(peak,state.activeBatches);tri=Math.max(tri,state.triangles);assert(state.triangles<3000&&state.activeBatches<=12);
  if(state.carrying){const hand=new Vector3(-12.15,1.35,-8.6);world.update(n*1000+10,new Vector3(-12.15,0,-8.6),hand,0);assert.deepEqual(world.snapshot().demonstration.objects[state.carrying],[-12.15,1.26,-8.6]);}
  if(n===2){assert(state.demonstration.placed);assert(!state.demonstration.active);}
  if(n===3){assert(state.demonstration.active);assert.notEqual(state.demonstration.emission,rest);assert.equal(state.demonstration.motes,id===POTION_INFUSION_ID);
   const before=state.demonstration.emission;world.update(4870,new Vector3(-16.77,0,-10.356));if(id===POTION_GLOW_ID)assert.notEqual(world.snapshot().demonstration.emission,before);
   const restored=normalizeLessonProgress(JSON.parse(JSON.stringify(p)));world.refresh(restored);assert(world.snapshot().demonstration.active);}
  if(n===4)assert(state.demonstration.verified);
  if(n===5){assert(!state.demonstration.active);assert.equal(state.demonstration.emission,rest);assert(!state.demonstration.motes);}
 }
 assert(world.snapshot().demonstration.archived&&world.snapshot().demonstration.verified);assert(!world.snapshot().demonstration.active);assert.deepEqual(world.snapshot().demonstration.objects,origin);assert(!lessonPhysicalRequirement(p,id));assert(!action(POTION_ACTORS.card).changed);advance(id,8);assert(lessonRecord(p,id).completed);
}
assert.deepEqual(p.potionPractice,{version:1,step:6,measureStep:13,identifyStep:13,lavenderStep:8,solarStep:8,orderStep:11,mixStep:6,timeStep:8,infusionStep:8,glowStep:9});
const location={version:1,room:POTION_SECTOR,x:layout.actors[0].x,z:layout.actors[0].z},portable={format:"Aurora.1",records:[location,{...base,lessonProgress:p},wallet,{version:1,hp:100,maxHp:100},null]};assert.deepEqual(validatePortableJourney(structuredClone(portable)),portable);
for(const field of ["infusionStep","glowStep"]){const invalid=structuredClone(portable);invalid.records[1].lessonProgress.potionPractice[field]=99;assert.throws(()=>validatePortableJourney(invalid),/incompatível/);}
const legacy=structuredClone(p);delete legacy.potionPractice.infusionStep;delete legacy.potionPractice.glowStep;assert(isValidLessonProgress(legacy));assert.equal(activePotionPracticeView(legacy).lesson,POTION_GLOW_ID);
world.refresh(original);assert(world.snapshot().instrument);assert.equal(scene.meshes.length,count);assert.equal(world.snapshot().triangles,2736);
world.dispose();parent.dispose();assert.equal(scene.meshes.length,0);scene.dispose();engine.dispose();
console.log("POTION_09_10_SEALED_INFUSION_MOTES_GLOW_RING_RESTORE_PHYSICAL_GATE_PORTABLE_PASS",JSON.stringify({steps:17,peak,tri,receipts:10}));
