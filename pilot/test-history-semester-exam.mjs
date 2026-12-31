import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {NullEngine,Scene} from "@babylonjs/core";
import {HISTORY_S1_SPEC,HISTORY_S1_DOSSIERS,historyExamTeacherAction,historyExamPracticeAction,historyExamView,historyExamGrade,validHistoryExam,cloneHistoryExam} from "./src/year1-history-exam.js";
import {historyStudyStory,historyStudyAccess,historyStudyPlan,historyStudyLab,completeHistoryStudyFixture} from "./test-history-study-fixture.mjs";
import {HISTORY_STUDY_IDS} from "./src/history-study.js";
import {LESSONS,applyLessonAction,emptyLessonProgress} from "./src/lesson-engine.js";
import {academicBlocked,makeAcademicSector} from "./src/academic-sectors.js";
import {academicStateFor} from "./src/academic-access.js";
import {mountHistoryStudy} from "./src/history-study-world.js";
import {narrativeFacts,narrativeProgressCoherent,normalizeNarrativeProgress,emptyNarrativeProgress} from "./src/narrative-engine.js";
import {validatePortableJourney} from "./src/journey.js";
import {year1Coverage} from "./src/year1-coverage.js";
import {schoolClock,scheduledTeachingSite} from "./src/school-population.js";
const canonical=JSON.parse(readFileSync(new URL("./data/year1/exams.json",import.meta.url))).semesterExams.find(e=>e.id===HISTORY_S1_SPEC.id);
assert.deepEqual(HISTORY_S1_SPEC.scope,canonical.scopeLessonIds);assert.equal(canonical.teacher,HISTORY_S1_SPEC.teacher);assert.equal(canonical.calendarWeek,15);
let lessons=emptyLessonProgress();
for(const id of HISTORY_S1_SPEC.scope){
 const l=LESSONS.find(x=>x.id===id);assert(l);
 for(const [i,s] of l.stages.entries()){
  if(i===7&&HISTORY_STUDY_IDS.includes(id))lessons=completeHistoryStudyFixture(lessons,id);
  for(const a of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const q=applyLessonAction(lessons,id,{type:s.type==="dialogue"?"continue":"select",id:a});assert(q.ok,q.message);lessons=q.progress;}
 }
}
assert(HISTORY_S1_SPEC.scope.every(id=>lessons.records[id].stage===8));
const wallet={version:1,studentCoins:0,cutsceneCompleted:true,inventory:[]},story={...historyStudyStory,academicAccess:historyStudyAccess,lessonProgress:lessons,actionDay:100,narrativeProgress:emptyNarrativeProgress()};delete story.prepared;
const f=narrativeFacts(story,wallet),actor={kind:"teacher",id:"school-citizen-faculty-magnus-everhart",personId:"faculty-magnus-everhart",label:"Magnus Everhart",roomId:"biblioteca_central",teaching:true,subject:"História da Magia"};
const teacher=(r,type,x={},facts=f)=>historyExamTeacherAction(r,facts,{confirmed:true,room:"academic-floor-6",actor,type,...x});
const schedule=[];for(let day=100;day<107;day++)for(const block of [2,4,6]){const clock=schoolClock({actionDay:day,actionBlockIndex:block});if(scheduledTeachingSite(actor,"academic-floor-6",clock,true))schedule.push({day,block,time:clock.time});}
assert(schedule.length>0);assert(!teacher(undefined,"start",{confirmed:false}).changed);assert(!teacher(undefined,"start",{actor:{...actor,roomId:"arquivo_historico"}}).changed);assert(!teacher(undefined,"start",{}, {...f,actionDay:99}).changed);assert(!teacher(undefined,"start",{}, {...f,completedLessonIds:f.completedLessonIds.slice(0,-1)}).changed);
let r=teacher(undefined,"start").record;assert(validHistoryExam(r,f));assert(!teacher(r,"submit").changed);
const layout=historyStudyLab,blocked=(x,z)=>academicBlocked("academic-floor-6",x,z,historyStudyPlan);
const practice=(r,i,extra={})=>historyExamPracticeAction(r,f,{actorId:layout.actors[i].id,room:"academic-floor-6",position:layout.actors[i],layout,isBlocked:blocked,...extra});
assert(!practice(r,0).changed);
for(const [i,q] of HISTORY_S1_SPEC.questions.entries()){
 const v=historyExamView(r,f);assert(v.question&&!Object.hasOwn(v.question,"correct"));assert(!teacher(r,"answer",{question:"other",answer:q.correct}).changed);
 const ans=i===2?q.options.find(o=>o.id!==q.correct).id:q.correct;r=teacher(r,"answer",{question:q.id,answer:ans}).record;assert(validHistoryExam(r,f));
}
const engine=new NullEngine(),scene=new Scene(engine),sector=makeAcademicSector(scene,"academic-floor-6",academicStateFor(historyStudyAccess,historyStudyStory));const world=mountHistoryStudy(scene,sector.root,historyStudyPlan);world.refresh(lessons);world.refreshExam(r,f);assert(world.status().displayKey.startsWith("exam:"));
for(const [i,d] of HISTORY_S1_DOSSIERS.entries()){
 assert(!historyExamView(r,f).dossier.correct);assert(!practice(r,3,{type:"submit",dossierId:d.id,answer:d.correct}).changed);
 assert(!practice(r,0,{room:"hall"}).changed);assert(!practice(r,0,{position:{x:0,z:0}}).changed);assert(!practice(r,1,{position:{...layout.actors[1],y:3}}).changed);
 for(const j of [2,0,1]){const a=practice(r,j);assert(a.changed&&a.ok);r=a.record;assert(!practice(r,j).changed);assert(validHistoryExam(r,f));r=JSON.parse(JSON.stringify(r));}
 const menu=practice(r,3);assert(menu.ok&&menu.choices.length===3&&!menu.changed&&!Object.hasOwn(menu,"correct"));
 const ans=i===1?d.options.find(o=>o.id!==d.correct).id:d.correct;
 assert(!practice(r,3,{type:"submit",dossierId:"old",answer:ans}).changed);
 const p=practice(r,3,{type:"submit",dossierId:d.id,answer:ans});assert(p.changed&&p.ok);r=p.record;assert(!practice(r,3,{type:"submit",dossierId:d.id,answer:ans}).changed);world.refreshExam(r,f);
}
assert.equal(historyExamView(r,f).state,"return");assert.equal(historyExamGrade(r,f),null);
const submit=teacher(r,"submit");assert.deepEqual(submit.grade,{theory:30,practice:40,total:70,attempt:1});assert(!teacher(submit.record,"submit").changed);
assert(historyExamView(submit.record,f).feedback.includes("cronologia"));assert(!validHistoryExam({...submit.record,cases:[{observed:0,answer:"context"}]},f));
let recovery=teacher(submit.record,"recover").record;assert.equal(recovery.attempt,2);assert.deepEqual(historyExamGrade(recovery,f),submit.grade);assert(validHistoryExam(recovery,f));assert(!validHistoryExam({...recovery,previousBest:{...submit.record,attempt:8}},f));
for(const q of HISTORY_S1_SPEC.questions)recovery=teacher(recovery,"answer",{question:q.id,answer:q.correct}).record;
for(const d of HISTORY_S1_DOSSIERS){for(const j of [0,1,2])recovery=practice(recovery,j).record;recovery=practice(recovery,3,{type:"submit",dossierId:d.id,answer:d.correct}).record;}
const improved=teacher(recovery,"submit");assert.equal(improved.grade.total,100);assert.equal(improved.grade.attempt,2);
const finalStory={...story,narrativeProgress:{...story.narrativeProgress,semesterHistoryExam:improved.record}};
assert(narrativeProgressCoherent(finalStory.narrativeProgress,f));assert.deepEqual(normalizeNarrativeProgress(finalStory.narrativeProgress,f).semesterHistoryExam,cloneHistoryExam(improved.record,f));assert(!normalizeNarrativeProgress(finalStory.narrativeProgress,{...f,completedLessonIds:[]}).semesterHistoryExam);
const position={version:1,room:"academic-floor-6",x:layout.actors[0].x,z:layout.actors[0].z},packet={format:"Aurora.1",records:[position,finalStory,wallet,null,null]};
assert.deepEqual(validatePortableJourney(packet),packet);assert.throws(()=>validatePortableJourney({...packet,records:[position,{...finalStory,narrativeProgress:{...finalStory.narrativeProgress,semesterHistoryExam:{...improved.record,observed:7}}},wallet,null,null]}));
assert.equal(year1Coverage(lessons,null,improved.grade).rows.find(s=>s.id==="historia").semesters[0].exam,"graded");
world.refreshExam(improved.record,f);assert(world.status().displayKey.startsWith("lesson:"));world.dispose();sector.dispose();assert.equal(scene.meshes.length,0);scene.dispose();engine.dispose();
console.log("HISTORY_S1_14_LESSONS_40_60_PHYSICAL_DOSSIER_THEORY_RECOVERY_PORTABLE_PASS",JSON.stringify({first:submit.grade,improved:improved.grade,schedule}));

// Test-only: reuse a record earned through this actual assessment action engine.
export const closureExamFixture=structuredClone(improved.record);
