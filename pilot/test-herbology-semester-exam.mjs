import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {HERBOLOGY_S1_SPEC,HERBOLOGY_S1_DOSSIERS,herbologyExamTeacherAction,herbologyExamPracticeAction,herbologyExamView,herbologyExamGrade,validHerbologyExam,cloneHerbologyExam,herbologyExamActors} from "./src/year1-herbology-exam.js";
import {herbologyStory,herbologyAccess,herbologyLab,completeHerbologyFixture} from "./test-herbology-practice-fixture.mjs";
import {LESSONS,applyLessonAction,emptyLessonProgress} from "./src/lesson-engine.js";
import {gardenBlocked} from "./src/greenhouse-garden.js";
import {narrativeFacts,narrativeProgressCoherent,normalizeNarrativeProgress,emptyNarrativeProgress} from "./src/narrative-engine.js";
import {validatePortableJourney} from "./src/journey.js";
import {year1Coverage} from "./src/year1-coverage.js";
import {schoolClock,scheduledTeachingSite} from "./src/school-population.js";
const canonical=JSON.parse(readFileSync(new URL("./data/year1/exams.json",import.meta.url))).semesterExams.find(e=>e.id===HERBOLOGY_S1_SPEC.id);
assert.deepEqual(HERBOLOGY_S1_SPEC.scope,canonical.scopeLessonIds);assert.equal(canonical.teacher,HERBOLOGY_S1_SPEC.teacher);assert.equal(canonical.calendarWeek,15);
let lessons=emptyLessonProgress();
for(const id of [...HERBOLOGY_S1_SPEC.scope,...Array.from({length:4},(_,i)=>"y1_herbologia_"+(i+15))]){
 const l=LESSONS.find(x=>x.id===id);assert(l);
 for(const [i,s] of l.stages.entries()){
  if(i===7)lessons=completeHerbologyFixture(lessons,id);
  for(const a of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const q=applyLessonAction(lessons,id,{type:s.type==="dialogue"?"continue":"select",id:a});assert(q.ok,q.message);lessons=q.progress;}
 }
}
const wallet={version:1,studentCoins:0,cutsceneCompleted:true,inventory:[]},story={...herbologyStory,academicAccess:herbologyAccess,lessonProgress:lessons,actionDay:100,narrativeProgress:emptyNarrativeProgress()};delete story.prepared;
const f=narrativeFacts(story,wallet),actor={kind:"teacher",id:"school-citizen-faculty-lysandra-florent",personId:"faculty-lysandra-florent",label:"Lysandra Florent",roomId:"greenhouse-1",teaching:true,subject:"Herbologia"};
const teacher=(r,type,x={},facts=f)=>herbologyExamTeacherAction(r,facts,{confirmed:true,room:"garden",actor,type,...x});
const schedule=[];for(let day=100;day<107;day++)for(const block of [2,4,6]){const clock=schoolClock({actionDay:day,actionBlockIndex:block});if(scheduledTeachingSite(actor,"garden",clock,true))schedule.push({day,block,time:clock.time});}
assert(schedule.length>0);assert(!teacher(undefined,"start",{confirmed:false}).changed);assert(!teacher(undefined,"start",{actor:{...actor,roomId:"greenhouse-2"}}).changed);assert(!teacher(undefined,"start",{actor:{...actor,teaching:false}}).changed);assert(!teacher(undefined,"start",{}, {...f,actionDay:99}).changed);assert(!teacher(undefined,"start",{}, {...f,accessEvents:[]}).changed);assert(!teacher(undefined,"start",{}, {...f,completedLessonIds:f.completedLessonIds.filter(id=>id!=="y1_herbologia_14")}).changed);
let r=teacher(undefined,"start").record;assert(validHerbologyExam(r,f));assert(!teacher(r,"submit").changed);assert.equal(herbologyExamActors(herbologyLab,r,f).length,0);
const practice=(r,i,extra={})=>{const a=herbologyExamActors(herbologyLab,r,f)[i];return herbologyExamPracticeAction(r,f,{actorId:a?.id,room:"garden",position:a,layout:herbologyLab,isBlocked:gardenBlocked,...extra});};
function doTheory(r,wrong=false){for(const [i,q] of HERBOLOGY_S1_SPEC.questions.entries()){const v=herbologyExamView(r,f);assert(v.question&&!Object.hasOwn(v.question,"correct"));const ans=wrong&&i===2?q.options.find(o=>o.id!==q.correct).id:q.correct;r=teacher(r,"answer",{question:q.id,answer:ans}).record;assert(validHerbologyExam(r,f));}return r;}
function doPractice(r,wrong=false){for(const [i,d] of HERBOLOGY_S1_DOSSIERS.entries()){
 const actors=herbologyExamActors(herbologyLab,r,f);assert.equal(actors.length,4);assert(actors.every(a=>a.x>-20&&a.x<-10&&!gardenBlocked(a.x,a.z)));
 assert(!herbologyExamView(r,f).dossier.correct);assert(!practice(r,3,{type:"submit",dossierId:d.id,answer:d.correct}).changed);
 assert(!practice(r,0,{room:"hall"}).changed);assert(!practice(r,0,{position:{x:0,z:0}}).changed);assert(!practice(r,1,{position:{...actors[1],y:3}}).changed);assert(!practice(r,0,{isBlocked:()=>true}).changed);
 for(const j of [2,0,1]){const a=practice(r,j);assert(a.changed&&a.ok,a.message);r=a.record;assert(!practice(r,j).changed);assert(validHerbologyExam(r,f));r=JSON.parse(JSON.stringify(r));}
 const menu=practice(r,3);assert(menu.ok&&menu.choices.length===3&&!menu.changed&&!Object.hasOwn(menu,"correct"));
 const ans=wrong&&i===1?d.options.find(o=>o.id!==d.correct).id:d.correct;
 assert(!practice(r,3,{type:"submit",dossierId:"old",answer:ans}).changed);
 const p=practice(r,3,{type:"submit",dossierId:d.id,answer:ans});assert(p.changed&&p.ok);r=p.record;assert(!herbologyExamPracticeAction(r,f,{actorId:actors[3].id,room:"garden",position:actors[3],layout:herbologyLab,isBlocked:gardenBlocked,type:"submit",dossierId:d.id,answer:ans}).changed);
 }return r;}
r=doPractice(doTheory(r,true),true);assert.equal(herbologyExamView(r,f).state,"return");assert.equal(herbologyExamGrade(r,f),null);
const submit=teacher(r,"submit");assert.deepEqual(submit.grade,{theory:30,practice:40,total:70,attempt:1});assert(!teacher(submit.record,"submit").changed);assert(herbologyExamView(submit.record,f).feedback.includes("anatomia"));assert(!validHerbologyExam({...submit.record,cases:[{observed:0,answer:"context"}]},f));
let recovery=teacher(submit.record,"recover").record;assert.equal(recovery.attempt,2);assert.deepEqual(herbologyExamGrade(recovery,f),submit.grade);assert(validHerbologyExam(recovery,f));assert(!validHerbologyExam({...recovery,previousBest:{...submit.record,attempt:8}},f));
recovery=doPractice(doTheory(recovery));const improved=teacher(recovery,"submit");assert.equal(improved.grade.total,100);assert.equal(improved.grade.attempt,2);
const finalStory={...story,narrativeProgress:{...story.narrativeProgress,semesterHerbologyExam:improved.record}};
assert(narrativeProgressCoherent(finalStory.narrativeProgress,f));assert.deepEqual(normalizeNarrativeProgress(finalStory.narrativeProgress,f).semesterHerbologyExam,cloneHerbologyExam(improved.record,f));assert(!normalizeNarrativeProgress(finalStory.narrativeProgress,{...f,completedLessonIds:[]}).semesterHerbologyExam);
const a=herbologyLab.actors[0],position={version:1,room:"garden",x:a.x,z:a.z},packet={format:"Aurora.1",records:[position,finalStory,wallet,null,null]};
assert.deepEqual(validatePortableJourney(packet),packet);assert.throws(()=>validatePortableJourney({...packet,records:[position,{...finalStory,narrativeProgress:{...finalStory.narrativeProgress,semesterHerbologyExam:{...improved.record,observed:7}}},wallet,null,null]}));
assert.equal(year1Coverage(lessons,null,null,null,improved.grade).rows.find(s=>s.id==="herbologia").semesters[0].exam,"graded");
assert.equal(finalStory.lessonProgress,lessons);assert(lessons.records.y1_herbologia_18.stage===8);
console.log("HERBOLOGY_S1_14_LESSONS_40_60_PHYSICAL_REPLICAS_THEORY_RECOVERY_PORTABLE_PASS",JSON.stringify({first:submit.grade,improved:improved.grade,schedule}));

// Test-only: reuse a record earned through this actual assessment action engine.
export const closureExamFixture=structuredClone(improved.record);
