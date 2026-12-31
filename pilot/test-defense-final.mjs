import {selectExamSemester,simultaneousExamAttempts} from "./src/semester-exam-selection.js";
import {validatePortableJourney} from "./src/journey.js";
import {year1Coverage} from "./src/year1-coverage.js";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {NullEngine,Scene,TransformNode} from "@babylonjs/core";
import {DEFENSE_S1_SPEC,DEFENSE_S1_CASES,defenseExamActors,defenseExamTeacherAction,defenseExamPracticeAction} from "./src/year1-defense-exam.js";
import {DEFENSE_S2_SPEC,DEFENSE_S2_CASES,defenseFinalTeacherAction,defenseFinalPracticeAction,defenseFinalView,defenseFinalGrade,validDefenseFinal,validDefenseFinalShape,cloneDefenseFinal} from "./src/year1-defense-final.js";
import {LESSONS,emptyLessonProgress} from "./src/lesson-engine.js";
import {applyLessonAction,traceSample} from "./test-lesson-gesture-actions.mjs";
import {mountDefensePractice} from "./src/defense-practice-world.js";
import {academicPlan,academicBlocked} from "./src/academic-sectors.js";
import {academicStateFromSave,emptyAcademicAccess,grantAcademicAccess} from "./src/academic-access.js";
import {calendarAction} from "./src/lote8-calendar.js";
import {narrativeFacts,emptyNarrativeProgress,narrativeProgressCoherent,normalizeNarrativeProgress} from "./src/narrative-engine.js";
const canon=JSON.parse(readFileSync("./data/year1/exams.json")).semesterExams.find(e=>e.id===DEFENSE_S2_SPEC.id);
assert.deepEqual(canon.scopeLessonIds,DEFENSE_S2_SPEC.scope);assert.equal(canon.calendarWeek,31);assert.deepEqual(canon.sections.map(s=>s.weight),[40,60]);assert.equal(canon.teacher,DEFENSE_S2_SPEC.teacher);
const wallet={version:1,studentCoins:0,cutsceneCompleted:true,inventory:[]};let story={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,narrativeProgress:emptyNarrativeProgress(),lessonProgress:emptyLessonProgress()};
let access=emptyAcademicAccess();for(const [sectorId,actorId] of [["academic-floor-2","academic-info-orientacao_academica"],["academic-floor-4","academic-info-sala_de_magia_i"]]){const r=grantAcademicAccess(access,{...story,prepared:true},{sectorId,actorId});assert(r.changed);access=r.progress;}story.academicAccess=access;
const complete=id=>{const l=LESSONS.find(l=>l.id===id);assert(l);for(const stage of l.stages)for(const action of stage.type==="dialogue"?["continue"]:stage.type==="choice"?[stage.correct]:stage.order){const r=applyLessonAction(story.lessonProgress,id,{type:stage.type==="dialogue"?"continue":"select",id:action});assert(r.ok,r.message);story.lessonProgress=r.progress;}};
for(const id of [...LESSONS.filter(l=>l.subjectId==="magia").slice(0,14).map(l=>l.id),...DEFENSE_S1_SPEC.scope])complete(id);
function advance(day){for(let i=0;story.actionDay<day;i++){assert(i<3000);let period=story.actionBlockIndex;const r=calendarAction(story,wallet,{type:period===11?"rest":"next-period",expectedDay:story.actionDay,expectedPeriod:period,ownBed:true,room:"residence-aurora",actor:"residence-rest"});assert(r.ok,r.message);story={...story,actionDay:r.actionDay,actionBlockIndex:r.actionBlockIndex,actionMinute:r.actionMinute,calendarProgress:r.calendarProgress};}}
advance(100);
const sector="academic-floor-3",plan=academicPlan(sector,academicStateFromSave(story,wallet)),engine=new NullEngine(),scene=new Scene(engine),root=new TransformNode("defense-final-test",scene),lab=mountDefensePractice(scene,root,plan),layout=lab.continuationLayout,actors=defenseExamActors(layout),blocked=(x,z)=>academicBlocked(sector,x,z,plan);
const teacher={kind:"teacher",id:"school-citizen-faculty-theron-voss",personId:"faculty-theron-voss",label:"Theron Voss",roomId:"sala_de_defesa",teaching:true,subject:"Defesa Contra as Artes Místicas"};
const tf=(fn,r,f,type,extra={})=>fn(r,f,{actor:teacher,confirmed:true,room:sector,type,...extra});
const pf=(fn,r,f,task,extra={})=>fn(r,f,{actorId:task.actorId,room:sector,position:actors.find(a=>a.id===task.actorId),layout,isBlocked:blocked,settled:true,supervised:true,type:task.pattern?"gesture":"interact",points:task.pattern?traceSample(task.pattern):null,...extra});
const firstFacts=narrativeFacts(story,wallet);let first=tf(defenseExamTeacherAction,undefined,firstFacts,"start").record;
for(const q of DEFENSE_S1_SPEC.questions){const r=tf(defenseExamTeacherAction,first,firstFacts,"answer",{question:q.id,answer:q.correct});assert(r.ok);first=r.record;}
for(const c of DEFENSE_S1_CASES)for(const task of c.items){const r=pf(defenseExamPracticeAction,first,firstFacts,task);assert(r.ok,r.message);first=r.record;}
first=tf(defenseExamTeacherAction,first,firstFacts,"submit").record;story.narrativeProgress.semesterDefenseExam=first;
advance(114);for(const id of DEFENSE_S2_SPEC.scope)complete(id);
assert(!defenseFinalView(undefined,{...narrativeFacts(story,wallet),defenseS1:first}).available);
advance(212); // week 31 on Aurora's internal calendar
const facts={...narrativeFacts(story,wallet),defenseS1:first},initial=structuredClone(story.lessonProgress),tri=lab.snapshot().triangles;
assert(defenseFinalView(undefined,facts).available);
assert(!tf(defenseFinalTeacherAction,undefined,{...facts,defenseS1:undefined},"start").changed);
assert(!tf(defenseFinalTeacherAction,undefined,{...facts,actionDay:211},"start").changed);
assert(!tf(defenseFinalTeacherAction,undefined,{...facts,completedLessonIds:facts.completedLessonIds.filter(x=>x!=="y1_defesa_mistica_28")},"start").changed);
assert(!tf(defenseFinalTeacherAction,undefined,facts,"start",{actor:{...teacher,teaching:false}}).changed);
assert(!validDefenseFinalShape(first));
const teach=(r,type,e={})=>tf(defenseFinalTeacherAction,r,facts,type,e);
let actions=0,at=0;
function play(r,correct){
 for(const [i,q] of DEFENSE_S2_SPEC.questions.entries()){
  assert(!Object.hasOwn(defenseFinalView(r,facts).question,"correct"));
  const x=teach(r,"answer",{question:q.id,answer:correct||i!==0?q.correct:q.options.find(o=>o.id!==q.correct).id});assert(x.ok);r=x.record;
 }
 for(const [i,c] of DEFENSE_S2_CASES.entries())for(const [j,task] of c.items.entries()){
  lab.refresh(story.lessonProgress,defenseFinalView(r,facts));
  assert(!teach(r,"submit").changed);
  for(const e of [{supervised:false},{room:"hall"},{position:{x:0,z:0}},{settled:false}])assert(!pf(defenseFinalPracticeAction,r,facts,task,e).changed);
  if(!correct&&i===0&&j===0){const bad=pf(defenseFinalPracticeAction,r,facts,task,{points:traceSample(task.pattern).reverse()});assert(!bad.ok&&bad.changed);r=bad.record;}
  const x=pf(defenseFinalPracticeAction,r,facts,task);assert(x.ok&&x.changed,x.message);r=x.record;actions++;
  lab.refresh(story.lessonProgress,defenseFinalView(r,facts));lab.animateBarrier(x,at);lab.update(at+1250);at+=1500;assert(lab.barrierSettled());assert.equal(lab.snapshot().triangles,tri);assert(validDefenseFinal(r,facts));assert.deepEqual(cloneDefenseFinal(JSON.parse(JSON.stringify(r)),facts),r);
 }
 assert.equal(defenseFinalView(r,facts).state,"return");return teach(r,"submit");
}
const low=play(teach(undefined,"start").record,false);assert.deepEqual(low.grade,{theory:30,practice:58,total:88,attempt:1});const retry=teach(low.record,"recover").record;assert.deepEqual(defenseFinalGrade(retry,facts),low.grade);
const best=play(retry,true);assert.deepEqual(best.grade,{theory:40,practice:60,total:100,attempt:2});assert.equal(actions,20);assert.deepEqual(story.lessonProgress,initial);assert(!validDefenseFinal({...best.record,steps:[3,0,4]},facts));assert(!validDefenseFinal(best.record,{...facts,defenseS1:undefined}));assert.deepEqual(cloneDefenseFinal(best.record,facts),best.record);

// Actual portable integration: preserve S1 and final as independent receipts.
const finalRecord=best.record,integrated={...story,narrativeProgress:{...story.narrativeProgress,semesterDefenseExam:first,semesterDefenseFinal:finalRecord}};
const integratedFacts=narrativeFacts(integrated,wallet);assert(narrativeProgressCoherent(integrated.narrativeProgress,integratedFacts));
assert.deepEqual(normalizeNarrativeProgress(JSON.parse(JSON.stringify(integrated.narrativeProgress)),integratedFacts).semesterDefenseFinal,finalRecord);
const packet={format:"Aurora.1",records:[{version:1,room:"academic-floor-3",x:actors[0].x,z:actors[0].z},integrated,wallet,null,null]};
assert.deepEqual(validatePortableJourney(packet),packet);
const missingS1={...integrated,narrativeProgress:{...integrated.narrativeProgress,semesterDefenseExam:undefined}};
assert(!narrativeProgressCoherent(missingS1.narrativeProgress,integratedFacts));
assert.throws(()=>validatePortableJourney({...packet,records:[packet.records[0],missingS1,wallet,null,null]}));
assert.equal(normalizeNarrativeProgress(missingS1.narrativeProgress,integratedFacts).semesterDefenseFinal,undefined);
const s1Recovery=tf(defenseExamTeacherAction,first,firstFacts,"recover").record,s2Recovery=retry;
assert(simultaneousExamAttempts(s1Recovery,s2Recovery));
const simultaneous={...integrated.narrativeProgress,semesterDefenseExam:s1Recovery,semesterDefenseFinal:s2Recovery};
assert(!narrativeProgressCoherent(simultaneous,integratedFacts));assert.equal(normalizeNarrativeProgress(simultaneous,integratedFacts).semesterDefenseFinal,undefined);
const recoveredS1={...integrated.narrativeProgress,semesterDefenseExam:s1Recovery};
assert(narrativeProgressCoherent(recoveredS1,integratedFacts),"S1 review remains permissible after S2 submission");
assert.deepEqual(normalizeNarrativeProgress(recoveredS1,integratedFacts).semesterDefenseFinal,finalRecord);
const firstView={available:true,state:"graded"},secondView={available:true,state:"graded"};
assert.equal(selectExamSemester(first,finalRecord,firstView,secondView).semester,2);
assert.equal(selectExamSemester(first,finalRecord,firstView,secondView,1).semester,1);
assert.equal(selectExamSemester(s1Recovery,finalRecord,{available:true,state:"theory"},secondView,2).semester,1);
assert.equal(selectExamSemester(first,s2Recovery,firstView,{available:true,state:"practice"},1).semester,2);
assert.equal(selectExamSemester(first,undefined,firstView,{available:false},2).semester,1);
const coverage=year1Coverage(story.lessonProgress,...Array(10).fill(null),{defesa_mistica:best.grade});
assert.equal(coverage.rows.find(r=>r.id==="defesa_mistica").semesters[1].exam,"graded");
console.log("DEFENSE_FINAL_PORTABLE_INTEGRATION_S1_REVIEW_CONFLICT_AND_COVERAGE_PASS");
lab.dispose();root.dispose();assert.equal(scene.meshes.length,0);scene.dispose();engine.dispose();
console.log("DEFENSE_FINAL_WEEK31_SCOPE14_THEORY40_PRACTICE60_RECOVERY_20_ACTIONS_PASS",{actions,tri,first:low.grade,best:best.grade});

// Test-only: reuse a record earned through this actual assessment action engine.
export const closureExamFixture=structuredClone(best.record);
