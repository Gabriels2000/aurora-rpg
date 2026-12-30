import assert from "node:assert/strict";
import {NullEngine,Scene,TransformNode,Vector3} from "@babylonjs/core";
import {academicPlan,academicBlocked,academicLocation} from "./src/academic-sectors.js";
import {academicStateFromSave,emptyAcademicAccess,grantAcademicAccess} from "./src/academic-access.js";
import {emptyLessonProgress,applyLessonAction,lessonRecord,completedLessons,isValidLessonProgress,normalizeLessonProgress} from "./src/lesson-engine.js";
import {validatePortableJourney} from "./src/journey.js";
import {POTION_ACTORS,POTION_LESSON_ID,POTION_SECTOR,potionLabLayout,potionPracticeView,applyPotionLabAction,potionPracticeAuthorized} from "./src/potion-lab.js";
import {createPotionPourPose} from "./src/potion-pour-pose.js";
import {mountPotionLab} from "./src/potion-lab-world.js";
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true};
const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};
const grant=grantAcademicAccess(emptyAcademicAccess(),{...base,prepared:true},{sectorId:"garden",actorId:"greenhouse-1"});assert(grant.changed);
const academic=academicStateFromSave({...base,academicAccess:grant.progress},wallet),plan=academicPlan(POTION_SECTOR,academic),layout=potionLabLayout(plan);
const blocked=(x,z)=>academicBlocked(POTION_SECTOR,x,z,plan);assert(layout);assert.equal(layout.actors.length,6);
for(const a of layout.actors){assert(!blocked(a.x,a.z),a.id);assert.equal(academicLocation(POTION_SECTOR,a.x,a.z,plan).id,"laboratorio_de_pocoes");}
let progress=emptyLessonProgress();
const action=(actorId,override={})=>{const actor=layout.actors.find(a=>a.id===actorId);return applyPotionLabAction(progress,{registered:true,events:grant.progress.events,room:POTION_SECTOR,actorId,position:actor,layout,isBlocked:blocked,...override});};
assert(!action(POTION_ACTORS.card).changed);
for(let n=0;n<3;n++){const r=applyLessonAction(progress,POTION_LESSON_ID,{type:"continue"});assert(r.changed&&r.ok);progress=r.progress;}
assert.equal(lessonRecord(progress,POTION_LESSON_ID).stage,3);assert.equal(completedLessons(progress).length,0);
assert(!action(POTION_ACTORS.card,{events:[]}).changed);assert(!action(POTION_ACTORS.card,{position:{x:0,z:0}}).changed);assert(!action(POTION_ACTORS.card,{room:"hall"}).changed);assert(!action(POTION_ACTORS.card,{isBlocked:()=>true}).changed);
assert(!action(POTION_ACTORS.pot).changed);assert(!action(POTION_ACTORS.decoy).changed);
const engine=new NullEngine(),scene=new Scene(engine),parent=new TransformNode("real-sector",scene),world=mountPotionLab(scene,parent,plan);assert(world);world.refresh(progress);assert.equal(world.snapshot().step,0);
const sequence=[POTION_ACTORS.card,POTION_ACTORS.a,POTION_ACTORS.pot,POTION_ACTORS.b,POTION_ACTORS.pot,POTION_ACTORS.gauge];let t=0;
for(const id of sequence){
 const r=action(id);assert(r.changed&&r.ok,r.message);progress=r.progress;
 assert(isValidLessonProgress(progress)&&potionPracticeAuthorized(progress,grant.progress.events));
 const actor=layout.actors.find(a=>a.id===id),position=new Vector3(actor.x,0,actor.z),hand=new Vector3(actor.x+.2,.95,actor.z);
 t+=1800;world.applied(r,hand,t);world.update(t+1000,position,hand,0);
 const mid=world.snapshot();
 if([2,4].includes(r.step)){const item=r.step===2?"a":"b";assert.equal(mid.carrying,item);assert.deepEqual(mid.vessels[item].position,[hand.x,hand.y-.09,hand.z]);}
 if([3,5].includes(r.step)){assert(mid.pouring);assert(mid.bubbles);assert(mid.gripPoint);const v=mid.vessels[r.step===3?"a":"b"].position;assert(Math.abs(Math.hypot(v[0]-hand.x,v[1]-hand.y,v[2]-hand.z)-.12)<.01);}
 world.update(t+1650,position,hand,0);
 assert.equal(world.snapshot().step,r.step);assert(!world.snapshot().pouring);
 if(r.step===3)assert(!world.snapshot().vessels.a.visible);
 if(r.step===5)assert(!world.snapshot().vessels.b.visible);
 if(r.step===1)assert(!action(POTION_ACTORS.b).changed);
 assert.equal(lessonRecord(progress,POTION_LESSON_ID).stage,3,"physical exercise cannot grant classroom lesson");
}
assert(potionPracticeView(progress).done);assert(!action(POTION_ACTORS.gauge).changed);assert.equal(completedLessons(progress).length,0);
const finalVisual=world.snapshot();assert.equal(finalVisual.liquidColor,"#55D4EC");assert(finalVisual.activeBatches<=7);assert(finalVisual.triangles<3000);assert.equal(scene.lights.length,0);
world.refresh(progress);assert.equal(world.snapshot().liquidColor,finalVisual.liquidColor);assert.equal(world.snapshot().step,6);
const pos={version:1,room:POTION_SECTOR,x:layout.actors[0].x,z:layout.actors[0].z};
const story={...base,academicAccess:grant.progress,lessonProgress:progress};
const portable={format:"Aurora.1",records:[pos,story,wallet,{version:1,hp:100,maxHp:100},null]};
assert.deepEqual(validatePortableJourney(structuredClone(portable)),portable);
const tampered=structuredClone(portable);tampered.records[1].lessonProgress.records[POTION_LESSON_ID].stage=2;assert.throws(()=>validatePortableJourney(tampered),/incompatível/);
const unauthorized=structuredClone(portable);delete unauthorized.records[1].academicAccess;
unauthorized.records[0]={version:1,room:"court",x:0,z:10};assert.throws(()=>validatePortableJourney(unauthorized),/incompatível/);
const normalized=normalizeLessonProgress({...progress,potionPractice:{version:1,step:99}});assert(!normalized.potionPractice);assert.equal(lessonRecord(normalized,POTION_LESSON_ID).stage,3);
const next=applyLessonAction(progress,"y1_historia_01",{type:"continue"});assert(next.changed);assert.deepEqual(next.progress.potionPractice,progress.potionPractice);
// Test the physical shoulder-elbow chain and restoration independent of
// the authored camera. The browser additionally tests the actual GLB.
const spine=new TransformNode("spine",scene);spine.position.set(0,1,0);
const upper=new TransformNode("upper_arm.R",scene);upper.parent=spine;upper.position.set(.28,.6,0);upper.rotation.z=Math.PI*.85;
const fore=new TransformNode("forearm.R",scene);fore.parent=upper;fore.position.y=.39;
const hand=new TransformNode("hand.R",scene);hand.parent=fore;hand.position.y=.24;
let restored=0;const rig=createPotionPourPose(hand,{idle:{stop(){},start(){restored++}}});assert(rig?.begin());const prior=hand.getAbsolutePosition().clone();
const wanted=new Vector3(.32,1.68,.44),posed=rig.update(wanted,1);assert(posed&&Vector3.Distance(posed,wanted)<.09,JSON.stringify({wanted:wanted.asArray(),posed:posed?.asArray()}));assert(Vector3.Distance(prior,posed)>.10);assert(rig.active);rig.end();assert(!rig.active&&restored===1);spine.dispose();
world.dispose();parent.dispose();assert.equal(scene.meshes.length,0);assert(scene.materials.every(m=>!m.name.startsWith("Poções")));scene.dispose();engine.dispose();
console.log("POTION_LAB_SIX_PHYSICAL_ACTORS_INGREDIENT_CARRY_POUR_REACTION_BLUE_GAUGE_PORTABLE_NO_REWARD_PASS",JSON.stringify({batches:finalVisual.activeBatches,triangles:finalVisual.triangles,steps:progress.potionPractice.step,lessonStage:lessonRecord(progress,POTION_LESSON_ID).stage}));
