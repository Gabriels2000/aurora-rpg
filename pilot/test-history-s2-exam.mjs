import {NullEngine,Scene,TransformNode} from "@babylonjs/core";
import {mountHistoryStudy} from "./src/history-study-world.js";
import {validatePortableJourney} from "./src/journey.js";
import {narrativeProgressCoherent,normalizeNarrativeProgress} from "./src/narrative-engine.js";
import {year1Coverage} from "./src/year1-coverage.js";
import {historyExamTeacherAction} from "./src/year1-history-exam.js";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {HISTORY_S2_SPEC,HISTORY_S2_DOSSIERS,historyS2ExamTeacherAction,historyS2ExamPracticeAction,historyS2ExamView,historyS2ExamGrade,validHistoryS2Exam,validHistoryS2ExamShape,cloneHistoryS2Exam} from "./src/year1-history-s2-exam.js";
import {historyStudyStory,historyStudyAccess,historyStudyPlan,historyStudyLab,completeHistoryStudyFixture,historyS1ExamFixture} from "./test-history-study-fixture.mjs";
import {HISTORY_STUDY_IDS} from "./src/history-study.js";
import {LESSONS,applyLessonAction,emptyLessonProgress,isValidLessonProgress} from "./src/lesson-engine.js";
import {academicBlocked} from "./src/academic-sectors.js";
import {narrativeFacts} from "./src/narrative-engine.js";
import {schoolClock,scheduledTeachingSite} from "./src/school-population.js";
const canon=JSON.parse(readFileSync("./data/year1/exams.json")).semesterExams.find(e=>e.id===HISTORY_S2_SPEC.id);
assert.deepEqual(canon.scopeLessonIds,HISTORY_S2_SPEC.scope);assert.equal(canon.calendarWeek,31);assert.equal(canon.teacher,HISTORY_S2_SPEC.teacher);assert.deepEqual(canon.sections.map(s=>s.weight),[40,60]);
let lessons=emptyLessonProgress();
for(const id of Array.from({length:28},(_,i)=>"y1_historia_"+String(i+1).padStart(2,"0"))){
 const l=LESSONS.find(x=>x.id===id);assert(l);
 for(const [i,s] of l.stages.entries()){
  if(i===7&&HISTORY_STUDY_IDS.includes(id))lessons=completeHistoryStudyFixture(lessons,id);
  for(const a of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const q=applyLessonAction(lessons,id,{type:s.type==="dialogue"?"continue":"select",id:a});assert(q.ok,q.message);lessons=q.progress;}
 }
}
assert(isValidLessonProgress(lessons));const s1=await historyS1ExamFixture(lessons),wallet={version:1,studentCoins:0,cutsceneCompleted:true,inventory:[]};
const story={...historyStudyStory,academicAccess:historyStudyAccess,lessonProgress:lessons,actionDay:212,narrativeProgress:s1};
delete story.prepared;
const facts={...narrativeFacts(story,wallet),semesterHistoryExam:s1.semesterHistoryExam};
const actor={kind:"teacher",id:"school-citizen-faculty-magnus-everhart",personId:"faculty-magnus-everhart",label:"Magnus Everhart",roomId:"biblioteca_central",teaching:true,subject:"História da Magia"};
const teacher=(r,type,extra={},f=facts)=>historyS2ExamTeacherAction(r,f,{confirmed:true,room:"academic-floor-6",actor,type,...extra});
assert([212,213,214,215,216,217,218].some(day=>[2,4,6].some(block=>scheduledTeachingSite(actor,"academic-floor-6",schoolClock({actionDay:day,actionBlockIndex:block}),true))));
assert(!teacher(undefined,"start",{}, {...facts,actionDay:211}).changed);
assert(!teacher(undefined,"start",{}, {...facts,semesterHistoryExam:undefined}).changed);
assert(!teacher(undefined,"start",{}, {...facts,completedLessonIds:facts.completedLessonIds.slice(0,-1)}).changed);
assert(!teacher(undefined,"start",{confirmed:false}).changed);assert(!teacher(undefined,"start",{actor:{...actor,teaching:false}}).changed);
assert(historyS2ExamView(undefined,{...facts,actionDay:211}).awaitingWeek);
const layout=historyStudyLab,blocked=(x,z)=>academicBlocked("academic-floor-6",x,z,historyStudyPlan);
const practice=(r,i,extra={})=>historyS2ExamPracticeAction(r,facts,{actorId:layout.actors[i].id,room:"academic-floor-6",position:layout.actors[i],layout,isBlocked:blocked,...extra});
let r=teacher(undefined,"start").record;const started=structuredClone(r);assert(validHistoryS2Exam(r,facts));assert(!teacher(r,"submit").changed);
function attempt(r,correct){
 for(const [i,q] of HISTORY_S2_SPEC.questions.entries()){
  const view=historyS2ExamView(r,facts);assert(view.question&&!Object.hasOwn(view.question,"correct"));
  const next=teacher(r,"answer",{question:q.id,answer:!correct&&i===0?q.options.find(x=>x.id!==q.correct).id:q.correct});assert(next.changed);r=next.record;
 }
 for(const [i,d] of HISTORY_S2_DOSSIERS.entries()){
  assert(!practice(r,3).ok);assert(!practice(r,0,{position:{x:0,z:0}}).changed);assert(!practice(r,0,{isBlocked:()=>true}).changed);
  for(const j of [2,0,1]){const q=practice(r,j);assert(q.changed&&q.ok);r=JSON.parse(JSON.stringify(q.record));assert(!practice(r,j).changed);assert(validHistoryS2Exam(r,facts));}
  const menu=practice(r,3);assert(menu.ok&&!Object.hasOwn(menu,"correct")&&menu.choices.length===3);
  assert(!practice(r,3,{type:"submit",dossierId:"wrong",answer:d.correct}).changed);
  const q=practice(r,3,{type:"submit",dossierId:d.id,answer:!correct&&i===0?d.options.find(x=>x.id!==d.correct).id:d.correct});assert(q.changed);r=q.record;
 }
 assert.equal(historyS2ExamView(r,facts).state,"return");const result=teacher(r,"submit");assert(result.changed);return result;
}
assert.equal(historyS2ExamGrade(r,facts),null);
const first=attempt(r,false);assert.deepEqual(first.grade,{theory:30,practice:40,total:70,attempt:1});
assert(!teacher(first.record,"submit").changed);assert(historyS2ExamView(first.record,facts).feedback.includes("contexto"));
assert(!validHistoryS2ExamShape({...first.record,cases:[{observed:0,answer:"context"}]}));
r=teacher(first.record,"recover").record;assert.deepEqual(historyS2ExamGrade(r,facts),first.grade);
const improved=attempt(r,true);assert.equal(improved.grade.total,100);assert.equal(improved.grade.attempt,2);
assert.deepEqual(cloneHistoryS2Exam(improved.record,facts),JSON.parse(JSON.stringify(improved.record)));
assert(!validHistoryS2Exam(improved.record,{...facts,semesterHistoryExam:undefined}));
assert(!validHistoryS2Exam(improved.record,{...facts,actionDay:211}));
assert(!validHistoryS2Exam(improved.record,{...facts,completedLessonIds:facts.completedLessonIds.filter(id=>id!=="y1_historia_28")}));
const full={...s1,semesterHistoryS2Exam:improved.record},pos={version:1,room:"academic-floor-6",x:layout.actors[0].x,z:layout.actors[0].z},packet={format:"Aurora.1",records:[pos,{...story,narrativeProgress:full},wallet,null,null]};
assert(narrativeProgressCoherent(full,facts));assert.deepEqual(normalizeNarrativeProgress(full,facts),full);assert.deepEqual(validatePortableJourney(packet),packet);
const bad={...full,semesterHistoryS2Exam:{...improved.record,observed:7}};
assert(!narrativeProgressCoherent(bad,facts));assert.throws(()=>validatePortableJourney({...packet,records:[pos,{...story,narrativeProgress:bad},wallet,null,null]}));assert.deepEqual(normalizeNarrativeProgress(bad,facts),s1);
const recovering=historyExamTeacherAction(s1.semesterHistoryExam,facts,{confirmed:true,room:"academic-floor-6",actor,type:"recover"}).record;assert(recovering&&!recovering.submitted);
const overlapping={...s1,semesterHistoryExam:recovering,semesterHistoryS2Exam:started};assert(!narrativeProgressCoherent(overlapping,facts));assert.equal(normalizeNarrativeProgress(overlapping,facts).semesterHistoryS2Exam,undefined);
assert.equal(year1Coverage(lessons,null,null,null,null,null,null,null,null,null,null,{historia:improved.grade}).rows.find(x=>x.id==="historia").semesters[1].exam,"graded");
const engine=new NullEngine(),scene=new Scene(engine),root=new TransformNode("root",scene),world=mountHistoryStudy(scene,root,historyStudyPlan);world.refresh(lessons);
let practicing=started;for(const q of HISTORY_S2_SPEC.questions)practicing=teacher(practicing,"answer",{question:q.id,answer:q.correct}).record;
world.refreshExam(s1.semesterHistoryExam,facts,practicing);assert.equal(world.status().exam.semester,2);assert(world.status().displayKey.startsWith("exam:s2:"));assert.equal(scene.meshes.length,1);
world.refreshExam(s1.semesterHistoryExam,facts,improved.record);assert(world.status().displayKey.startsWith("lesson:"));world.dispose();root.dispose();assert.equal(scene.meshes.length,0);scene.dispose();engine.dispose();
console.log("HISTORY_S2_14_LESSONS_WEEK31_S1_PASS_40_60_THREE_PHYSICAL_CASES_RECOVERY_STRICT_RECORD_PASS",{first:first.grade,best:improved.grade});

// Test-only: reuse a record earned through this actual assessment action engine.
export const closureExamFixture=structuredClone(improved.record);
