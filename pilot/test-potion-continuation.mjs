import assert from "node:assert/strict";
import {NullEngine,Scene,TransformNode,Vector3} from "@babylonjs/core";
import {LESSONS,applyLessonAction,lessonRecord,lessonPhysicalRequirement,isValidLessonProgress,normalizeLessonProgress} from "./src/lesson-engine.js";
import {academicPlan,academicBlocked} from "./src/academic-sectors.js";
import {academicStateFromSave} from "./src/academic-access.js";
import {POTION_ACTORS,POTION_PHYSICAL_IDS,POTION_SOLAR_ID,POTION_ORDER_ID,POTION_SOLAR_ACTIONS,POTION_ORDER_ACTIONS,POTION_SECTOR,potionLabLayout,potionPracticeView,activePotionPracticeView,applyPotionLabAction,potionPracticeAuthorized} from "./src/potion-lab.js";
import {verifiedPotionCheckpoint,completePotionLabFixture,potionAcademicAccess} from "./test-potion-lab-fixture.mjs";
import {mountPotionLab} from "./src/potion-lab-world.js";
import {validatePortableJourney} from "./src/journey.js";
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,academicAccess:potionAcademicAccess};
const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};
const plan=academicPlan(POTION_SECTOR,academicStateFromSave(base,wallet)),layout=potionLabLayout(plan),blocked=(x,z)=>academicBlocked(POTION_SECTOR,x,z,plan);
let p=verifiedPotionCheckpoint();
function advance(id,end){const l=LESSONS.find(l=>l.id===id),r=lessonRecord(p,id);for(const s of l.stages.slice(r.stage,end))for(const k of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const res=applyLessonAction(p,id,{type:s.type==="dialogue"?"continue":"select",id:k});assert(res.ok);p=res.progress;}}
for(const id of POTION_PHYSICAL_IDS.slice(0,4)){advance(id,7);p=completePotionLabFixture(p,id);advance(id,8);}
const original=structuredClone(p),engine=new NullEngine(),scene=new Scene(engine),parent=new TransformNode("test",scene),world=mountPotionLab(scene,parent,plan);world.refresh(p);assert(world.snapshot().lavender);const count=scene.meshes.length;
const action=(actorId,override={})=>applyPotionLabAction(p,{registered:true,events:potionAcademicAccess.events,actorId,room:POTION_SECTOR,position:layout.actors.find(a=>a.id===actorId),layout,isBlocked:blocked,...override});
let peak=0,tri=0;
for(const [id,actions] of [[POTION_SOLAR_ID,POTION_SOLAR_ACTIONS],[POTION_ORDER_ID,POTION_ORDER_ACTIONS]]){
 assert(!potionPracticeView(p,id).ready);advance(id,7);assert(lessonPhysicalRequirement(p,id));assert(!applyLessonAction(p,id,{type:"select",id:id===POTION_SOLAR_ID?"hold":"fix"}).changed);
 world.refresh(p);assert.equal(scene.meshes.length,count);assert.equal(world.snapshot().lesson,id);const origins=world.snapshot().continuation.objects;
 assert(!action(POTION_ACTORS.card,{events:[]}).changed);assert(!action(POTION_ACTORS.card,{position:{x:0,z:0}}).changed);
 for(const [n,actor] of actions.entries()){
  if(n===1||(id===POTION_SOLAR_ID&&n===4)){const wrong=action(id===POTION_SOLAR_ID?POTION_ACTORS.a:POTION_ACTORS.b);assert(!wrong.changed&&!wrong.ok);}
  const r=action(actor);assert(r.ok&&r.changed,r.message);p=r.progress;world.applied(r,null,n*1000);const state=world.snapshot();
  assert(isValidLessonProgress(p)&&potionPracticeAuthorized(p,potionAcademicAccess.events));assert.equal(lessonRecord(p,id).stage,7);assert.equal(scene.meshes.length,count);assert.equal(scene.lights.length,0);
  peak=Math.max(peak,state.activeBatches);tri=Math.max(tri,state.triangles);assert(state.triangles<3000&&state.activeBatches<=12);
  if(state.carrying){const hand=new Vector3(-12.15,1.35,-8.6);world.update(n*1000+10,new Vector3(-12.15,0,-8.6),hand,0);assert.deepEqual(world.snapshot().continuation.objects[state.carrying],[-12.15,1.26,-8.6]);}
  if(id===POTION_SOLAR_ID&&n===4)assert.equal(state.continuation.property,"não documentada");
  if(id===POTION_ORDER_ID&&n===4){assert.deepEqual(state.continuation.placed,["a","b"]);assert.notDeepEqual(state.continuation.objects.a,state.continuation.objects.b);assert(!state.continuation.verified);}
  if(id===POTION_ORDER_ID&&n===5)assert(state.continuation.verified);
  if(n===2||n===4){const restored=normalizeLessonProgress(JSON.parse(JSON.stringify(p)));world.refresh(restored);assert.deepEqual(world.snapshot().continuation.placed,state.continuation.placed);}
 }
 assert(world.snapshot().continuation.archived);assert.deepEqual(world.snapshot().continuation.objects,origins);assert(!lessonPhysicalRequirement(p,id));assert(!action(POTION_ACTORS.card).changed);advance(id,8);assert(lessonRecord(p,id).completed);
}
assert.deepEqual(p.potionPractice,{version:1,step:6,measureStep:13,identifyStep:13,lavenderStep:8,solarStep:8,orderStep:11});
const location={version:1,room:POTION_SECTOR,x:layout.actors[0].x,z:layout.actors[0].z},portable={format:"Aurora.1",records:[location,{...base,lessonProgress:p},wallet,{version:1,hp:100,maxHp:100},null]};assert.deepEqual(validatePortableJourney(structuredClone(portable)),portable);
for(const field of ["solarStep","orderStep"]){const invalid=structuredClone(portable);invalid.records[1].lessonProgress.potionPractice[field]=99;assert.throws(()=>validatePortableJourney(invalid),/incompatível/);}
const legacy=structuredClone(p);delete legacy.potionPractice.solarStep;delete legacy.potionPractice.orderStep;assert(isValidLessonProgress(legacy));assert.equal(activePotionPracticeView(legacy).lesson,POTION_ORDER_ID);
world.refresh(original);assert(world.snapshot().lavender);assert.equal(scene.meshes.length,count);assert.equal(world.snapshot().triangles,2982);
world.dispose();parent.dispose();assert.equal(scene.meshes.length,0);scene.dispose();engine.dispose();
console.log("POTION_05_06_CANON_SOLAR_UNKNOWN_PROPERTY_ORDER_SEPARATE_PHYSICAL_GATE_PORTABLE_PASS",JSON.stringify({steps:19,peak,tri,receipts:6}));
