import assert from "node:assert/strict";
import {NullEngine,Scene} from "@babylonjs/core";
import {LESSONS,emptyLessonProgress,applyLessonAction,lessonPhysicalRequirement,isValidLessonProgress,normalizeLessonProgress} from "./src/lesson-engine.js";
import {CREATURE_STUDY_IDS,CREATURE_EXERCISES,CREATURE_SECTOR,creatureStudyLayout,creatureStudyView,creatureStudyExpectedAnswer,applyCreatureStudyAction,validCreatureStudy,creatureStudyAuthorized} from "./src/creature-study.js";
import {creaturePlan,creatureAccess,creatureStory,completeCreatureStudyFixture} from "./test-creature-study-fixture.mjs";
import {academicBlocked,makeAcademicSector} from "./src/academic-sectors.js";
import {academicStateFor} from "./src/academic-access.js";
import {mountCreatureStudy} from "./src/creature-study-world.js";
import {validatePortableJourney} from "./src/journey.js";
const engine=new NullEngine(),scene=new Scene(engine),sector=makeAcademicSector(scene,CREATURE_SECTOR,academicStateFor(creatureAccess,creatureStory)),baseline=scene.meshes.length,world=mountCreatureStudy(scene,sector.root,creaturePlan),layout=creatureStudyLayout(creaturePlan);
const blocked=(x,z)=>academicBlocked(CREATURE_SECTOR,x,z,creaturePlan);assert(layout.actors.every(a=>!blocked(a.x,a.z)));assert(blocked(layout.desk.x,layout.desk.z));assert.equal(scene.meshes.length,baseline+14);
let p=emptyLessonProgress(),actions=0,wrong=0,peakTriangles=0;const activeNames=[];
const teach=(id,final=false)=>{
 const l=LESSONS.find(x=>x.id===id);assert(l&&l.teacher==="Morgana Whitethorn");for(const [n,s] of l.stages.entries()){if(final?n!==7:n===7)continue;for(const a of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const r=applyLessonAction(p,id,{type:s.type==="dialogue"?"continue":"select",id:a});assert(r.ok,r.message);p=r.progress;}}
};
const act=(key,extra={})=>{const a=layout.actors.find(a=>a.key===key);return applyCreatureStudyAction(p,{registered:true,events:creatureAccess.events,actorId:a.id,room:CREATURE_SECTOR,position:a,layout,isBlocked:blocked,...extra});};
for(const id of CREATURE_STUDY_IDS.slice(0,12)){teach(id);p=completeCreatureStudyFixture(p,id);teach(id,true);}
assert.deepEqual(p.creatureStudy.steps,[5,4,5,6,5,5,5,5,4,5,5,6]);const old=structuredClone(p),oldRecords=structuredClone(old.records);
assert(!applyLessonAction(p,CREATURE_STUDY_IDS[13],{type:"continue",id:"continue"}).changed);
const wallet={version:1,studentCoins:0,cutsceneCompleted:true,inventory:[]},position={version:1,room:CREATURE_SECTOR,x:layout.actors[0].x,z:layout.actors[0].z};
function portable(q=p){const story={...creatureStory,academicAccess:creatureAccess,lessonProgress:q};delete story.prepared;return {format:"Aurora.1",records:[position,story,wallet,null,null]};}
for(const [i,id] of CREATURE_STUDY_IDS.slice(0,14).entries()){
 if(i<12)continue;
 const l=LESSONS.find(l=>l.id===id),ex=CREATURE_EXERCISES[i];teach(id);const ready=creatureStudyView(p,id);assert.equal(ready.step,0);if(i===12)assert.equal(p.creatureStudy.steps.length,12);
 assert.equal(lessonPhysicalRequirement(p,id)?.kind,"creature-study");
 assert(!applyLessonAction(p,id,{type:"select",id:l.stages[7].correct}).changed);
 assert(!act(ex.route[0],{registered:false}).changed);
 assert(!act(ex.route[0],{events:[]}).changed);
 assert(!act(ex.route[0],{room:"hall"}).changed);
 assert(!act(ex.route[0],{position:{x:0,z:0}}).changed);
 world.refresh(p);assert.equal(world.status().laterResident,2);assert.equal(world.status().activeReplicas.length,1);const modelA=world.status().activeReplicas[0],rest=Array.from(scene.meshes.find(m=>m.name===modelA).getVerticesData("position"));
 for(let n=0;n<ex.route.length;n++){
  const v=creatureStudyView(p,id);assert.equal(v.step,n);
  const wrongMark=act(v.next==="retreat"?"observe":"retreat");assert(!wrongMark.changed&&!wrongMark.ok);
  let result;if(v.next==="record"){
   const ask=act("record");assert.equal(ask.choices.length,3);assert(!ask.changed);
   const bad=act("record",{type:"submit",answer:"infer"});assert(!bad.ok&&bad.changed);p=bad.progress;wrong++;
   result=act("record",{type:"submit",answer:creatureStudyExpectedAnswer(i,n)[0]});
  }else result=act(v.next);
  assert(result.ok&&result.changed,result.message);p=result.progress;actions++;assert.equal(p.creatureStudy.steps.length,14);world.refresh(p);
  assert.deepEqual(normalizeLessonProgress(p),p);assert(isValidLessonProgress(p));assert.deepEqual(validatePortableJourney(portable()),portable());
  const a=world.status();assert.equal(a.activeReplicas.length,1);assert.equal(a.laterResident,2);assert.equal(scene.meshes.length,baseline+16);assert.equal(scene.lights.length,0);
  const active=scene.meshes.find(m=>m.name===a.activeReplicas[0]);assert(active&&active.isEnabled());if(i===12&&v.step+1>=ex.modelSwitchAt){const pos=Array.from(active.getVerticesData("position"));assert.deepEqual(pos.slice(0,rest.length),rest,"original specimen and markers unchanged; only record strokes appended");}peakTriangles=Math.max(peakTriangles,active.getTotalIndices()/3);
 }
 assert.notEqual(world.status().activeReplicas[0],modelA);activeNames.push(modelA,world.status().activeReplicas[0]);assert(creatureStudyView(p,id).done);
 teach(id,true);assert.equal(p.records[id].stage,8);
}
assert.equal(actions,11);assert.equal(wrong,4);assert.deepEqual(p.creatureStudy.steps,[5,4,5,6,5,5,5,5,4,5,5,6,5,6]);assert.equal(new Set(activeNames).size,4);assert(peakTriangles<3000);assert.deepEqual(Object.fromEntries(Object.keys(oldRecords).map(k=>[k,p.records[k]])),oldRecords);assert(!creatureStudyAuthorized(p,[]));
const forged=structuredClone(p);forged.creatureStudy.steps[13]=1;
assert(!validCreatureStudy(forged.creatureStudy,forged.records));assert(!isValidLessonProgress(forged));assert.throws(()=>validatePortableJourney(portable(forged)));
const recovered=normalizeLessonProgress(forged);assert(isValidLessonProgress(recovered));assert.equal(recovered.records[CREATURE_STUDY_IDS[12]].stage,8);assert.equal(recovered.records[CREATURE_STUDY_IDS[13]].stage,3);assert.equal(recovered.creatureStudy.steps[13],0);assert.deepEqual(Object.fromEntries(Object.keys(oldRecords).map(k=>[k,recovered.records[k]])),oldRecords);
const absent=structuredClone(p);delete absent.creatureStudy;assert(!isValidLessonProgress(absent));assert(isValidLessonProgress(normalizeLessonProgress(absent)));
const legacy=structuredClone(old);legacy.creatureStudy.steps=legacy.creatureStudy.steps.slice(0,12);assert(isValidLessonProgress(legacy));assert.deepEqual(validatePortableJourney(portable(legacy)),portable(legacy));
world.dispose();sector.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.materials.length,0);scene.dispose();engine.dispose();console.log("CREATURE_13_14_TWO_REAL_STATIONS_11_ACTIONS_4_WRONG_UNCHANGED_MODEL_12_TO_14_STRICT_RECEIPT_PORTABLE_PASS",{actions,wrong,peakTriangles,models:activeNames});
