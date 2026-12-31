import assert from "node:assert/strict";
import {NullEngine,Scene,TransformNode} from "@babylonjs/core";
import {MAGIC_WORKSHOP_IDS,MAGIC_WORKSHOP,magicWorkshopView,magicWorkshopAuthorized,applyMagicWorkshopAction} from "./src/magic-workshop.js";
import {LESSONS,emptyLessonProgress,applyLessonAction,lessonRecord,lessonPhysicalRequirement,isValidLessonProgress,normalizeLessonProgress} from "./src/lesson-engine.js";
import {applyLessonAction as fixtureAction} from "./test-lesson-gesture-actions.mjs";
import {magicWorkshopFixture,magicWorkshopContextFixture,practiceReceipt} from "./test-magic-workshop-fixture.mjs";
import {practiceChallengeProfile,verifiedPracticeChallenge} from "./src/practice-challenge.js";
import {mountPracticeStations} from "./src/practice-stations.js";
import {planLote8Magic} from "./src/lote8-magic-intent.js";
import {validatePortableJourney} from "./src/journey.js";
import {emptyNarrativeProgress} from "./src/narrative-engine.js";
import {castleMagicAction,castleMagicTarget} from "./src/castle-magic-progress.js";
let p=emptyLessonProgress();
for(const l of LESSONS.filter(l=>l.subjectId==="magia"&&Number(l.id.split("_").at(-1))<=21))
 for(const s of l.stages)for(const id of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const r=fixtureAction(p,l.id,{type:s.type==="dialogue"?"continue":"select",id});assert(r.ok,r.message);p=r.progress;}
assert.equal(p.magicWorkshop.steps.length,18);assert.deepEqual(normalizeLessonProgress(p),p);
const prior=structuredClone(p),f=magicWorkshopFixture(p),engine=new NullEngine(),scene=new Scene(engine),root=new TransformNode("magic-course",scene),world=mountPracticeStations(scene,root,f.plan),report=[];
const tri=()=>scene.meshes.reduce((n,m)=>n+m.getTotalIndices()/3,0),initialTri=tri(),meshes=scene.meshes.length;let time=100;
assert(practiceChallengeProfile("course_large_motus").aim.max-practiceChallengeProfile("course_large_motus").aim.min>practiceChallengeProfile("course_small_motus").aim.max-practiceChallengeProfile("course_small_motus").aim.min);
for(const id of MAGIC_WORKSHOP_IDS.slice(6)){
 const l=LESSONS.find(l=>l.id===id);
 for(const [i,s] of l.stages.entries()){
  if([3,4,7].includes(i)){
   assert(lessonPhysicalRequirement(p,id));assert(!applyLessonAction(p,id,{type:"select",id:s.correct}).changed);
   let v;while((v=magicWorkshopView(p,id))){
    const {task,station}=v,common=magicWorkshopContextFixture(v,f),act=x=>applyMagicWorkshopAction(p,{...common,...x});
    assert(!act({events:[]}).changed);assert(!act({room:"wrong-room"}).changed);assert(!act({position:{x:common.position.x+5,z:common.position.z}}).changed);assert(!act({isBlocked:()=>true}).changed);assert(!act({practice:undefined}).changed);
    let result;
    if(task.kind==="castle"){
     assert(!act({type:"verify",castle:undefined}).changed);
     const t=castleMagicTarget(task.target);assert(f.castle.completed.includes(t.id));assert(!castleMagicAction(f.castle,f.practice,f.facts,{type:"cast",actor:t.id,spell:t.spell,room:t.room,position:{...t,y:0}}).changed);
     assert(!act({type:"verify",castle:{version:1,completed:f.castle.completed.filter(x=>x!==t.id)}}).changed);
     result=act({type:"verify",castle:f.castle});

    }else if(task.kind==="inspect"){assert(!act({supervised:false}).changed);assert(!act({type:"cast",spell:task.spell}).changed);result=act({type:"interact"});}
    else{
     assert(!act({supervised:false}).changed);if(task.pose)assert(!act({yaw:common.yaw+Math.PI}).changed);
     assert(act({}).challengeRequired);assert(!act({type:"cast",spell:task.spell,receipt:{spell:task.profile}}).changed);
     const receipt=practiceReceipt(task.profile,true);assert(verifiedPracticeChallenge(receipt,task.profile));assert(!verifiedPracticeChallenge(receipt,task.spell));assert(!act({type:"cast",spell:"lumen",receipt}).changed);
     result=act({type:"cast",spell:task.spell,receipt});
     const state={registered:true,spellUnlocked:true,lessonProgress:p,spellPractice:f.practice,accessEvents:f.access.events};
     const intent=planLote8Magic({state,kind:"practice",spell:task.spell,room:common.room,origin:common.position,actor:common.actor,authority:result,isBlocked:common.isBlocked});
     assert(intent.ok,intent.message);assert(intent.requiresCommit);
     const before=world.snapshot().find(s=>s.id===station.id);world.cast(task.spell,time);world.update(time+3500);const after=world.snapshot().find(s=>s.id===station.id);assert.equal(after.casts,before.casts+1);assert(after.done);
     report.push({id,stage:i,spell:task.spell,profile:task.profile,response:after});time+=4000;
    }
    assert(result.ok&&result.changed,result.message);p=result.progress;assert(isValidLessonProgress(p));assert(magicWorkshopAuthorized(p,f.access.events,f.practice,f.castle));p=normalizeLessonProgress(JSON.parse(JSON.stringify(p)));
   }
  }
  const r=applyLessonAction(p,id,{type:s.type==="dialogue"?"continue":"select",id:s.correct??"continue"});assert(r.ok,r.message);p=r.progress;
 }
 assert(lessonRecord(p,id).completed);
}
assert.equal(scene.meshes.length,meshes);assert.equal(tri(),initialTri);assert.equal(scene.lights.length,0);
for(const [id,r] of Object.entries(prior.records))assert.deepEqual(p.records[id],r);
const story={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,academicAccess:f.access,lessonProgress:p,narrativeProgress:{...emptyNarrativeProgress(),spellPractice:f.practice,castleMagic:f.castle}},wallet={version:1,studentCoins:0,cutsceneCompleted:true,inventory:[]},packet={format:"Aurora.1",records:[{version:1,room:"academic-floor-4",x:-10.8,z:-18.5},story,wallet,null,null]};assert.deepEqual(validatePortableJourney(packet),packet);
assert.equal(p.magicWorkshop.steps.length,39);assert.deepEqual(p.magicWorkshop.steps.slice(0,18),prior.magicWorkshop.steps);
assert(p.magicWorkshop.steps.slice(18).every(n=>n>0));
const forged=structuredClone(p);forged.magicWorkshop.steps[18]=0;assert(!isValidLessonProgress(forged));const recovered=normalizeLessonProgress(forged);assert(lessonRecord(recovered,MAGIC_WORKSHOP_IDS[5]).completed);assert.equal(lessonRecord(recovered,MAGIC_WORKSHOP_IDS[6]).stage,3);assert(!recovered.records[MAGIC_WORKSHOP_IDS[7]]);assert(isValidLessonProgress(recovered));
const legacy=structuredClone(p);legacy.magicWorkshop.steps=legacy.magicWorkshop.steps.slice(0,18);assert(!isValidLessonProgress(legacy));assert(isValidLessonProgress(normalizeLessonProgress(legacy)));
assert(practiceChallengeProfile("course_feedback_motus").aim.max-practiceChallengeProfile("course_feedback_motus").aim.min>practiceChallengeProfile("course_retry_motus").aim.max-practiceChallengeProfile("course_retry_motus").aim.min);
const fake=structuredClone(packet);delete fake.records[1].narrativeProgress.castleMagic;assert.throws(()=>validatePortableJourney(fake));
world.dispose();root.dispose();assert.equal(scene.meshes.length,0);scene.dispose();engine.dispose();
console.log("MAGIC_WORKSHOP_22_28_FINAL_SAFE_SEQUENCE_FIELD_GUIDE_RECEIPTS_PORTABLE_PASS",JSON.stringify({tasks:p.magicWorkshop.steps.slice(18).reduce((a,b)=>a+b,0),casts:report.length,tri:initialTri,steps:p.magicWorkshop.steps}));
