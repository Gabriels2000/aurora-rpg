import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {NullEngine,Scene} from "@babylonjs/core";
import {CREATURE_S1_SPEC,CREATURE_S1_CASES,creatureExamView,creatureExamGrade,creatureExamTeacherAction,creatureExamPracticeAction,validCreatureExam,creatureS2Ready,creatureS2Authorized,recoverCreatureS2} from "./src/year1-creature-exam.js";
import {CREATURE_SECTOR,CREATURE_S2_IDS,CREATURE_EXERCISES,creatureStudyView,applyCreatureStudyAction,creatureStudyExpectedAnswer} from "./src/creature-study.js";
import {LESSONS,emptyLessonProgress,applyLessonAction as lessonAction,isValidLessonProgress,normalizeLessonProgress,lessonPhysicalRequirement} from "./src/lesson-engine.js";
import {applyLessonAction} from "./test-lesson-gesture-actions.mjs";
import {creatureAccess,creatureStory,creaturePlan} from "./test-creature-study-fixture.mjs";
import {academicBlocked,makeAcademicSector} from "./src/academic-sectors.js";
import {academicStateFor} from "./src/academic-access.js";
import {mountCreatureStudy} from "./src/creature-study-world.js";
import {calendarAction} from "./src/lote8-calendar.js";
import {teachingCheckpoint} from "./teaching-test-helpers.mjs";
import {narrativeFacts,emptyNarrativeProgress,normalizeNarrativeProgress,narrativeProgressCoherent} from "./src/narrative-engine.js";
import {validatePortableJourney} from "./src/journey.js";
import {year1Coverage} from "./src/year1-coverage.js";
import {createFacultyRoster} from "./src/school-population.js";
const canon=JSON.parse(readFileSync("./data/year1/exams.json")).semesterExams.find(e=>e.id===CREATURE_S1_SPEC.id);
assert.deepEqual(canon.scopeLessonIds,CREATURE_S1_SPEC.scope);assert.equal(canon.teacher,CREATURE_S1_SPEC.teacher);assert.equal(canon.calendarWeek,15);assert.deepEqual(canon.sections.map(s=>s.weight),[40,60]);
let lessons=emptyLessonProgress();
for(const id of CREATURE_S1_SPEC.scope){const l=LESSONS.find(l=>l.id===id);for(const s of l.stages)for(const a of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const r=applyLessonAction(lessons,id,{type:s.type==="dialogue"?"continue":"select",id:a});assert(r.ok,r.message);lessons=r.progress;}}
const pristine=structuredClone(lessons),wallet={version:1,studentCoins:0,cutsceneCompleted:true,inventory:[]};
let story={...creatureStory,academicAccess:creatureAccess,lessonProgress:lessons,narrativeProgress:emptyNarrativeProgress(),actionDay:2,actionBlockIndex:0};delete story.prepared;
while(story.actionDay<100){const period=story.actionBlockIndex,r=calendarAction(story,wallet,{type:period===11?"rest":"next-period",expectedDay:story.actionDay,expectedPeriod:period,ownBed:true,room:"residence-aurora",actor:"residence-rest"});assert(r.ok,r.message);story={...story,actionDay:r.actionDay,actionBlockIndex:r.actionBlockIndex,actionMinute:r.actionMinute,calendarProgress:r.calendarProgress};}
const cp=teachingCheckpoint(story,wallet,LESSONS.find(l=>l.id===CREATURE_S1_SPEC.scope.at(-1)));story=cp.story;const f=narrativeFacts(story,wallet);
const person=createFacultyRoster().find(p=>p.name===CREATURE_S1_SPEC.teacher),actor={kind:"teacher",id:"school-citizen-"+person.id,personId:person.id,label:person.name,roomId:CREATURE_S1_SPEC.teacherRoom,teaching:true,subject:"Introdução às Criaturas"};
const teach=(r,type,extra={},facts=f)=>creatureExamTeacherAction(r,facts,{confirmed:true,room:CREATURE_SECTOR,actor,type,...extra});
assert(!teach(undefined,"start",{confirmed:false}).changed);assert(!teach(undefined,"start",{actor:{...actor,teaching:false}}).changed);assert(!teach(undefined,"start",{}, {...f,actionDay:99}).changed);assert(!teach(undefined,"start",{}, {...f,completedLessonIds:f.completedLessonIds.slice(0,-1)}).changed);
const engine=new NullEngine(),scene=new Scene(engine),sector=makeAcademicSector(scene,CREATURE_SECTOR,academicStateFor(creatureAccess,creatureStory)),world=mountCreatureStudy(scene,sector.root,creaturePlan),layout=world.layout;
const act=(r,key,extra={})=>{const a=layout.actors.find(a=>a.key===key);return creatureExamPracticeAction(r,f,{actorId:a.id,position:a,room:CREATURE_SECTOR,layout,isBlocked:(x,z)=>academicBlocked(CREATURE_SECTOR,x,z,creaturePlan),...extra});};
let actions=0,peak=0;const models=new Set();
function play(r,recover=false){
 for(const [i,q] of CREATURE_S1_SPEC.questions.entries()){const v=creatureExamView(r,f);assert(!Object.hasOwn(v.question,"correct"));assert(!teach(r,"answer",{question:"wrong",answer:q.correct}).changed);r=teach(r,"answer",{question:q.id,answer:!recover&&i===0?q.options.find(o=>o.id!==q.correct).id:q.correct}).record;}
 for(const [i,c] of CREATURE_S1_CASES.entries())for(const [n,key] of c.route.entries()){
  const v=creatureExamView(r,f);assert.equal(v.step,n);world.refresh(lessons,v.visual);const status=world.status();assert.equal(status.activeReplicas.length,1);assert.equal(status.laterResident,2);assert.equal(status.practice.exam,true);models.add(status.activeReplicas[0]);peak=Math.max(peak,scene.meshes.find(m=>m.name===status.activeReplicas[0]).getTotalIndices()/3);assert(!act(r,key,{room:"hall"}).changed);assert(!act(r,key,{position:{x:0,z:0}}).changed);assert(!act(r,key,{isBlocked:()=>true}).changed);assert(!teach(r,"submit").changed);
  if(!recover&&i===0&&n===0){const wrong=act(r,"retreat");assert(wrong.changed&&!wrong.ok);r=wrong.record;}
  let result;
  if(key==="record"){const ask=act(r,key);assert(!ask.changed&&ask.choices.length===3);assert(!act(r,key,{type:"submit",answer:"invalid"}).changed);if(!recover&&i===1&&n===1){const bad=act(r,key,{type:"submit",answer:"infer"});assert(bad.changed&&!bad.ok);r=bad.record;}result=act(r,key,{type:"submit",answer:creatureStudyExpectedAnswer(c.index,n)[0]});}
  else result=act(r,key);
  assert(result.ok&&result.changed,result.message);actions++;r=JSON.parse(JSON.stringify(result.record));assert(validCreatureExam(r,f));assert(narrativeProgressCoherent({...story.narrativeProgress,semesterCreatureExam:r},f));
 }
 assert.equal(creatureExamView(r,f).state,"return");return r;
}
let r=teach(undefined,"start").record;assert(r);assert(!act(r,"observe").changed);r=play(r);assert.equal(creatureExamGrade(r,f),null);const first=teach(r,"submit");assert.deepEqual(first.grade,{theory:30,practice:56,total:86,attempt:1});assert(!teach(first.record,"submit").changed);
r=teach(first.record,"recover").record;assert.deepEqual(creatureExamGrade(r,f),first.grade);r=play(r,true);const final=teach(r,"submit");assert.deepEqual(final.grade,{theory:40,practice:60,total:100,attempt:2});assert.equal(actions,34);assert.equal(models.size,6);assert.deepEqual(lessons,pristine);
story={...story,narrativeProgress:{...story.narrativeProgress,semesterCreatureExam:final.record}};
const packet={format:"Aurora.1",records:[cp.position,story,wallet,null,null]};assert.deepEqual(validatePortableJourney(packet),packet);const forged={...final.record,steps:[0,0,6]},wrongStory={...story,narrativeProgress:{...story.narrativeProgress,semesterCreatureExam:forged}};assert(!validCreatureExam(forged,f));assert.throws(()=>validatePortableJourney({...packet,records:[cp.position,wrongStory,wallet,null,null]}));assert(!normalizeNarrativeProgress(wrongStory.narrativeProgress,f).semesterCreatureExam);assert.deepEqual(normalizeNarrativeProgress(story.narrativeProgress,f).semesterCreatureExam,final.record);assert.equal(year1Coverage(lessons,null,null,null,null,null,null,final.grade).rows.find(s=>s.id==="criaturas_intro").semesters[0].exam,"graded");
assert(!creatureS2Ready(final.record,f));
while(story.actionDay<114){const period=story.actionBlockIndex,r=calendarAction(story,wallet,{type:period===11?"rest":"next-period",expectedDay:story.actionDay,expectedPeriod:period,ownBed:true,room:"residence-aurora",actor:"residence-rest"});assert(r.ok,r.message);story={...story,actionDay:r.actionDay,actionBlockIndex:r.actionBlockIndex,actionMinute:r.actionMinute,calendarProgress:r.calendarProgress};}
const s2facts=narrativeFacts(story,wallet);assert(creatureS2Ready(final.record,s2facts));assert(!creatureS2Ready(undefined,s2facts));
let s2actions=0,s2wrong=0,s2peak=0;const s2models=new Set(),s2geometry=new Map(),blocked=(x,z)=>academicBlocked(CREATURE_SECTOR,x,z,creaturePlan);
for(const [offset,id] of CREATURE_S2_IDS.entries()){
 const index=14+offset,l=LESSONS.find(l=>l.id===id),ex=CREATURE_EXERCISES[index];
 for(const [n,s] of l.stages.entries())if(n!==7)for(const a of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const r=lessonAction(lessons,id,{type:s.type==="dialogue"?"continue":"select",id:a});assert(r.ok,r.message);lessons=r.progress;}
 assert.equal(lessonPhysicalRequirement(lessons,id)?.kind,"creature-study");assert(!lessonAction(lessons,id,{type:"select",id:l.stages[7].correct}).changed);
 assert(!creatureS2Authorized(lessons,undefined,s2facts));
 world.refresh(lessons);
 for(const [n,key] of ex.route.entries()){
  const a=layout.actors.find(a=>a.key===key),run=extra=>applyCreatureStudyAction(lessons,{registered:true,events:creatureAccess.events,actorId:a.id,room:CREATURE_SECTOR,position:a,layout,isBlocked:blocked,s2Authorized:creatureS2Ready(final.record,s2facts),supervised:true,...extra});
  assert(!run({supervised:false}).changed);assert(!run({s2Authorized:false}).changed);assert(!run({room:"hall"}).changed);assert(!run({position:{x:0,z:0}}).changed);
  const status=world.status();assert.equal(status.activeReplicas.length,1);assert.equal(status.laterResident,2);assert(status.inanimate);const active=scene.meshes.find(m=>m.name===status.activeReplicas[0]);assert(active.isEnabled());s2models.add(active.name);s2geometry.set(active.name,createHash("sha256").update(JSON.stringify([Array.from(active.getVerticesData("position")),Array.from(active.getVerticesData("color"))])).digest("hex"));s2peak=Math.max(s2peak,active.getTotalIndices()/3);
  let result=run({});if(key==="record"){assert(result.choices.length===3);const bad=run({type:"submit",answer:"infer"});assert(bad.changed&&!bad.ok);lessons=bad.progress;s2wrong++;result=run({type:"submit",answer:creatureStudyExpectedAnswer(index,n)[0]});}
  assert(result.changed&&result.ok,result.message);lessons=result.progress;world.refresh(lessons);s2actions++;assert(isValidLessonProgress(lessons));assert.deepEqual(normalizeLessonProgress(JSON.parse(JSON.stringify(lessons))),lessons);
 }
 assert(creatureStudyView(lessons,id).done);const r=lessonAction(lessons,id,{type:"select",id:l.stages[7].correct});assert(r.ok);lessons=r.progress;assert.equal(lessons.records[id].stage,8);
}
assert.equal(s2actions,80);assert.equal(s2wrong,28);assert.equal(s2models.size,28);assert.equal(new Set(s2geometry.values()).size,28);assert(s2peak<3000);assert.equal(scene.lights.length,0);
const s2story={...story,lessonProgress:lessons},s2packet={...packet,records:[cp.position,s2story,wallet,null,null]};
assert.deepEqual(validatePortableJourney(s2packet),s2packet);assert.throws(()=>validatePortableJourney({...s2packet,records:[cp.position,{...s2story,narrativeProgress:emptyNarrativeProgress()},wallet,null,null]}));
const recovered=recoverCreatureS2(lessons);assert.deepEqual(recovered,{...pristine,creatureStudy:{...pristine.creatureStudy,mistakes:lessons.creatureStudy.mistakes}});assert(isValidLessonProgress(recovered));
console.log("CREATURE_S2_FOURTEEN_LESSONS_80_ROUTE_ACTIONS_28_MODELS_EXAM_GATE_PORTABLE_PASS",{s2actions,s2wrong,models:s2models.size,s2peak});
world.refresh(lessons);assert(!world.status().practice.exam);world.dispose();sector.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.materials.length,0);scene.dispose();engine.dispose();
console.log("CREATURE_S1_14_LESSONS_40_60_THREE_REAL_MODELS_RECOVERY_STRICT_PORTABLE_PASS",{actions,models:models.size,peak,first:first.grade,final:final.grade,schedule:[story.actionDay,story.actionBlockIndex]});

// Test-only: reuse a record earned through this actual assessment action engine.
export const closureExamFixture=structuredClone(final.record);
