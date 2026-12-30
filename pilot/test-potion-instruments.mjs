import assert from "node:assert/strict";
import {NullEngine,Scene,TransformNode,Vector3} from "@babylonjs/core";
import {LESSONS,applyLessonAction,lessonRecord,lessonPhysicalRequirement,isValidLessonProgress,normalizeLessonProgress} from "./src/lesson-engine.js";
import {academicPlan,academicBlocked} from "./src/academic-sectors.js";
import {academicStateFromSave} from "./src/academic-access.js";
import {POTION_ACTORS,POTION_PHYSICAL_IDS,POTION_MIX_ID,POTION_TIME_ID,POTION_MIX_ACTIONS,POTION_TIME_ACTIONS,POTION_SECTOR,potionLabLayout,potionPracticeView,activePotionPracticeView,applyPotionLabAction,potionPracticeAuthorized} from "./src/potion-lab.js";
import {verifiedPotionCheckpoint,completePotionLabFixture,potionAcademicAccess} from "./test-potion-lab-fixture.mjs";
import {mountPotionLab} from "./src/potion-lab-world.js";
import {validatePortableJourney} from "./src/journey.js";
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,academicAccess:potionAcademicAccess};
const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};
const plan=academicPlan(POTION_SECTOR,academicStateFromSave(base,wallet)),layout=potionLabLayout(plan),blocked=(x,z)=>academicBlocked(POTION_SECTOR,x,z,plan);
let p=verifiedPotionCheckpoint();
function advance(id,end){const l=LESSONS.find(l=>l.id===id),r=lessonRecord(p,id);for(const s of l.stages.slice(r.stage,end))for(const k of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const res=applyLessonAction(p,id,{type:s.type==="dialogue"?"continue":"select",id:k});assert(res.ok);p=res.progress;}}
for(const id of POTION_PHYSICAL_IDS.slice(0,6)){advance(id,7);p=completePotionLabFixture(p,id);advance(id,8);}
const original=structuredClone(p),engine=new NullEngine(),scene=new Scene(engine),parent=new TransformNode("test",scene),world=mountPotionLab(scene,parent,plan);world.refresh(p);assert(world.snapshot().continuation);const count=scene.meshes.length;
const action=(actorId,override={})=>applyPotionLabAction(p,{registered:true,events:potionAcademicAccess.events,actorId,room:POTION_SECTOR,position:layout.actors.find(a=>a.id===actorId),layout,isBlocked:blocked,...override});
let peak=0,tri=0;
for(const [id,actions] of [[POTION_MIX_ID,POTION_MIX_ACTIONS],[POTION_TIME_ID,POTION_TIME_ACTIONS]]){
 assert(!potionPracticeView(p,id).ready);advance(id,7);assert(lessonPhysicalRequirement(p,id));assert(!applyLessonAction(p,id,{type:"select",id:id===POTION_MIX_ID?"hold":"review"}).changed);
 world.refresh(p);assert.equal(scene.meshes.length,count);assert.equal(world.snapshot().lesson,id);
 assert(!action(POTION_ACTORS.card,{events:[]}).changed);assert(!action(POTION_ACTORS.card,{position:{x:0,z:0}}).changed);
 for(const [n,actor] of actions.entries()){
  if(n===1||n===2){const wrong=action(POTION_ACTORS.gauge);assert(!wrong.changed&&!wrong.ok);}
  const r=action(actor);assert(r.ok&&r.changed,r.message);p=r.progress;world.applied(r,null,n*1000);const state=world.snapshot();
  assert(isValidLessonProgress(p)&&potionPracticeAuthorized(p,potionAcademicAccess.events));assert.equal(lessonRecord(p,id).stage,7);assert.equal(scene.meshes.length,count);assert.equal(scene.lights.length,0);
  peak=Math.max(peak,state.activeBatches);tri=Math.max(tri,state.triangles);assert(state.triangles<3000&&state.activeBatches<=12);
  if(id===POTION_MIX_ID&&n===1){assert.equal(state.instrument.distribution,"disperso");assert(state.instrument.motes&&state.instrument.surface);const previous=state.instrument.pointer;world.update(1900,new Vector3(layout.actors[4].x,0,layout.actors[4].z));assert.notDeepEqual(world.snapshot().instrument.pointer,previous);}
  if(id===POTION_MIX_ID&&n===2)assert.equal(state.instrument.distribution,"reorganizado");
  if(id===POTION_MIX_ID&&n===3){assert.equal(state.instrument.distribution,"uniforme");assert(!state.instrument.motes);}
  if(id===POTION_TIME_ID&&n===1)assert.equal(state.instrument.band,"intermediária");
  if(id===POTION_TIME_ID&&n===2)assert.equal(state.instrument.band,"azul");
  if(id===POTION_TIME_ID&&n===4)assert.equal(state.instrument.cycles,1);
  if(id===POTION_TIME_ID&&n===5)assert.equal(state.instrument.cycles,2);
  if(n===2||n===4){world.refresh(normalizeLessonProgress(JSON.parse(JSON.stringify(p))));const r=world.snapshot().instrument;assert.equal(r.distribution,state.instrument.distribution);assert.equal(r.band,state.instrument.band);assert.equal(r.cycles,state.instrument.cycles);}
 }
 assert(world.snapshot().instrument.archived&&world.snapshot().instrument.verified);assert(!lessonPhysicalRequirement(p,id));assert(!action(POTION_ACTORS.card).changed);advance(id,8);assert(lessonRecord(p,id).completed);
}
assert.deepEqual(p.potionPractice,{version:1,step:6,measureStep:13,identifyStep:13,lavenderStep:8,solarStep:8,orderStep:11,mixStep:6,timeStep:8});
const location={version:1,room:POTION_SECTOR,x:layout.actors[0].x,z:layout.actors[0].z},portable={format:"Aurora.1",records:[location,{...base,lessonProgress:p},wallet,{version:1,hp:100,maxHp:100},null]};assert.deepEqual(validatePortableJourney(structuredClone(portable)),portable);
for(const field of ["mixStep","timeStep"]){const invalid=structuredClone(portable);invalid.records[1].lessonProgress.potionPractice[field]=99;assert.throws(()=>validatePortableJourney(invalid),/incompatível/);}
const legacy=structuredClone(p);delete legacy.potionPractice.mixStep;delete legacy.potionPractice.timeStep;assert(isValidLessonProgress(legacy));assert.equal(activePotionPracticeView(legacy).lesson,POTION_TIME_ID);
world.refresh(original);assert(world.snapshot().continuation);assert.equal(scene.meshes.length,count);assert.equal(world.snapshot().triangles,2990);
world.dispose();parent.dispose();assert.equal(scene.meshes.length,0);scene.dispose();engine.dispose();
console.log("POTION_07_08_SYMBOLIC_CONSISTENCY_BAND_CYCLES_PHYSICAL_GATE_PORTABLE_PASS",JSON.stringify({steps:14,peak,tri,receipts:8}));
