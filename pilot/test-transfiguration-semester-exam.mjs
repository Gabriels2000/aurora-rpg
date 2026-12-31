import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {NullEngine,Scene,VertexBuffer} from "@babylonjs/core";
import {TRANSFIG_S1_SPEC,TRANSFIG_S1_CASES,transfigurationExamTeacherAction,transfigurationExamPracticeAction,transfigurationExamView,transfigurationExamGrade,validTransfigurationExam,cloneTransfigurationExam} from "./src/year1-transfiguration-exam.js";
import {TRANSFIG_ACTORS as A,TRANSFIG_PRECISION_PATTERN} from "./src/transfiguration-practice.js";
import {LESSONS,emptyLessonProgress} from "./src/lesson-engine.js";
import {applyLessonAction,traceSample} from "./test-lesson-gesture-actions.mjs";
import {transfigurationAcademicAccess} from "./test-transfiguration-lab-fixture.mjs";
import {academicBlocked,makeAcademicSector} from "./src/academic-sectors.js";
import {academicStateFor} from "./src/academic-access.js";
import {narrativeFacts,narrativeProgressCoherent,normalizeNarrativeProgress,emptyNarrativeProgress} from "./src/narrative-engine.js";
import {validatePortableJourney} from "./src/journey.js";
import {year1Coverage} from "./src/year1-coverage.js";
import {calendarAction} from "./src/lote8-calendar.js";
import {schoolClock,scheduledTeachingSite,createFacultyRoster} from "./src/school-population.js";
const canon=JSON.parse(readFileSync(new URL("./data/year1/exams.json",import.meta.url))).semesterExams.find(x=>x.id===TRANSFIG_S1_SPEC.id);
assert.deepEqual(TRANSFIG_S1_SPEC.scope,canon.scopeLessonIds);assert.equal(canon.teacher,TRANSFIG_S1_SPEC.teacher);assert.equal(canon.calendarWeek,15);
let lessons=emptyLessonProgress();
for(const id of TRANSFIG_S1_SPEC.scope){
 const l=LESSONS.find(x=>x.id===id);assert(l);
 for(const s of l.stages)for(const a of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const t=applyLessonAction(lessons,id,{type:s.type==="dialogue"?"continue":"select",id:a});assert(t.ok,t.message);lessons=t.progress;}
}
assert(TRANSFIG_S1_SPEC.scope.every(id=>lessons.records[id].stage===8));
const access=transfigurationAcademicAccess(),wallet={version:1,studentCoins:0,cutsceneCompleted:true,inventory:[]};let story={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,academicAccess:access,lessonProgress:lessons,narrativeProgress:emptyNarrativeProgress()};
const person=createFacultyRoster().find(p=>p.name==="Eveline Thorne");
const actor={kind:"teacher",id:"school-citizen-"+person.id,personId:person.id,label:person.name,roomId:"sala_de_demonstracoes",teaching:true,subject:"Transfiguração"};
const schedule=[];for(let day=100;day<107;day++)for(const block of [2,4,6]){const clock=schoolClock({actionDay:day,actionBlockIndex:block});if(scheduledTeachingSite(actor,"academic-floor-4",clock,true))schedule.push({day,block});}
assert(schedule.length>0);const due=schedule[0];
for(let i=0;story.actionDay!==due.day||story.actionBlockIndex!==due.block;i++){
 assert(i<1400,"Calendar replay did not reach week 15");
 const period=story.actionBlockIndex,result=calendarAction(story,wallet,{type:period===11?"rest":"next-period",expectedDay:story.actionDay,expectedPeriod:period,ownBed:true,room:"residence-aurora",actor:"residence-rest"});
 assert(result.ok,result.message);story={...story,actionDay:result.actionDay,actionBlockIndex:result.actionBlockIndex,actionMinute:result.actionMinute,calendarProgress:result.calendarProgress};
}
const f=narrativeFacts(story,wallet),teacher=(r,type,x={},facts=f)=>transfigurationExamTeacherAction(r,facts,{confirmed:true,room:"academic-floor-4",actor,type,...x});
assert(narrativeProgressCoherent(story.narrativeProgress,f));assert(!teacher(undefined,"start",{confirmed:false}).changed);assert(!teacher(undefined,"start",{actor:{...actor,teaching:false}}).changed);assert(!teacher(undefined,"start",{actor:{...actor,roomId:"sala_de_transfiguracao"}}).changed);assert(!teacher(undefined,"start",{}, {...f,actionDay:99}).changed);assert(!teacher(undefined,"start",{}, {...f,completedLessonIds:f.completedLessonIds.slice(0,-1)}).changed);
const engine=new NullEngine(),scene=new Scene(engine),sector=makeAcademicSector(scene,"academic-floor-4",academicStateFor(access,{...story,prepared:true})),lab=sector.transfigurationLab,layout=lab.layout;
const blocked=(x,z)=>academicBlocked("academic-floor-4",x,z,sector.plan);
const practice=(r,id,extra={})=>transfigurationExamPracticeAction(r,f,{actorId:id,room:"academic-floor-4",position:layout.actors.find(a=>a.id===id),layout,isBlocked:blocked,animating:lab.busy(),...extra});
const pos=()=>new Float32Array(lab.mesh.getVerticesData(VertexBuffer.PositionKind)),start=pos();
let at=20,calls=0;
function checkVisual(r){
 const v=transfigurationExamView(r,f);
 if(v.state==="practice"){const status=lab.status();assert.deepEqual(status.shapes,v.visual.shapes);assert.equal(status.paperState,v.visual.paperState);assert.equal(status.tokenState,v.visual.tokenState);}
}
function play(r,recovery=false){
 for(const [i,question] of TRANSFIG_S1_SPEC.questions.entries()){
  const v=transfigurationExamView(r,f);assert(v.question&&!Object.hasOwn(v.question,"correct"));
  assert(!teacher(r,"answer",{question:"other",answer:question.correct}).changed);
  const answer=!recovery&&i===1?question.options.find(x=>x.id!==question.correct).id:question.correct;
  r=teacher(r,"answer",{question:question.id,answer}).record;assert(validTransfigurationExam(r,f));
 }
 const initial=transfigurationExamView(r,f);lab.refresh(lessons,initial.visual);
 for(const [i,c] of TRANSFIG_S1_CASES.entries()){
  for(const [step,id] of c.actions.entries()){
   assert(!teacher(r,"submit").changed);
   assert(!practice(r,id,{room:"hall"}).changed);assert(!practice(r,id,{position:{x:0,z:0}}).changed);assert(!practice(r,id,{isBlocked:()=>true}).changed);
   if(!recovery&&i===0&&step===1){const wrong=practice(r,A.a);assert(wrong.changed&&!wrong.ok);r=wrong.record;assert.equal(r.errors[0],1);assert.equal(r.steps[0],1);}
   let result=practice(r,id);
   if(result.gestureRequired){
    assert(!result.changed);
    if(!recovery){const wrong=practice(r,id,{type:"gesture",points:traceSample(TRANSFIG_PRECISION_PATTERN).reverse()});assert(wrong.changed&&!wrong.ok);r=wrong.record;assert.equal(r.errors[2],1);}
    result=practice(r,id,{type:"gesture",points:traceSample(TRANSFIG_PRECISION_PATTERN)});
   }
   assert(result.changed&&result.ok,result.message);r=result.record;assert(validTransfigurationExam(r,f));calls++;lab.apply({...result,progress:lessons},at);
   if(result.action==="apply"||result.action==="restore"){
    assert(lab.busy());assert(!practice(r,id).changed);const old=pos();lab.update(at+400);assert(lab.status().blend>0&&lab.status().blend<1);assert.notDeepEqual([...pos()],[...old]);lab.update(at+1100);assert(!lab.busy());
   }
   at+=1500;checkVisual(r);r=JSON.parse(JSON.stringify(r));
   if(i===2&&step===6)assert.deepEqual(lab.status().shapes,{a:"circle",b:"diamond"});
   if(i===2&&step===8)assert.deepEqual(lab.status().shapes,{a:"square",b:"diamond"});
  }
  assert.deepEqual([...pos()],[...start],"Case must leave all original fixtures restored");
 }
 assert.equal(transfigurationExamView(r,f).state,"return");return r;
}
let first=teacher(undefined,"start").record;assert(validTransfigurationExam(first,f));assert(!practice(first,A.card).changed);
first=play(first);assert.equal(transfigurationExamGrade(first,f),null);
const submitted=teacher(first,"submit");assert.deepEqual(submitted.grade,{theory:30,practice:56,total:86,attempt:1});assert(!teacher(submitted.record,"submit").changed);
let recovery=teacher(submitted.record,"recover").record;assert.equal(recovery.attempt,2);assert.deepEqual(transfigurationExamGrade(recovery,f),submitted.grade);
recovery=play(recovery,true);const improved=teacher(recovery,"submit");assert.deepEqual(improved.grade,{theory:40,practice:60,total:100,attempt:2});assert.equal(calls,50);
const record=improved.record,finalStory={...story,narrativeProgress:{...story.narrativeProgress,semesterTransfigurationExam:record}};
assert(narrativeProgressCoherent(finalStory.narrativeProgress,f));assert.deepEqual(normalizeNarrativeProgress(finalStory.narrativeProgress,f).semesterTransfigurationExam,cloneTransfigurationExam(record,f));assert(!normalizeNarrativeProgress(finalStory.narrativeProgress,{...f,completedLessonIds:[]}).semesterTransfigurationExam);
const position={version:1,room:"academic-floor-4",x:layout.actors[0].x,z:layout.actors[0].z},packet={format:"Aurora.1",records:[position,finalStory,wallet,null,null]};
assert.deepEqual(validatePortableJourney(packet),packet);const forged={...record,steps:[6,0,11]};assert(!validTransfigurationExam(forged,f));assert.throws(()=>validatePortableJourney({...packet,records:[position,{...finalStory,narrativeProgress:{...finalStory.narrativeProgress,semesterTransfigurationExam:forged}},wallet,null,null]}));
assert.equal(year1Coverage(lessons,null,null,improved.grade).rows.find(s=>s.id==="transfiguracao").semesters[0].exam,"graded");
sector.dispose();assert.equal(scene.meshes.length,0);scene.dispose();engine.dispose();
console.log("TRANSFIGURATION_S1_14_LESSONS_40_60_THREE_PHYSICAL_CASES_PRECISION_RECOVERY_PORTABLE_PASS",JSON.stringify({first:submitted.grade,improved:improved.grade,calls,schedule}));

// Test-only: reuse a record earned through this actual assessment action engine.
export const closureExamFixture=structuredClone(improved.record);
