import {validatePortableJourney} from "./src/journey.js";
import {narrativeProgressCoherent,normalizeNarrativeProgress} from "./src/narrative-engine.js";
import {year1Coverage} from "./src/year1-coverage.js";
import {astronomyExamTeacherAction} from "./src/year1-astronomy-exam.js";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {NullEngine,Scene,TransformNode} from "@babylonjs/core";
import {ASTRONOMY_S2_SPEC,ASTRONOMY_S2_CASES,astronomyS2ExamView,astronomyS2ExamGrade,astronomyS2ExamTeacherAction,astronomyS2ExamPracticeAction,validAstronomyS2Exam,validAstronomyS2ExamShape,cloneAstronomyS2Exam} from "./src/year1-astronomy-s2-exam.js";
import {ASTRONOMY_SECTOR,ASTRONOMY_IDS,ASTRONOMY_ACTORS,astronomyActors} from "./src/astronomy-practice.js";
import {LESSONS,emptyLessonProgress} from "./src/lesson-engine.js";
import {applyLessonAction} from "./test-lesson-gesture-actions.mjs";
import {astronomyAccess,astronomyStory,astronomyPlan,astronomyS1Fixture} from "./test-astronomy-fixture.mjs";
import {academicBlocked} from "./src/academic-sectors.js";
import {mountAstronomyPractice} from "./src/astronomy-practice-world.js";
import {narrativeFacts} from "./src/narrative-engine.js";
import {schoolClock,scheduledTeachingSite} from "./src/school-population.js";
const canonical=JSON.parse(readFileSync("./data/year1/exams.json")).semesterExams.find(e=>e.id===ASTRONOMY_S2_SPEC.id);
assert.deepEqual(canonical.scopeLessonIds,ASTRONOMY_S2_SPEC.scope);assert.equal(canonical.teacher,ASTRONOMY_S2_SPEC.teacher);assert.equal(canonical.calendarWeek,31);assert.deepEqual(canonical.sections.map(s=>s.weight),[40,60]);
let lessons=emptyLessonProgress();for(const id of ASTRONOMY_IDS){const l=LESSONS.find(l=>l.id===id);for(const s of l.stages)for(const a of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const r=applyLessonAction(lessons,id,{type:s.type==="dialogue"?"continue":"select",id:a});assert(r.ok,r.message);lessons=r.progress;}}
const pristine=structuredClone(lessons),wallet={version:1,studentCoins:0,cutsceneCompleted:true,inventory:[]},s1=await astronomyS1Fixture(lessons);
const story={...astronomyStory,academicAccess:astronomyAccess,lessonProgress:lessons,actionDay:212,narrativeProgress:s1},facts={...narrativeFacts(story,wallet),semesterAstronomyExam:s1.semesterAstronomyExam};
const actor={kind:"teacher",id:"school-citizen-faculty-isolde-ravenshade",personId:"faculty-isolde-ravenshade",label:"Isolde Ravenshade",roomId:ASTRONOMY_S2_SPEC.teacherRoom,teaching:true,subject:"Astronomia"};
const teach=(r,type,extra={},f=facts)=>astronomyS2ExamTeacherAction(r,f,{confirmed:true,room:ASTRONOMY_SECTOR,actor,type,...extra});
assert([212,213,214,215,216,217,218].some(day=>[2,4,6].some(block=>scheduledTeachingSite(actor,ASTRONOMY_SECTOR,schoolClock({actionDay:day,actionBlockIndex:block}),true))));
assert(!teach(undefined,"start",{}, {...facts,actionDay:211}).changed);
assert(!teach(undefined,"start",{}, {...facts,semesterAstronomyExam:undefined}).changed);
assert(!teach(undefined,"start",{}, {...facts,completedLessonIds:facts.completedLessonIds.slice(0,-1)}).changed);
assert(!teach(undefined,"start",{confirmed:false}).changed);assert(!teach(undefined,"start",{actor:{...actor,teaching:false}}).changed);assert(astronomyS2ExamView(undefined,{...facts,actionDay:211}).awaitingWeek);
const engine=new NullEngine(),scene=new Scene(engine),root=new TransformNode("observatory",scene),world=mountAstronomyPractice(scene,root,astronomyPlan),layout=world.layout;
const act=(r,key,extra={})=>{const a=layout.actors.find(a=>a.id===key);return astronomyS2ExamPracticeAction(r,facts,{actorId:a.id,position:a,room:ASTRONOMY_SECTOR,layout,isBlocked:(x,z)=>academicBlocked(ASTRONOMY_SECTOR,x,z,astronomyPlan),...extra});};
let actions=0,peak=0;const models=new Set();
function play(r,recover=false){
 for(const [i,q] of ASTRONOMY_S2_SPEC.questions.entries()){const v=astronomyS2ExamView(r,facts);assert(!Object.hasOwn(v.question,"correct"));assert(!teach(r,"answer",{question:"wrong",answer:q.correct}).changed);r=teach(r,"answer",{question:q.id,answer:!recover&&i===0?q.options.find(o=>o.id!==q.correct).id:q.correct}).record;}
 for(const [i,c] of ASTRONOMY_S2_CASES.entries())for(const [n,key] of c.route.entries()){
  const v=astronomyS2ExamView(r,facts);assert.equal(v.step,n);world.refresh(lessons,false,0,v.visual);const status=world.status();assert(status.model&&status.practice.exam&&status.modelTriangles<=3000);models.add(status.model);peak=Math.max(peak,status.modelTriangles);
  assert(astronomyActors(layout,null,v.visual).some(a=>a.id===key));
  for(const extra of [{room:"hall"},{position:{x:0,z:0}},{isBlocked:()=>true},{animating:true}])assert(!act(r,key,extra).changed);
  assert(!teach(r,"submit").changed);
  if(!recover&&i===0&&n===0){const wrong=act(r,ASTRONOMY_ACTORS.east);assert(wrong.changed&&!wrong.ok);r=wrong.record;}
  if(!recover&&i===1&&n===1){const bad=act(r,ASTRONOMY_ACTORS.west);assert(bad.changed&&!bad.ok);r=bad.record;}
  const result=act(r,key);assert(result.ok&&result.changed,result.message);actions++;r=JSON.parse(JSON.stringify(result.record));assert(validAstronomyS2Exam(r,facts));
 }
 assert.equal(astronomyS2ExamView(r,facts).state,"return");return r;
}
let r=teach(undefined,"start").record;const started=structuredClone(r);assert(r);assert(!act(r,ASTRONOMY_ACTORS.chart).changed);r=play(r);assert.equal(astronomyS2ExamGrade(r,facts),null);
const first=teach(r,"submit");assert.deepEqual(first.grade,{theory:30,practice:56,total:86,attempt:1});assert(!teach(first.record,"submit").changed);assert(astronomyS2ExamView(first.record,facts).feedback.includes("condições"));
r=teach(first.record,"recover").record;assert.deepEqual(astronomyS2ExamGrade(r,facts),first.grade);r=play(r,true);const final=teach(r,"submit");assert.deepEqual(final.grade,{theory:40,practice:60,total:100,attempt:2});
assert.equal(actions,32);assert.equal(models.size,5);assert.deepEqual(lessons,pristine);
assert.deepEqual(cloneAstronomyS2Exam(final.record,facts),JSON.parse(JSON.stringify(final.record)));assert(!validAstronomyS2ExamShape({...final.record,steps:[0,0,6]}));assert(!validAstronomyS2Exam(final.record,{...facts,semesterAstronomyExam:undefined}));assert(!validAstronomyS2Exam(final.record,{...facts,actionDay:211}));
const full={...s1,semesterAstronomyS2Exam:final.record},pos={version:1,room:ASTRONOMY_SECTOR,x:layout.actors[0].x,z:layout.actors[0].z},packet={format:"Aurora.1",records:[pos,{...story,narrativeProgress:full},wallet,null,null]};delete packet.records[1].prepared;
assert(narrativeProgressCoherent(full,facts));assert.deepEqual(normalizeNarrativeProgress(full,facts),full);assert.deepEqual(validatePortableJourney(packet),packet);
const bad={...full,semesterAstronomyS2Exam:{...final.record,steps:[0,0,6]}};assert(!narrativeProgressCoherent(bad,facts));assert.throws(()=>validatePortableJourney({...packet,records:[pos,{...packet.records[1],narrativeProgress:bad},wallet,null,null]}));assert.deepEqual(normalizeNarrativeProgress(bad,facts),s1);
const recovering=astronomyExamTeacherAction(s1.semesterAstronomyExam,facts,{confirmed:true,room:ASTRONOMY_SECTOR,actor,type:"recover"}).record;assert(recovering&&!recovering.submitted);
const overlapping={...s1,semesterAstronomyExam:recovering,semesterAstronomyS2Exam:started};assert(!narrativeProgressCoherent(overlapping,facts));assert.equal(normalizeNarrativeProgress(overlapping,facts).semesterAstronomyS2Exam,undefined);
assert.equal(year1Coverage(lessons,null,null,null,null,null,null,null,null,null,null,{astronomia:final.grade}).rows.find(x=>x.id==="astronomia").semesters[1].exam,"graded");
world.refresh(lessons);assert(!world.status().practice.exam);world.dispose();root.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.materials.length,0);scene.dispose();engine.dispose();
console.log("ASTRONOMY_S2_SCOPE14_WEEK31_S1_PASS_40_60_THREE_MODELS_RECOVERY_SERIALIZATION_PASS",{actions,models:models.size,peak,first:first.grade,best:final.grade});

// Test-only: reuse a record earned through this actual assessment action engine.
export const closureExamFixture=structuredClone(final.record);
