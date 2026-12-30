import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {NullEngine,Scene,TransformNode,Vector3} from "@babylonjs/core";
import {LESSONS,emptyLessonProgress,applyLessonAction as rawAction,lessonRecord,isValidLessonProgress} from "./src/lesson-engine.js";
import {applyLessonAction,traceSample} from "./test-lesson-gesture-actions.mjs";
import {lessonGesture} from "./src/lesson-gesture.js";
import {PRACTICE_STATIONS,practiceAction,practiceActor} from "./src/practice-progress.js";
import {earnedPracticeReceipt} from "./test-practice-challenge-actions.mjs";
import {quickSpellAvailability,learnedQuickSpells} from "./src/quick-spells.js";
import {planLote8Magic} from "./src/lote8-magic-intent.js";
import {academicPlan,academicBlocked} from "./src/academic-sectors.js";
import {mountPracticeStations} from "./src/practice-stations.js";
import {createLote8CastPresentation} from "./src/lote8-magic-effects.js";
import {createLote8MagicReview} from "./src/lote8-magic-review.js";
const lesson=LESSONS.find(l=>l.id==="y1_magia_15"),s=PRACTICE_STATIONS.find(s=>s.spell==="refectio_minor");
const canon=JSON.parse(readFileSync("data/year1/lessons.json","utf8")).lessons.find(l=>l.id===lesson.id);
assert.equal(lesson.title,canon.activity.topic);assert.equal(lesson.teacher,canon.teacher);assert.deepEqual(lesson.prerequisites,canon.prerequisites);
assert(!rawAction(emptyLessonProgress(),lesson.id,{type:"continue"}).changed);
let progress=emptyLessonProgress();
for(const l of LESSONS.filter(l=>l.subjectId==="magia"&&Number(l.id.split("_").at(-1))<15))for(const stage of l.stages)for(const id of stage.type==="dialogue"?["continue"]:stage.type==="choice"?[stage.correct]:stage.order){
 const result=applyLessonAction(progress,l.id,{type:stage.type==="dialogue"?"continue":"select",id});assert(result.ok);progress=result.progress;
}
const old={version:1,completed:["ventus","motus","aqua","flamma_minor","aeris_levitas","sphaera","custodia_minor"]};const state=()=>({spellUnlocked:true,registered:true,accessEvents:["orientation-first-year"],lessonProgress:progress,spellPractice:old});
const pending=()=>quickSpellAvailability(state()).find(x=>x.id==="refectio_minor").status;
assert.equal(pending(),"locked");assert(!learnedQuickSpells(state()).some(s=>s.id==="refectio_minor"));
let gestures=0;
for(const [index,stage] of lesson.stages.entries())for(const id of stage.type==="dialogue"?["continue"]:stage.order){
 const r=lessonRecord(progress,lesson.id),pattern=lessonGesture(lesson.id,index,r.step,id);
 if(pattern){
  gestures++;assert(!rawAction(progress,lesson.id,{type:"select",id}).changed);
  const bad=rawAction(progress,lesson.id,{type:"gesture",id,points:traceSample(pattern).reverse()});assert(bad.changed&&!bad.ok);assert.equal(lessonRecord(bad.progress,lesson.id).step,r.step);progress=bad.progress;
 }
 const result=applyLessonAction(progress,lesson.id,{type:stage.type==="dialogue"?"continue":"select",id});assert(result.ok);progress=result.progress;
}
assert.equal(gestures,3);assert(lessonRecord(progress,lesson.id).completed&&isValidLessonProgress(progress));assert.equal(pending(),"practice_pending");
assert(!planLote8Magic({spell:s.spell,state:state(),mode:"review"}).ok);assert(!planLote8Magic({spell:s.spell,state:state(),kind:"free"}).ok);
for(const corrupted of [{version:1,completed:["refectio_minor"]},{version:1,completed:["refectio_minor","custodia_minor","sphaera","aeris_levitas","flamma_minor"]}])assert(!learnedQuickSpells({...state(),spellPractice:corrupted}).some(x=>x.id==="refectio_minor"));
const facts={registered:true,accessEvents:["orientation-first-year"],practiceLessons:[...old.completed,s.spell]},action={type:"cast",room:"academic-floor-4",actor:s.id,spell:s.spell};
assert(!practiceAction(undefined,facts,action).changed&&!practiceAction(undefined,facts,action).challengeRequired);const request=practiceAction(old,facts,action);assert(request.challengeRequired&&!request.changed);
const result=practiceAction(old,facts,{...action,challengeReceipt:earnedPracticeReceipt(s.spell)});assert(result.changed&&result.cast===s.spell);
const oldState={...state(),spellPractice:old};assert.deepEqual(learnedQuickSpells(oldState).map(x=>x.id),["lumen","clarus","ventus","motus","aqua","flamma_minor","aeris_levitas","sphaera","custodia_minor"]);
const full={...state(),spellPractice:{version:1,completed:[...old.completed,s.spell]}};
assert.deepEqual(learnedQuickSpells(full).map(x=>x.id),["lumen","clarus","ventus","motus","aqua","flamma_minor","aeris_levitas","sphaera","custodia_minor","refectio_minor"]);
const plan=academicPlan("academic-floor-4",{questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,prepared:true,litLanterns:["lantern1","lantern2","lantern3"],permissions:["academic-floor-4"]});
const blocked=(x,z)=>academicBlocked(plan.id,x,z,plan);assert(blocked(s.x,s.z)&&!blocked(s.approachX,s.z));
const origin=practiceActor(s);const args={spell:s.spell,state:state(),kind:"practice",room:plan.id,origin,actor:origin,authority:result,isBlocked:blocked};
const intent=planLote8Magic(args);assert(intent.ok&&intent.requiresCommit);assert.equal(intent.target.x,s.x);assert.equal(intent.target.z,s.z);
assert(!planLote8Magic({...args,actor:practiceActor(PRACTICE_STATIONS[0])}).ok);assert(!planLote8Magic({...args,room:"hall"}).ok);assert(!planLote8Magic({...args,origin:{x:0,z:0}}).ok);
const engine=new NullEngine(),scene=new Scene(engine),root=new TransformNode("test",scene),stations=mountPracticeStations(scene,root,plan);
const fx=createLote8CastPresentation(scene,{useLightPool:false});assert(!fx.playAuthorized(0,intent));assert(fx.playAuthorized(0,intent,{committed:true}));assert(fx.update(1400,new Vector3(s.approachX,1.4,s.z)));assert.equal(fx.status().variant,s.spell);assert(fx.status().practice.trailVisible);
stations.cast(s.spell,0);stations.update(700);assert(stations.snapshot().find(x=>x.id===s.id).fragmentGap>.35);stations.update(1450);assert(stations.snapshot().find(x=>x.id===s.id).fragmentGap>.10&&stations.snapshot().find(x=>x.id===s.id).fragmentGap<.25);stations.update(2000);assert(!stations.snapshot().find(x=>x.id===s.id).fragmentGap>.10&&stations.snapshot().find(x=>x.id===s.id).fragmentGap<.25);
fx.dispose();stations.dispose();root.dispose();const review=createLote8MagicReview(scene);assert(review.start(s.spell,full,0).ok);assert(review.update(1400));assert(review.status().response.refectioGap<.05);review.skip();review.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.lights.length,0);scene.dispose();engine.dispose();
console.log("REFECTIO_CANONICAL_LESSON_15_THREE_GESTURES_PRIOR_CUSTODIA_PROOF_EIGHTH_STATION_ASSEMBLY_AND_REVIEW_PASS");
