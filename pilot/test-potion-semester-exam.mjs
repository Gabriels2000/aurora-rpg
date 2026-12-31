import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {NullEngine,Scene,TransformNode} from "@babylonjs/core";
import {POTION_S1_SPEC,POTION_S1_CASES,potionExamTeacherAction,potionExamPracticeAction,potionExamView,potionExamGrade,validPotionExam,clonePotionExam} from "./src/year1-potion-exam.js";
import {POTION_ACTORS as A,POTION_SECTOR,potionLabLayout} from "./src/potion-lab.js";
import {LESSONS,emptyLessonProgress} from "./src/lesson-engine.js";
import {applyLessonAction} from "./test-lesson-gesture-actions.mjs";
import {potionAcademicAccess} from "./test-potion-lab-fixture.mjs";
import {academicBlocked,academicPlan} from "./src/academic-sectors.js";
import {academicStateFromSave} from "./src/academic-access.js";
import {mountPotionLab} from "./src/potion-lab-world.js";
import {narrativeFacts,narrativeProgressCoherent,normalizeNarrativeProgress,emptyNarrativeProgress} from "./src/narrative-engine.js";
import {validatePortableJourney} from "./src/journey.js";
import {year1Coverage} from "./src/year1-coverage.js";
import {calendarAction} from "./src/lote8-calendar.js";
import {schoolClock,scheduledTeachingSite,createFacultyRoster} from "./src/school-population.js";
const canon=JSON.parse(readFileSync(new URL("./data/year1/exams.json",import.meta.url))).semesterExams.find(x=>x.id===POTION_S1_SPEC.id);assert.deepEqual(POTION_S1_SPEC.scope,canon.scopeLessonIds);assert.equal(canon.teacher,POTION_S1_SPEC.teacher);assert.equal(canon.calendarWeek,15);assert.deepEqual(canon.sections.map(s=>s.weight),[40,60]);
let lessons=emptyLessonProgress();for(const id of POTION_S1_SPEC.scope){const l=LESSONS.find(x=>x.id===id);for(const st of l.stages)for(const a of st.type==="dialogue"?["continue"]:st.type==="choice"?[st.correct]:st.order){const t=applyLessonAction(lessons,id,{type:st.type==="dialogue"?"continue":"select",id:a});assert(t.ok,t.message);lessons=t.progress;}}
assert(POTION_S1_SPEC.scope.every(id=>lessons.records[id].stage===8));const lessonBefore=structuredClone(lessons);
const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]},access=potionAcademicAccess;
let story={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,academicAccess:access,lessonProgress:lessons,narrativeProgress:emptyNarrativeProgress()};
const person=createFacultyRoster().find(p=>p.name==="Dorian Ashcombe");const actor={kind:"teacher",id:"school-citizen-"+person.id,personId:person.id,label:person.name,roomId:"laboratorio_de_pocoes",teaching:true,subject:"Poções"};const schedule=[];
for(let day=100;day<107;day++)for(const block of [2,4,6])if(scheduledTeachingSite(actor,POTION_SECTOR,schoolClock({actionDay:day,actionBlockIndex:block}),true))schedule.push({day,block});assert(schedule.length);
const due=schedule[0];for(let i=0;story.actionDay!==due.day||story.actionBlockIndex!==due.block;i++){assert(i<1400);const period=story.actionBlockIndex,result=calendarAction(story,wallet,{type:period===11?"rest":"next-period",expectedDay:story.actionDay,expectedPeriod:period,ownBed:true,room:"residence-aurora",actor:"residence-rest"});assert(result.ok,result.message);story={...story,actionDay:result.actionDay,actionBlockIndex:result.actionBlockIndex,actionMinute:result.actionMinute,calendarProgress:result.calendarProgress};}
const f=narrativeFacts(story,wallet),teacher=(r,type,x={},facts=f)=>potionExamTeacherAction(r,facts,{confirmed:true,room:POTION_SECTOR,actor,type,...x});
assert(narrativeProgressCoherent(story.narrativeProgress,f));assert(!teacher(undefined,"start",{confirmed:false}).changed);assert(!teacher(undefined,"start",{actor:{...actor,teaching:false}}).changed);assert(!teacher(undefined,"start",{actor:{...actor,roomId:"other"}}).changed);assert(!teacher(undefined,"start",{}, {...f,actionDay:99}).changed);assert(!teacher(undefined,"start",{}, {...f,completedLessonIds:f.completedLessonIds.slice(0,-1)}).changed);assert(!teacher(undefined,"start",{}, {...f,accessEvents:[]}).changed);
const engine=new NullEngine(),scene=new Scene(engine),parent=new TransformNode("test",scene),plan=academicPlan(POTION_SECTOR,academicStateFromSave(story,wallet)),layout=potionLabLayout(plan),world=mountPotionLab(scene,parent,plan);world.refresh(lessons);const origin=world.snapshot(),count=scene.meshes.length,blocked=(x,z)=>academicBlocked(POTION_SECTOR,x,z,plan);
const practice=(r,id,x={})=>potionExamPracticeAction(r,f,{actorId:id,room:POTION_SECTOR,position:layout.actors.find(a=>a.id===id),layout,isBlocked:blocked,...x});
let calls=0,peak=0;
function play(r,recovery=false){
 for(const [i,q] of POTION_S1_SPEC.questions.entries()){const v=potionExamView(r,f);assert(v.question&&!Object.hasOwn(v.question,"correct"));assert(!teacher(r,"answer",{question:"other",answer:q.correct}).changed);const t=teacher(r,"answer",{question:q.id,answer:!recovery&&i===0?q.options.find(o=>o.id!==q.correct).id:q.correct});assert(t.changed);r=t.record;assert(validPotionExam(r,f));}
 for(const [i,c] of POTION_S1_CASES.entries()){
  const samples=[];world.refresh(lessons,potionExamView(r,f).visual);const initial=world.snapshot().exam;
  for(const [step,id] of c.actions.entries()){
   assert(!teacher(r,"submit").changed);assert(!practice(r,id,{room:"hall"}).changed);assert(!practice(r,id,{position:{x:0,z:0}}).changed);assert(!practice(r,id,{position:{...layout.actors.find(a=>a.id===id),y:3}}).changed);assert(!practice(r,id,{isBlocked:()=>true}).changed);
   if(!recovery&&i===0&&step===1){const wrong=practice(r,A.b);assert(wrong.changed&&!wrong.ok);r=wrong.record;assert.equal(r.errors[0],1);assert.equal(r.steps[0],1);}
   if(step>0&&id!==A.card){const reread=practice(r,A.card);assert(!reread.changed&&reread.ok);}
   const t=practice(r,id);assert(t.changed&&t.ok,t.message);r=t.record;calls++;assert(validPotionExam(r,f));const v=potionExamView(r,f);world.refresh(lessons,v.visual);const s=world.snapshot();assert.equal(s.exam.step,v.visual.step);samples.push(s.exam);assert.equal(scene.meshes.length,count);assert.equal(scene.lights.length,0);peak=Math.max(peak,s.activeBatches);assert(s.activeBatches<=12&&s.triangles<3000);r=JSON.parse(JSON.stringify(r));
  }
  const v=potionExamView(r,f);assert.equal(v.state,"explain");assert(!Object.hasOwn(v.question,"correct"));assert(samples.at(-1).archived);assert.deepEqual(samples.at(-1).objects,initial.objects);assert(!practice(r,A.pot).changed);
  if(i===0){assert.deepEqual(samples[2].placed,["a"]);assert.deepEqual(samples[4].placed,["a","b"]);assert.deepEqual(samples.at(-1).placed,[]);}
  if(i===1){assert.equal(samples[3].scale,"B");assert.equal(samples[3].marks,2);assert.equal(samples[6].scale,"A");assert.equal(samples[6].marks,1);assert.equal(samples[8].scale,null);}
  if(i===2){assert(samples[2].active&&!samples[2].clear);assert(samples[4].active&&samples[4].clear);assert(!samples.at(-1).active);}
  const q=c.explanation,attempt=teacher(r,"explain",{question:q.id,answer:!recovery&&i===1?q.options.find(o=>o.id!==q.correct).id:q.correct});assert(attempt.changed);r=attempt.record;assert(validPotionExam(r,f));
 }
 assert.equal(potionExamView(r,f).state,"return");world.refresh(lessons);assert.equal(world.snapshot().lesson,origin.lesson);return r;
}
let first=teacher(undefined,"start").record;assert(!practice(first,A.card).changed);first=play(first);assert.equal(potionExamGrade(first,f),null);const submitted=teacher(first,"submit");assert.deepEqual(submitted.grade,{theory:30,practice:53,total:83,attempt:1});assert(!teacher(submitted.record,"submit").changed);
let recovery=teacher(submitted.record,"recover").record;assert.equal(recovery.attempt,2);assert.deepEqual(potionExamGrade(recovery,f),submitted.grade);recovery=play(recovery,true);const improved=teacher(recovery,"submit");assert.deepEqual(improved.grade,{theory:40,practice:60,total:100,attempt:2});assert.equal(calls,60);assert.deepEqual(lessons,lessonBefore);
const record=improved.record,finalStory={...story,narrativeProgress:{...story.narrativeProgress,semesterPotionExam:record}};assert(narrativeProgressCoherent(finalStory.narrativeProgress,f));assert.deepEqual(normalizeNarrativeProgress(finalStory.narrativeProgress,f).semesterPotionExam,clonePotionExam(record,f));assert(!normalizeNarrativeProgress(finalStory.narrativeProgress,{...f,accessEvents:[]}).semesterPotionExam);
const position={version:1,room:POTION_SECTOR,x:layout.actors[0].x,z:layout.actors[0].z},packet={format:"Aurora.1",records:[position,finalStory,wallet,null,null]};assert.deepEqual(validatePortableJourney(packet),packet);for(const forged of [{...record,steps:[11,0,9]},{...record,explanations:[]},{...record,errors:[0,-1,0]}]){assert(!validPotionExam(forged,f));assert.throws(()=>validatePortableJourney({...packet,records:[position,{...finalStory,narrativeProgress:{...finalStory.narrativeProgress,semesterPotionExam:forged}},wallet,null,null]}));}
assert.equal(year1Coverage(lessons,null,null,null,null,null,improved.grade).rows.find(s=>s.id==="pocoes").semesters[0].exam,"graded");world.dispose();parent.dispose();assert.equal(scene.meshes.length,0);scene.dispose();engine.dispose();
console.log("POTION_S1_14_LESSONS_40_60_THREE_SEALED_PHYSICAL_CASES_EXPLANATIONS_RECOVERY_PORTABLE_PASS",JSON.stringify({first:submitted.grade,improved:improved.grade,calls,peak,schedule}));
// Reused only by the later-semester physical regression: grade produced by
// the real teacher/practice engine, not manually authored totals.
export const verifiedPotionS1Story=finalStory;

// Test-only: reuse a record earned through this actual assessment action engine.
export const closureExamFixture=structuredClone(improved.record);
