import {transfigurationExamTeacherAction} from "./src/year1-transfiguration-exam.js";
import {chooseSemesterExam} from "./src/academic-semester-selection.js";
import {TRANSFIG_S1_SPEC} from "./src/year1-transfiguration-exam.js";
import {completeTransfigurationS1Fixture} from "./test-transfiguration-s1-fixture.mjs";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {NullEngine,Scene,VertexBuffer} from "@babylonjs/core";
import {TRANSFIG_S2_SPEC,TRANSFIG_S2_CASES,transfigurationS2ExamTeacherAction,transfigurationS2ExamPracticeAction,transfigurationS2ExamView,transfigurationS2ExamGrade,validTransfigurationS2Exam,cloneTransfigurationS2Exam} from "./src/year1-transfiguration-s2-exam.js";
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
const canon=JSON.parse(readFileSync(new URL("./data/year1/exams.json",import.meta.url))).semesterExams.find(x=>x.id===TRANSFIG_S2_SPEC.id);
assert.deepEqual(TRANSFIG_S2_SPEC.scope,canon.scopeLessonIds);assert.equal(canon.teacher,TRANSFIG_S2_SPEC.teacher);assert.equal(canon.calendarWeek,31);
let lessons=emptyLessonProgress();
for(const id of [...TRANSFIG_S1_SPEC.scope,...TRANSFIG_S2_SPEC.scope]){
 const l=LESSONS.find(x=>x.id===id);assert(l);
 for(const s of l.stages)for(const a of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const t=applyLessonAction(lessons,id,{type:s.type==="dialogue"?"continue":"select",id:a});assert(t.ok,t.message);lessons=t.progress;}
}
assert([...TRANSFIG_S1_SPEC.scope,...TRANSFIG_S2_SPEC.scope].every(id=>lessons.records[id].stage===8));
const access=transfigurationAcademicAccess(),wallet={version:1,studentCoins:0,cutsceneCompleted:true,inventory:[]};let story={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,academicAccess:access,lessonProgress:lessons,narrativeProgress:emptyNarrativeProgress()};
const person=createFacultyRoster().find(p=>p.name==="Eveline Thorne");
const actor={kind:"teacher",id:"school-citizen-"+person.id,personId:person.id,label:person.name,roomId:"sala_de_demonstracoes",teaching:true,subject:"Transfiguração"};
const schedule=[];for(let day=212;day<219;day++)for(const block of [2,4,6]){const clock=schoolClock({actionDay:day,actionBlockIndex:block});if(scheduledTeachingSite(actor,"academic-floor-4",clock,true))schedule.push({day,block});}
assert(schedule.length>0);const due=schedule[0];
for(let i=0;story.actionDay!==due.day||story.actionBlockIndex!==due.block;i++){
 assert(i<3000,"Calendar replay did not reach week 31");
 const period=story.actionBlockIndex,result=calendarAction(story,wallet,{type:period===11?"rest":"next-period",expectedDay:story.actionDay,expectedPeriod:period,ownBed:true,room:"residence-aurora",actor:"residence-rest"});
 assert(result.ok,result.message);story={...story,actionDay:result.actionDay,actionBlockIndex:result.actionBlockIndex,actionMinute:result.actionMinute,calendarProgress:result.calendarProgress};
}
const s1=completeTransfigurationS1Fixture(story,wallet);story.narrativeProgress.semesterTransfigurationExam=s1;
const f=narrativeFacts(story,wallet),teacher=(r,type,x={},facts=f)=>transfigurationS2ExamTeacherAction(r,facts,s1,{confirmed:true,room:"academic-floor-4",actor,type,...x});
assert(narrativeProgressCoherent(story.narrativeProgress,f));assert(!teacher(undefined,"start",{confirmed:false}).changed);assert(!teacher(undefined,"start",{actor:{...actor,teaching:false}}).changed);assert(!teacher(undefined,"start",{actor:{...actor,roomId:"sala_de_transfiguracao"}}).changed);assert(!teacher(undefined,"start",{}, {...f,actionDay:211}).changed);assert(!teacher(undefined,"start",{}, {...f,completedLessonIds:f.completedLessonIds.slice(0,-1)}).changed);
const engine=new NullEngine(),scene=new Scene(engine),sector=makeAcademicSector(scene,"academic-floor-4",academicStateFor(access,{...story,prepared:true})),lab=sector.transfigurationLab,layout=lab.layout;
const blocked=(x,z)=>academicBlocked("academic-floor-4",x,z,sector.plan);
const practice=(r,id,extra={})=>transfigurationS2ExamPracticeAction(r,f,s1,{actorId:id,room:"academic-floor-4",position:layout.actors.find(a=>a.id===id),layout,isBlocked:blocked,animating:lab.busy(),...extra});
const pos=()=>new Float32Array(lab.mesh.getVerticesData(VertexBuffer.PositionKind)),start=pos();
let at=20,calls=0;
function checkVisual(r){
 const v=transfigurationS2ExamView(r,f,s1);
 if(v.state==="practice"){const status=lab.status();assert.deepEqual(status.shapes,v.visual.shapes);assert.equal(status.paperState,v.visual.paperState);assert.equal(status.tokenState,v.visual.tokenState);}
}
function play(r,recovery=false){
 for(const [i,question] of TRANSFIG_S2_SPEC.questions.entries()){
  const v=transfigurationS2ExamView(r,f,s1);assert(v.question&&!Object.hasOwn(v.question,"correct"));
  assert(!teacher(r,"answer",{question:"other",answer:question.correct}).changed);
  const answer=!recovery&&i===1?question.options.find(x=>x.id!==question.correct).id:question.correct;
  r=teacher(r,"answer",{question:question.id,answer}).record;assert(validTransfigurationS2Exam(r,f,s1));
 }
 const initial=transfigurationS2ExamView(r,f,s1);lab.refresh(lessons,initial.visual);
 for(const [i,c] of TRANSFIG_S2_CASES.entries()){
  for(const [step,id] of c.actions.entries()){
   assert(!teacher(r,"submit").changed);
   assert(!practice(r,id,{room:"hall"}).changed);assert(!practice(r,id,{position:{x:0,z:0}}).changed);assert(!practice(r,id,{isBlocked:()=>true}).changed);
   if(!recovery&&i===0&&step===1){const wrong=practice(r,A.a);assert(wrong.changed&&!wrong.ok);r=wrong.record;assert.equal(r.errors[0],1);assert.equal(r.steps[0],1);}
   let result=practice(r,id);
   if(result.gestureRequired){
    assert(!result.changed);
    if(!recovery&&i===2&&step===4){const wrong=practice(r,id,{type:"gesture",points:traceSample(result.pattern).reverse()});assert(wrong.changed&&!wrong.ok);r=wrong.record;assert.equal(r.errors[2],1);}
    result=practice(r,id,{type:"gesture",points:traceSample(result.pattern)});
   }
   assert(result.changed&&result.ok,result.message);r=result.record;assert(validTransfigurationS2Exam(r,f,s1));calls++;lab.apply({...result,progress:lessons},at);
   if(result.action==="apply"||result.action==="restore"){
    assert(lab.busy());assert(!practice(r,id).changed);const old=pos();lab.update(at+400);assert(lab.status().blend>0&&lab.status().blend<1);assert.notDeepEqual([...pos()],[...old]);lab.update(at+1100);assert(!lab.busy());
   }
   at+=1500;checkVisual(r);r=JSON.parse(JSON.stringify(r));
   if(i===0&&step===0){const g=lab.status().tokenGeometry;assert(g.width>g.depth*1.7);}
   if(i===0&&step===4){const g=lab.status().tokenGeometry;assert(Math.abs(g.width-g.depth)<.001);}
   if(i===1&&step===5){const g=lab.status().tokenGeometry;assert.equal(lab.status().tokenState,"large-hex");assert(Math.abs(g.height-.24)<.001);}
   if(i===1&&step===7)assert.equal(lab.status().tokenState,"hex");
   if(i===2&&step===10){assert.deepEqual(lab.status().shapes,{a:"circle",b:"triangle"});assert.equal(lab.status().paperState,"folded");}
   if(i===2&&step===12)assert.deepEqual(lab.status().shapes,{a:"square",b:"triangle"});
  }
  assert.deepEqual([...pos()],[...start],"Case must leave all original fixtures restored");
 }
 assert.equal(transfigurationS2ExamView(r,f,s1).state,"return");return r;
}
let first=teacher(undefined,"start").record;assert(validTransfigurationS2Exam(first,f,s1));assert(!practice(first,A.card).changed);
first=play(first);assert.equal(transfigurationS2ExamGrade(first,f,s1),null);
const submitted=teacher(first,"submit");assert.deepEqual(submitted.grade,{theory:30,practice:56,total:86,attempt:1});assert(!teacher(submitted.record,"submit").changed);
let recovery=teacher(submitted.record,"recover").record;assert.equal(recovery.attempt,2);assert.deepEqual(transfigurationS2ExamGrade(recovery,f,s1),submitted.grade);
recovery=play(recovery,true);const improved=teacher(recovery,"submit");assert.deepEqual(improved.grade,{theory:40,practice:60,total:100,attempt:2});assert.equal(calls,72);
const record=improved.record,packed=JSON.parse(JSON.stringify(record)),forged={...record,steps:[9,0,16]};
assert.deepEqual(cloneTransfigurationS2Exam(packed,f,s1),record);
assert(!validTransfigurationS2Exam(forged,f,s1));
assert(!validTransfigurationS2Exam(record,f,undefined));
assert(!validTransfigurationS2Exam(record,{...f,actionDay:211},s1));
assert(!validTransfigurationS2Exam(record,{...f,completedLessonIds:f.completedLessonIds.slice(0,-1)},s1));
assert(!validTransfigurationS2Exam({...record,previousBest:{...record,attempt:1}},f,s1));
assert(!transfigurationS2ExamTeacherAction(undefined,f,undefined,{confirmed:true,room:"academic-floor-4",actor,type:"start"}).changed);
assert.deepEqual(transfigurationS2ExamGrade(record,f,s1),improved.grade);
const current={...story,narrativeProgress:{...story.narrativeProgress,semesterTransfigurationS2Exam:record}};
const position={version:1,room:TRANSFIG_S2_SPEC.room,x:layout.actors[0].x,z:layout.actors[0].z},packet={format:"Aurora.1",records:[position,current,wallet,null,null]};
assert(narrativeProgressCoherent(current.narrativeProgress,f));assert.deepEqual(validatePortableJourney(packet),packet);
assert.deepEqual(normalizeNarrativeProgress(current.narrativeProgress,f).semesterTransfigurationS2Exam,record);
assert(!normalizeNarrativeProgress(current.narrativeProgress,{...f,actionDay:211}).semesterTransfigurationS2Exam);
const s1Recover=transfigurationExamTeacherAction(s1,f,{confirmed:true,room:TRANSFIG_S2_SPEC.room,actor,type:"recover"}).record;
const s2Recover=teacher(record,"recover").record;
assert(narrativeProgressCoherent({...current.narrativeProgress,semesterTransfigurationExam:s1Recover},f));
assert(!narrativeProgressCoherent({...current.narrativeProgress,semesterTransfigurationExam:s1Recover,semesterTransfigurationS2Exam:s2Recover},f));
for(const invalid of [{...current.narrativeProgress,semesterTransfigurationExam:undefined},{...current.narrativeProgress,semesterTransfigurationS2Exam:forged},{...current.narrativeProgress,semesterTransfigurationExam:s1Recover,semesterTransfigurationS2Exam:s2Recover}]){
 assert.throws(()=>validatePortableJourney({...packet,records:[position,{...current,narrativeProgress:invalid},wallet,null,null]}));
}
assert.equal(year1Coverage(lessons,null,null,null,null,null,null,null,null,null,null,{transfiguracao:improved.grade}).rows.find(s=>s.id==="transfiguracao").semesters[1].exam,"graded");
const ready={available:true,state:"ready"},graded={available:true,state:"graded"},practiceView={available:true,state:"practice"};
assert.equal(chooseSemesterExam(s1,undefined,graded,ready).semester,2);assert.equal(chooseSemesterExam(s1,undefined,graded,ready,1).semester,1);
assert.equal(chooseSemesterExam(s1Recover,record,practiceView,graded,2).semester,1);
assert.equal(chooseSemesterExam(s1,s2Recover,graded,practiceView,1).semester,2);
assert.equal(chooseSemesterExam(s1,undefined,graded,{available:false},2).semester,1);

sector.dispose();assert.equal(scene.meshes.length,0);scene.dispose();engine.dispose();
console.log("TRANSFIGURATION_S2_14_LESSONS_40_60_THREE_PHYSICAL_CASES_PRECISION_RECOVERY_PORTABLE_SELECTION_PASS",JSON.stringify({first:submitted.grade,improved:improved.grade,calls,schedule}));

// Test-only: reuse a record earned through this actual assessment action engine.
export const closureExamFixture=structuredClone(improved.record);
