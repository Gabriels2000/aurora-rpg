import {selectExamSemester,simultaneousExamAttempts} from "./src/semester-exam-selection.js";
import {validatePortableJourney} from "./src/journey.js";
import {year1Coverage} from "./src/year1-coverage.js";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {NullEngine,Scene} from "@babylonjs/core";
import {CREATURE_S1_SPEC,CREATURE_S1_CASES,creatureExamView,creatureExamTeacherAction,creatureExamPracticeAction} from "./src/year1-creature-exam.js";
import {CREATURE_S2_SPEC,CREATURE_S2_CASES,creatureFinalView,creatureFinalGrade,creatureFinalTeacherAction,creatureFinalPracticeAction,validCreatureFinalShape,validCreatureFinal,cloneCreatureFinal} from "./src/year1-creature-final.js";
import {CREATURE_SECTOR,CREATURE_EXERCISES,creatureStudyExpectedAnswer} from "./src/creature-study.js";
import {LESSONS,emptyLessonProgress} from "./src/lesson-engine.js";
import {applyLessonAction} from "./test-lesson-gesture-actions.mjs";
import {creatureAccess,creatureStory,creaturePlan} from "./test-creature-study-fixture.mjs";
import {academicBlocked,makeAcademicSector} from "./src/academic-sectors.js";
import {academicStateFor} from "./src/academic-access.js";
import {mountCreatureStudy} from "./src/creature-study-world.js";
import {calendarAction} from "./src/lote8-calendar.js";
import {narrativeFacts,emptyNarrativeProgress,narrativeProgressCoherent,normalizeNarrativeProgress} from "./src/narrative-engine.js";
import {createFacultyRoster} from "./src/school-population.js";
const canon=JSON.parse(readFileSync("./data/year1/exams.json")).semesterExams.find(e=>e.id===CREATURE_S2_SPEC.id);
assert.deepEqual(canon.scopeLessonIds,CREATURE_S2_SPEC.scope);assert.equal(canon.calendarWeek,31);assert.equal(canon.teacher,CREATURE_S2_SPEC.teacher);assert.deepEqual(canon.sections.map(s=>s.weight),[40,60]);
const wallet={version:1,studentCoins:0,cutsceneCompleted:true,inventory:[]};let story={...creatureStory,academicAccess:creatureAccess,lessonProgress:emptyLessonProgress(),narrativeProgress:emptyNarrativeProgress(),actionDay:2,actionBlockIndex:0};delete story.prepared;
function complete(ids){for(const id of ids){const l=LESSONS.find(l=>l.id===id);assert(l);for(const stage of l.stages)for(const a of stage.type==="dialogue"?["continue"]:stage.type==="choice"?[stage.correct]:stage.order){const r=applyLessonAction(story.lessonProgress,id,{type:stage.type==="dialogue"?"continue":"select",id:a});assert(r.ok,r.message);story.lessonProgress=r.progress;}}}
function advance(day){for(let i=0;story.actionDay<day;i++){assert(i<3000);const period=story.actionBlockIndex,r=calendarAction(story,wallet,{type:period===11?"rest":"next-period",expectedDay:story.actionDay,expectedPeriod:period,ownBed:true,room:"residence-aurora",actor:"residence-rest"});assert(r.ok,r.message);story={...story,actionDay:r.actionDay,actionBlockIndex:r.actionBlockIndex,actionMinute:r.actionMinute,calendarProgress:r.calendarProgress};}}
complete(CREATURE_S1_SPEC.scope);advance(100);
const person=createFacultyRoster().find(p=>p.name===CREATURE_S1_SPEC.teacher),actor={kind:"teacher",id:"school-citizen-"+person.id,personId:person.id,label:person.name,roomId:CREATURE_S1_SPEC.teacherRoom,teaching:true,subject:"Introdução às Criaturas"};
const engine=new NullEngine(),scene=new Scene(engine),sector=makeAcademicSector(scene,CREATURE_SECTOR,academicStateFor(creatureAccess,creatureStory)),world=mountCreatureStudy(scene,sector.root,creaturePlan),layout=world.layout;
const teacher=(fn,r,f,type,extra={})=>fn(r,f,{confirmed:true,room:CREATURE_SECTOR,actor,type,...extra});
const mark=(fn,r,f,key,extra={})=>{const a=layout.actors.find(a=>a.key===key);return fn(r,f,{actorId:a.id,position:a,room:CREATURE_SECTOR,layout,isBlocked:(x,z)=>academicBlocked(CREATURE_SECTOR,x,z,creaturePlan),supervised:true,...extra});};
const f1=narrativeFacts(story,wallet);let first=teacher(creatureExamTeacherAction,undefined,f1,"start").record;
for(const q of CREATURE_S1_SPEC.questions){const r=teacher(creatureExamTeacherAction,first,f1,"answer",{question:q.id,answer:q.correct});assert(r.ok);first=r.record;}
for(const c of CREATURE_S1_CASES)for(const [n,key] of c.route.entries()){const r=mark(creatureExamPracticeAction,first,f1,key,key==="record"?{type:"submit",answer:creatureStudyExpectedAnswer(c.index,n)[0]}:{});assert(r.ok,r.message);first=r.record;}
first=teacher(creatureExamTeacherAction,first,f1,"submit").record;assert.equal(creatureExamView(first,f1).state,"graded");
story.narrativeProgress.semesterCreatureExam=first;advance(114);complete(CREATURE_S2_SPEC.scope);
assert(!creatureFinalView(undefined,{...narrativeFacts(story,wallet),creatureS1:first}).available);
advance(212);const facts={...narrativeFacts(story,wallet),creatureS1:first},initial=structuredClone(story.lessonProgress),teach=(r,t,e={})=>teacher(creatureFinalTeacherAction,r,facts,t,e);
assert(creatureFinalView(undefined,facts).available);
assert(!teacher(creatureFinalTeacherAction,undefined,{...facts,creatureS1:undefined},"start").changed);
assert(!teacher(creatureFinalTeacherAction,undefined,{...facts,actionDay:211},"start").changed);
assert(!teacher(creatureFinalTeacherAction,undefined,{...facts,completedLessonIds:facts.completedLessonIds.slice(0,-1)},"start").changed);
assert(!teach(undefined,"start",{actor:{...actor,teaching:false}}).changed);
assert(!validCreatureFinalShape(first));assert(!validCreatureFinalShape({...first,id:CREATURE_S2_SPEC.id}));
let actions=0,peak=0;const models=new Set(),step=(r,key,e={})=>mark(creatureFinalPracticeAction,r,facts,key,e);
function play(r,correct){
 for(const [i,q] of CREATURE_S2_SPEC.questions.entries()){
  assert(!Object.hasOwn(creatureFinalView(r,facts).question,"correct"));
  const x=teach(r,"answer",{question:q.id,answer:correct||i!==0?q.correct:q.options.find(o=>o.id!==q.correct).id});assert(x.ok);r=x.record;
 }
 for(const [i,c] of CREATURE_S2_CASES.entries())for(const [j,key] of c.route.entries()){
  const v=creatureFinalView(r,facts);assert.equal(v.caseIndex,i);assert.equal(v.step,j);world.refresh(story.lessonProgress,v.visual);
  const status=world.status();assert(status.inanimate);assert.equal(status.activeReplicas.length,1);assert.equal(status.laterResident,2);
  const m=scene.meshes.find(m=>m.name===status.activeReplicas[0]);models.add(m.name);peak=Math.max(peak,m.getTotalIndices()/3);
  assert(!teach(r,"submit").changed);
  for(const e of [{supervised:false},{room:"hall"},{position:{x:0,z:0}},{isBlocked:()=>true}])assert(!step(r,key,e).changed);
  if(!correct&&i===0&&j===0){const bad=step(r,"retreat");assert(bad.changed&&!bad.ok);r=bad.record;}
  if(key==="record"){const offered=step(r,key);assert(offered.choices.length===3&&!offered.changed);
   if(!correct&&i===1&&j===c.route.indexOf("record")){const bad=step(r,key,{type:"submit",answer:"infer"});assert(bad.changed&&!bad.ok);r=bad.record;}
  }
  const x=step(r,key,key==="record"?{type:"submit",answer:creatureStudyExpectedAnswer(c.index,j)[0]}:{});assert(x.changed&&x.ok,x.message);r=x.record;actions++;assert(validCreatureFinal(r,facts));assert.deepEqual(cloneCreatureFinal(JSON.parse(JSON.stringify(r)),facts),r);
 }
 assert.equal(creatureFinalView(r,facts).state,"return");return teach(r,"submit");
}
const low=play(teach(undefined,"start").record,false);assert.deepEqual(low.grade,{theory:30,practice:56,total:86,attempt:1});
const recovery=teach(low.record,"recover").record;assert.deepEqual(creatureFinalGrade(recovery,facts),low.grade);
const best=play(recovery,true);assert.deepEqual(best.grade,{theory:40,practice:60,total:100,attempt:2});
const repeat=teach(best.record,"recover").record;assert.deepEqual(creatureFinalGrade(repeat,facts),best.grade);
const worse=play(repeat,false);assert.deepEqual(worse.grade,best.grade);assert.equal(worse.record.attempt,3);assert.equal(actions,54);assert.equal(models.size,6);assert(peak<3000);assert.deepEqual(story.lessonProgress,initial);
assert(!validCreatureFinal({...worse.record,steps:[0,6,6]},facts));assert(!validCreatureFinal(worse.record,{...facts,creatureS1:undefined}));
assert.deepEqual(cloneCreatureFinal(worse.record,facts),worse.record);
// Actual portable integration: preserve S1 and final as independent receipts.
const finalRecord=worse.record,integrated={...story,narrativeProgress:{...story.narrativeProgress,semesterCreatureExam:first,semesterCreatureFinal:finalRecord}};
const integratedFacts=narrativeFacts(integrated,wallet);assert(narrativeProgressCoherent(integrated.narrativeProgress,integratedFacts));
assert.deepEqual(normalizeNarrativeProgress(JSON.parse(JSON.stringify(integrated.narrativeProgress)),integratedFacts).semesterCreatureFinal,finalRecord);
const packet={format:"Aurora.1",records:[{version:1,room:"academic-floor-6",x:layout.actors[0].x,z:layout.actors[0].z},integrated,wallet,null,null]};
assert.deepEqual(validatePortableJourney(packet),packet);
const missingS1={...integrated,narrativeProgress:{...integrated.narrativeProgress,semesterCreatureExam:undefined}};
assert(!narrativeProgressCoherent(missingS1.narrativeProgress,integratedFacts));
assert.throws(()=>validatePortableJourney({...packet,records:[packet.records[0],missingS1,wallet,null,null]}));
assert.equal(normalizeNarrativeProgress(missingS1.narrativeProgress,integratedFacts).semesterCreatureFinal,undefined);
const s1Recovery=teacher(creatureExamTeacherAction,first,f1,"recover").record,s2Recovery=repeat;
assert(simultaneousExamAttempts(s1Recovery,s2Recovery));
const simultaneous={...integrated.narrativeProgress,semesterCreatureExam:s1Recovery,semesterCreatureFinal:s2Recovery};
assert(!narrativeProgressCoherent(simultaneous,integratedFacts));assert.equal(normalizeNarrativeProgress(simultaneous,integratedFacts).semesterCreatureFinal,undefined);
const recoveredS1={...integrated.narrativeProgress,semesterCreatureExam:s1Recovery};
assert(narrativeProgressCoherent(recoveredS1,integratedFacts),"S1 review remains permissible after S2 submission");
assert.deepEqual(normalizeNarrativeProgress(recoveredS1,integratedFacts).semesterCreatureFinal,finalRecord);
const firstView={available:true,state:"graded"},secondView={available:true,state:"graded"};
assert.equal(selectExamSemester(first,finalRecord,firstView,secondView).semester,2);
assert.equal(selectExamSemester(first,finalRecord,firstView,secondView,1).semester,1);
assert.equal(selectExamSemester(s1Recovery,finalRecord,{available:true,state:"theory"},secondView,2).semester,1);
assert.equal(selectExamSemester(first,s2Recovery,firstView,{available:true,state:"practice"},1).semester,2);
assert.equal(selectExamSemester(first,undefined,firstView,{available:false},2).semester,1);
const coverage=year1Coverage(story.lessonProgress,...Array(10).fill(null),{criaturas_intro:best.grade});
assert.equal(coverage.rows.find(r=>r.id==="criaturas_intro").semesters[1].exam,"graded");
console.log("CREATURE_FINAL_PORTABLE_INTEGRATION_S1_REVIEW_CONFLICT_AND_COVERAGE_PASS");
world.dispose();sector.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.materials.length,0);scene.dispose();engine.dispose();
console.log("CREATURE_FINAL_WEEK31_SCOPE14_40_60_54_ACTIONS_RECOVERY_BEST_PASS",{actions,models:models.size,peak,first:low.grade,best:best.grade,retained:worse.grade});

// Test-only: reuse a record earned through this actual assessment action engine.
export const closureExamFixture=structuredClone(best.record);
