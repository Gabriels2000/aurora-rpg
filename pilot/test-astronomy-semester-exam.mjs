import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {NullEngine,Scene} from "@babylonjs/core";
import {ASTRONOMY_S1_SPEC,ASTRONOMY_S1_CASES,astronomyExamView,astronomyExamGrade,astronomyExamTeacherAction,astronomyExamPracticeAction,validAstronomyExam} from "./src/year1-astronomy-exam.js";
import {ASTRONOMY_SECTOR,ASTRONOMY_ACTORS} from "./src/astronomy-practice.js";
import {LESSONS,emptyLessonProgress} from "./src/lesson-engine.js";
import {applyLessonAction} from "./test-lesson-gesture-actions.mjs";
import {astronomyAccess,astronomyStory,astronomyPlan} from "./test-astronomy-fixture.mjs";
import {academicBlocked,makeAcademicSector} from "./src/academic-sectors.js";
import {academicStateFor} from "./src/academic-access.js";
import {mountAstronomyPractice} from "./src/astronomy-practice-world.js";
import {calendarAction} from "./src/lote8-calendar.js";
import {teachingCheckpoint} from "./teaching-test-helpers.mjs";
import {narrativeFacts,emptyNarrativeProgress,normalizeNarrativeProgress,narrativeProgressCoherent} from "./src/narrative-engine.js";
import {validatePortableJourney} from "./src/journey.js";
import {year1Coverage} from "./src/year1-coverage.js";
import {createFacultyRoster} from "./src/school-population.js";
const canon=JSON.parse(readFileSync("./data/year1/exams.json")).semesterExams.find(e=>e.id===ASTRONOMY_S1_SPEC.id);
assert.deepEqual(canon.scopeLessonIds,ASTRONOMY_S1_SPEC.scope);assert.equal(canon.teacher,ASTRONOMY_S1_SPEC.teacher);assert.equal(canon.calendarWeek,15);assert.deepEqual(canon.sections.map(s=>s.weight),[40,60]);
let lessons=emptyLessonProgress();
for(const id of ASTRONOMY_S1_SPEC.scope){const l=LESSONS.find(l=>l.id===id);for(const s of l.stages)for(const a of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const r=applyLessonAction(lessons,id,{type:s.type==="dialogue"?"continue":"select",id:a});assert(r.ok,r.message);lessons=r.progress;}}
const pristine=structuredClone(lessons),wallet={version:1,studentCoins:0,cutsceneCompleted:true,inventory:[]};
let story={...astronomyStory,academicAccess:astronomyAccess,lessonProgress:lessons,narrativeProgress:emptyNarrativeProgress(),actionDay:2,actionBlockIndex:0};delete story.prepared;
while(story.actionDay<100){const period=story.actionBlockIndex,r=calendarAction(story,wallet,{type:period===11?"rest":"next-period",expectedDay:story.actionDay,expectedPeriod:period,ownBed:true,room:"residence-aurora",actor:"residence-rest"});assert(r.ok,r.message);story={...story,actionDay:r.actionDay,actionBlockIndex:r.actionBlockIndex,actionMinute:r.actionMinute,calendarProgress:r.calendarProgress};}
const cp=teachingCheckpoint(story,wallet,LESSONS.find(l=>l.id===ASTRONOMY_S1_SPEC.scope.at(-1)));story=cp.story;const f=narrativeFacts(story,wallet);
const person=createFacultyRoster().find(p=>p.name===ASTRONOMY_S1_SPEC.teacher),actor={kind:"teacher",id:"school-citizen-"+person.id,personId:person.id,label:person.name,roomId:ASTRONOMY_S1_SPEC.teacherRoom,teaching:true,subject:"Astronomia"};
const teach=(r,type,extra={},facts=f)=>astronomyExamTeacherAction(r,facts,{confirmed:true,room:ASTRONOMY_SECTOR,actor,type,...extra});
assert(!teach(undefined,"start",{confirmed:false}).changed);assert(!teach(undefined,"start",{actor:{...actor,teaching:false}}).changed);assert(!teach(undefined,"start",{}, {...f,actionDay:99}).changed);assert(!teach(undefined,"start",{}, {...f,completedLessonIds:f.completedLessonIds.slice(0,-1)}).changed);
const engine=new NullEngine(),scene=new Scene(engine),sector=makeAcademicSector(scene,ASTRONOMY_SECTOR,academicStateFor(astronomyAccess,astronomyStory)),world=mountAstronomyPractice(scene,sector.root,astronomyPlan),layout=world.layout;
const act=(r,key,extra={})=>{const a=layout.actors.find(a=>a.id===key);return astronomyExamPracticeAction(r,f,{actorId:a.id,position:a,room:ASTRONOMY_SECTOR,layout,isBlocked:(x,z)=>academicBlocked(ASTRONOMY_SECTOR,x,z,astronomyPlan),...extra});};
let actions=0,peak=0;const models=new Set();
function play(r,recover=false){
 for(const [i,q] of ASTRONOMY_S1_SPEC.questions.entries()){const v=astronomyExamView(r,f);assert(!Object.hasOwn(v.question,"correct"));assert(!teach(r,"answer",{question:"wrong",answer:q.correct}).changed);r=teach(r,"answer",{question:q.id,answer:!recover&&i===0?q.options.find(o=>o.id!==q.correct).id:q.correct}).record;}
 for(const [i,c] of ASTRONOMY_S1_CASES.entries())for(const [n,key] of c.route.entries()){
  const v=astronomyExamView(r,f);assert.equal(v.step,n);world.refresh(lessons,false,0,v.visual);const status=world.status();assert(status.model);assert.equal(status.practice.exam,true);models.add(status.model);peak=Math.max(peak,status.modelTriangles);assert(!act(r,key,{room:"hall"}).changed);assert(!act(r,key,{position:{x:0,z:0}}).changed);assert(!act(r,key,{isBlocked:()=>true}).changed);assert(!teach(r,"submit").changed);
  if(!recover&&i===0&&n===0){const wrong=act(r,ASTRONOMY_ACTORS.east);assert(wrong.changed&&!wrong.ok);r=wrong.record;}
  if(!recover&&i===1&&n===1){const bad=act(r,ASTRONOMY_ACTORS.west);assert(bad.changed&&!bad.ok);r=bad.record;}
  const result=act(r,key);
  assert(result.ok&&result.changed,result.message);actions++;r=JSON.parse(JSON.stringify(result.record));assert(validAstronomyExam(r,f));assert(narrativeProgressCoherent({...story.narrativeProgress,semesterAstronomyExam:r},f));
 }
 assert.equal(astronomyExamView(r,f).state,"return");return r;
}
let r=teach(undefined,"start").record;assert(r);assert(!act(r,ASTRONOMY_ACTORS.chart).changed);r=play(r);assert.equal(astronomyExamGrade(r,f),null);const first=teach(r,"submit");assert.deepEqual(first.grade,{theory:30,practice:56,total:86,attempt:1});assert(!teach(first.record,"submit").changed);
r=teach(first.record,"recover").record;assert.deepEqual(astronomyExamGrade(r,f),first.grade);r=play(r,true);const final=teach(r,"submit");assert.deepEqual(final.grade,{theory:40,practice:60,total:100,attempt:2});assert.equal(actions,32);assert.equal(models.size,5);assert.deepEqual(lessons,pristine);
story={...story,narrativeProgress:{...story.narrativeProgress,semesterAstronomyExam:final.record}};
const packet={format:"Aurora.1",records:[cp.position,story,wallet,null,null]};assert.deepEqual(validatePortableJourney(packet),packet);const forged={...final.record,steps:[0,0,6]},wrongStory={...story,narrativeProgress:{...story.narrativeProgress,semesterAstronomyExam:forged}};assert(!validAstronomyExam(forged,f));assert.throws(()=>validatePortableJourney({...packet,records:[cp.position,wrongStory,wallet,null,null]}));assert(!normalizeNarrativeProgress(wrongStory.narrativeProgress,f).semesterAstronomyExam);assert.deepEqual(normalizeNarrativeProgress(story.narrativeProgress,f).semesterAstronomyExam,final.record);assert.equal(year1Coverage(lessons,null,null,null,null,null,null,null,final.grade).rows.find(s=>s.id==="astronomia").semesters[0].exam,"graded");
world.refresh(lessons);assert(!world.status().practice.exam);world.dispose();sector.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.materials.length,0);scene.dispose();engine.dispose();
console.log("ASTRONOMY_S1_14_LESSONS_40_60_THREE_REAL_MODELS_RECOVERY_STRICT_PORTABLE_PASS",{actions,models:models.size,peak,first:first.grade,final:final.grade,schedule:[story.actionDay,story.actionBlockIndex]});

// Test-only: reuse a record earned through this actual assessment action engine.
export const closureExamFixture=structuredClone(final.record);
