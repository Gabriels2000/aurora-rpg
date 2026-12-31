import {narrativeProgressCoherent,normalizeNarrativeProgress} from "./src/narrative-engine.js";
import {validatePortableJourney} from "./src/journey.js";
import {year1Coverage} from "./src/year1-coverage.js";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {HERBOLOGY_S2_SPEC,HERBOLOGY_S2_DOSSIERS,herbologyS2ExamFacts,herbologyS2ExamTeacherAction,herbologyS2ExamPracticeAction,herbologyS2ExamActors,herbologyS2ExamView,herbologyS2ExamGrade,validHerbologyS2Exam,cloneHerbologyS2Exam} from "./src/year1-herbology-s2-exam.js";
import {herbologyLab,herbologyAccess,completeHerbologyFixture} from "./test-herbology-practice-fixture.mjs";
import {finalHerbologyStory,finalHerbologyWallet} from "./test-herbology-final-fixture.mjs";
import {HERBOLOGY_PHYSICAL_IDS} from "./src/herbology-practice.js";
import {LESSONS,applyLessonAction,emptyLessonProgress} from "./src/lesson-engine.js";
import {gardenBlocked} from "./src/greenhouse-garden.js";
import {narrativeFacts} from "./src/narrative-engine.js";
import {gardenWalkRoute,gardenSegmentClear} from "./herbology-walk-route.mjs";
const canonical=JSON.parse(readFileSync(new URL("./data/year1/exams.json",import.meta.url))).semesterExams.find(e=>e.id===HERBOLOGY_S2_SPEC.id);
assert.deepEqual(HERBOLOGY_S2_SPEC.scope,canonical.scopeLessonIds);assert.equal(canonical.teacher,HERBOLOGY_S2_SPEC.teacher);assert.equal(canonical.calendarWeek,31);
let lessons=emptyLessonProgress();
for(const id of HERBOLOGY_PHYSICAL_IDS){const l=LESSONS.find(x=>x.id===id);for(const [i,s] of l.stages.entries()){
 if(i===7)lessons=completeHerbologyFixture(lessons,id);
 for(const a of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const q=applyLessonAction(lessons,id,{type:s.type==="dialogue"?"continue":"select",id:a});assert(q.ok,q.message);lessons=q.progress;}
}}
const story=finalHerbologyStory(lessons),facts=narrativeFacts({...story,actionDay:212},finalHerbologyWallet),s1=story.narrativeProgress.semesterHerbologyExam,f=herbologyS2ExamFacts(facts,s1);
const teacherActor={kind:"teacher",id:"school-citizen-faculty-lysandra-florent",personId:"faculty-lysandra-florent",label:"Lysandra Florent",roomId:"greenhouse-1",teaching:true,subject:"Herbologia"};
const teacher=(r,type,x={},scope=f)=>herbologyS2ExamTeacherAction(r,scope,{confirmed:true,room:"garden",actor:teacherActor,type,...x});
assert(!teacher(undefined,"start",{confirmed:false}).changed);assert(!teacher(undefined,"start",{actor:{...teacherActor,teaching:false}}).changed);
assert(!teacher(undefined,"start",{},herbologyS2ExamFacts({...facts,actionDay:211},s1)).changed);
assert(!teacher(undefined,"start",{},herbologyS2ExamFacts(facts,undefined)).changed);
assert(!teacher(undefined,"start",{},herbologyS2ExamFacts({...facts,completedLessonIds:facts.completedLessonIds.filter(id=>id!=="y1_herbologia_28")},s1)).changed);
assert(!teacher(undefined,"start",{},herbologyS2ExamFacts({...facts,accessEvents:[]},s1)).changed);
let r=teacher(undefined,"start").record;assert(r&&validHerbologyS2Exam(r,f));assert(!teacher(r,"submit").changed);
const practice=(r,i,extra={})=>{const a=herbologyS2ExamActors(herbologyLab,r,f)[i];return herbologyS2ExamPracticeAction(r,f,{actorId:a?.id,room:"garden",position:a,layout:herbologyLab,isBlocked:gardenBlocked,...extra});};
const moves=[];
function theory(r,wrong=false){for(const [i,q] of HERBOLOGY_S2_SPEC.questions.entries()){const v=herbologyS2ExamView(r,f);assert(!Object.hasOwn(v.question,"correct"));r=teacher(r,"answer",{question:q.id,answer:wrong&&i===1?q.options.find(o=>o.id!==q.correct).id:q.correct}).record;assert(validHerbologyS2Exam(r,f));}return r;}
function cases(r,wrong=false){let prev={x:-15,z:-4.67};for(const [i,d] of HERBOLOGY_S2_DOSSIERS.entries()){
 const actors=herbologyS2ExamActors(herbologyLab,r,f);assert.equal(actors.length,4);assert(!herbologyS2ExamView(r,f).dossier.correct);
 assert(!practice(r,3,{type:"submit",dossierId:d.id,answer:d.correct}).changed);assert(!practice(r,0,{room:"court"}).changed);assert(!practice(r,0,{position:{x:0,z:0}}).changed);assert(!practice(r,1,{position:{...actors[1],y:3}}).changed);assert(!practice(r,0,{isBlocked:()=>true}).changed);
 for(const j of [2,0,1,3]){for(const p of gardenWalkRoute(prev,actors[j])){assert(gardenSegmentClear(prev,p));prev=p;}moves.push(actors[j].id);
  if(j===3){const ui=practice(r,j);assert(ui.ok&&ui.choices.length===3&&!ui.changed&&!Object.hasOwn(ui,"correct"));const ans=wrong&&i===1?d.options.find(o=>o.id!==d.correct).id:d.correct;assert(!practice(r,j,{type:"submit",dossierId:"old",answer:ans}).changed);r=practice(r,j,{type:"submit",dossierId:d.id,answer:ans}).record;}
  else{const a=practice(r,j);assert(a.changed&&a.ok);r=a.record;assert(!practice(r,j).changed);}
  r=JSON.parse(JSON.stringify(r));assert(validHerbologyS2Exam(r,f));
 }
 }
 return r;
}
r=cases(theory(r,true),true);assert.equal(herbologyS2ExamView(r,f).state,"return");assert.equal(herbologyS2ExamGrade(r,f),null);
const submit=teacher(r,"submit");assert.deepEqual(submit.grade,{theory:30,practice:40,total:70,attempt:1});assert(!validHerbologyS2Exam({...submit.record,observed:7},f));assert(!validHerbologyS2Exam(submit.record,herbologyS2ExamFacts(facts,undefined)));
let retry=teacher(submit.record,"recover").record;assert.deepEqual(herbologyS2ExamGrade(retry,f),submit.grade);retry=cases(theory(retry));const improved=teacher(retry,"submit");assert.equal(improved.grade.total,100);assert.equal(improved.grade.attempt,2);
assert.deepEqual(cloneHerbologyS2Exam(improved.record,f),JSON.parse(JSON.stringify(improved.record)));assert(!cloneHerbologyS2Exam(improved.record,{...f,herbologyS1Passed:false}));
assert.equal(lessons.herbologyPractice.steps.length,28);assert.equal(story.narrativeProgress.semesterHerbologyExam,s1);assert.equal(moves.length,24);
console.log("HERBOLOGY_S2_14_LESSONS_WEEK31_S1_GATE_40_60_REAL_MODEL_CASES_RECOVERY_JSON_PASS",JSON.stringify({first:submit.grade,improved:improved.grade,moves:moves.length}));

const portableStory={...story,actionDay:212,actionBlockIndex:0,actionMinute:0,calendarProgress:{version:1,originDay:2,rests:210,period:0,archivedNight:false},narrativeProgress:{...story.narrativeProgress,semesterHerbologyS2Exam:improved.record}};
const position={version:1,room:"garden",x:-15,z:-4.67},packet={format:"Aurora.1",records:[position,portableStory,finalHerbologyWallet,null,null]};
const actualFacts=narrativeFacts(portableStory,finalHerbologyWallet);
assert(narrativeProgressCoherent(portableStory.narrativeProgress,actualFacts));
assert.deepEqual(validatePortableJourney(packet),packet);
assert.deepEqual(normalizeNarrativeProgress(portableStory.narrativeProgress,actualFacts).semesterHerbologyS2Exam,improved.record);
const dual={...portableStory.narrativeProgress,semesterHerbologyExam:{...s1,attempt:2,answers:[],cases:[],observed:0,submitted:false,previousBest:s1},semesterHerbologyS2Exam:{...improved.record,answers:[],cases:[],observed:0,submitted:false}};
assert(!narrativeProgressCoherent(dual,actualFacts));assert(!normalizeNarrativeProgress(dual,actualFacts).semesterHerbologyS2Exam);
for(const patch of [{...portableStory.narrativeProgress,semesterHerbologyS2Exam:{...improved.record,observed:7}},{...portableStory.narrativeProgress,semesterHerbologyExam:undefined}]){
 assert.throws(()=>validatePortableJourney({...packet,records:[position,{...portableStory,narrativeProgress:patch},...packet.records.slice(2)]}));
}
const repair=normalizeNarrativeProgress({...portableStory.narrativeProgress,semesterHerbologyS2Exam:{...improved.record,observed:7}},actualFacts);assert(!repair.semesterHerbologyS2Exam);assert.deepEqual(repair.semesterHerbologyExam,s1);
assert.equal(year1Coverage(lessons,null,null,null,null,null,null,null,null,null,null,{herbologia:improved.grade}).rows.find(s=>s.id==="herbologia").semesters[1].exam,"graded");
console.log("HERBOLOGY_S2_RUNTIME_PORTABLE_INTEGRATION_AND_S1_PRESERVATION_PASS");

// Test-only: reuse a record earned through this actual assessment action engine.
export const closureExamFixture=structuredClone(improved.record);
