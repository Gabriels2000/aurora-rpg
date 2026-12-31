import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {NullEngine,Scene,TransformNode} from "@babylonjs/core";
import {DEFENSE_S1_SPEC,DEFENSE_S1_CASES,defenseExamTeacherAction,defenseExamPracticeAction,defenseExamView,defenseExamGrade,validDefenseExam,cloneDefenseExam,defenseS2Ready,defenseS2Authorized,recoverDefenseS2} from "./src/year1-defense-exam.js";
import {DEFENSE_S2_IDS,defenseContinuationView,defenseLaterSpec,applyDefenseContinuationAction} from "./src/defense-continuation.js";
import {learnedQuickSpells} from "./src/quick-spells.js";
import {defenseExamActors} from "./src/year1-defense-exam.js";
import {mountDefensePractice} from "./src/defense-practice-world.js";
import {LESSONS,emptyLessonProgress,normalizeLessonProgress,isValidLessonProgress,applyLessonAction as lessonAction} from "./src/lesson-engine.js";
import {applyLessonAction,traceSample} from "./test-lesson-gesture-actions.mjs";
import {transfigurationAcademicAccess as defenseAcademicAccess} from "./test-transfiguration-lab-fixture.mjs";
import {academicBlocked,makeAcademicSector} from "./src/academic-sectors.js";
import {academicStateFor,grantAcademicAccess} from "./src/academic-access.js";
import {narrativeFacts,narrativeProgressCoherent,normalizeNarrativeProgress,emptyNarrativeProgress} from "./src/narrative-engine.js";
import {validatePortableJourney} from "./src/journey.js";
import {year1Coverage} from "./src/year1-coverage.js";
import {calendarAction} from "./src/lote8-calendar.js";
import {schoolClock,scheduledTeachingSite,createFacultyRoster} from "./src/school-population.js";
const canon=JSON.parse(readFileSync(new URL("./data/year1/exams.json",import.meta.url))).semesterExams.find(x=>x.id===DEFENSE_S1_SPEC.id);
assert.deepEqual(DEFENSE_S1_SPEC.scope,canon.scopeLessonIds);assert.equal(canon.teacher,DEFENSE_S1_SPEC.teacher);assert.equal(canon.calendarWeek,15);
let lessons=emptyLessonProgress();
for(const id of [...LESSONS.filter(l=>l.subjectId==="magia").slice(0,10).map(l=>l.id),...DEFENSE_S1_SPEC.scope]){
 const l=LESSONS.find(x=>x.id===id);assert(l);
 for(const s of l.stages)for(const a of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const t=applyLessonAction(lessons,id,{type:s.type==="dialogue"?"continue":"select",id:a});assert(t.ok,t.message);lessons=t.progress;}
}
assert(DEFENSE_S1_SPEC.scope.every(id=>lessons.records[id].stage===8));
const access=grantAcademicAccess(defenseAcademicAccess(),{version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],prepared:true,arrivalDayClosed:true,actionDay:2,actionBlockIndex:0},{sectorId:"academic-floor-4",actorId:"academic-info-sala_de_magia_i"}).progress,wallet={version:1,studentCoins:0,cutsceneCompleted:true,inventory:[]};let story={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,academicAccess:access,lessonProgress:lessons,narrativeProgress:emptyNarrativeProgress()};
const person=createFacultyRoster().find(p=>p.name==="Theron Voss");
const actor={kind:"teacher",id:"school-citizen-"+person.id,personId:person.id,label:person.name,roomId:"sala_de_defesa",teaching:true,subject:"Defesa Contra as Artes Místicas"};
const schedule=[];for(let day=100;day<107;day++)for(const block of [2,4,6]){const clock=schoolClock({actionDay:day,actionBlockIndex:block});if(scheduledTeachingSite(actor,"academic-floor-3",clock,true))schedule.push({day,block});}
assert(schedule.length>0);const due=schedule[0];
for(let i=0;story.actionDay!==due.day||story.actionBlockIndex!==due.block;i++){
 assert(i<1400,"Calendar replay did not reach week 15");
 const period=story.actionBlockIndex,result=calendarAction(story,wallet,{type:period===11?"rest":"next-period",expectedDay:story.actionDay,expectedPeriod:period,ownBed:true,room:"residence-aurora",actor:"residence-rest"});
 assert(result.ok,result.message);story={...story,actionDay:result.actionDay,actionBlockIndex:result.actionBlockIndex,actionMinute:result.actionMinute,calendarProgress:result.calendarProgress};
}
const f=narrativeFacts(story,wallet),teacher=(r,type,x={},facts=f)=>defenseExamTeacherAction(r,facts,{confirmed:true,room:"academic-floor-3",actor,type,...x});
assert(narrativeProgressCoherent(story.narrativeProgress,f));assert(!teacher(undefined,"start",{confirmed:false}).changed);assert(!teacher(undefined,"start",{actor:{...actor,teaching:false}}).changed);assert(!teacher(undefined,"start",{actor:{...actor,roomId:"sala_de_transfiguracao"}}).changed);assert(!teacher(undefined,"start",{}, {...f,actionDay:99}).changed);assert(!teacher(undefined,"start",{}, {...f,completedLessonIds:f.completedLessonIds.slice(0,-1)}).changed);
const engine=new NullEngine(),scene=new Scene(engine),sector=makeAcademicSector(scene,"academic-floor-3",academicStateFor(access,{...story,prepared:true})),root=new TransformNode("defense-exam",scene),lab=mountDefensePractice(scene,root,sector.plan),layout=lab.continuationLayout,actors=defenseExamActors(layout);
const blocked=(x,z)=>academicBlocked("academic-floor-3",x,z,sector.plan);
const practice=(r,id,extra={})=>defenseExamPracticeAction(r,f,{actorId:id,room:"academic-floor-3",position:actors.find(a=>a.id===id),layout,isBlocked:blocked,settled:lab.barrierSettled(),supervised:true,...extra});
const tri=lab.snapshot().triangles;let at=20,calls=0;
function play(r,recovery=false){
 for(const [i,question] of DEFENSE_S1_SPEC.questions.entries()){
  const v=defenseExamView(r,f);assert(v.question&&!Object.hasOwn(v.question,"correct"));
  assert(!teacher(r,"answer",{question:"other",answer:question.correct}).changed);
  const answer=!recovery&&i===1?question.options.find(x=>x.id!==question.correct).id:question.correct;
  r=teacher(r,"answer",{question:question.id,answer}).record;assert(validDefenseExam(r,f));
 }
 const initial=defenseExamView(r,f);lab.refresh(lessons,initial);
 for(const [i,c] of DEFENSE_S1_CASES.entries()){
  for(const [step,id] of c.actions.entries()){
   assert(!teacher(r,"submit").changed);
   assert(!practice(r,id,{room:"hall"}).changed);assert(!practice(r,id,{supervised:false}).changed);assert(!practice(r,id,{position:{x:0,z:0}}).changed);assert(!practice(r,id,{isBlocked:()=>true}).changed);
   if(!recovery&&i===0&&step===1){const wrong=practice(r,"defense-exam-plate-demo");assert(wrong.changed&&!wrong.ok);r=wrong.record;assert.equal(r.errors[0],1);assert.equal(r.steps[0],1);}
   let result=practice(r,id);
   if(result.gestureRequired){
    assert(!result.changed);
    if(!recovery&&i===2){const wrong=practice(r,id,{type:"gesture",points:traceSample(result.pattern).reverse()});assert(wrong.changed&&!wrong.ok);r=wrong.record;assert.equal(r.errors[2],1);}
    result=practice(r,id,{type:"gesture",points:traceSample(result.pattern)});
   }
   assert(result.changed&&result.ok,result.message);r=result.record;assert(validDefenseExam(r,f));calls++;lab.refresh(lessons,defenseExamView(r,f));lab.animateBarrier(result,at);
   if(["deflect","protect","interrupt"].includes(result.laterEffect)){
    assert(!lab.barrierSettled());assert(!practice(r,id).changed);lab.update(at+400);assert(lab.snapshot().laterAnimating);lab.update(at+1250);assert(lab.barrierSettled());
    assert.equal(lab.snapshot().laterState[result.fixture],{deflect:"deflected",protect:"protected",interrupt:"interrupted"}[result.laterEffect]);
   }
   at+=1500;r=JSON.parse(JSON.stringify(r));assert.equal(lab.snapshot().triangles,tri);
   if(i===1&&step===1){const state=lab.snapshot().laterState;assert.deepEqual(state,{demo:"deflected",ward:"deflected"});lab.refresh(lessons,defenseExamView(r,f));assert.deepEqual(lab.snapshot().laterState,state);}
  }

 }
 assert.equal(defenseExamView(r,f).state,"return");return r;
}
let first=teacher(undefined,"start").record;assert(validDefenseExam(first,f));assert(!practice(first,"defense-exam-plate-demo").changed);
first=play(first);assert.equal(defenseExamGrade(first,f),null);
const submitted=teacher(first,"submit");assert.deepEqual(submitted.grade,{theory:30,practice:56,total:86,attempt:1});assert(!teacher(submitted.record,"submit").changed);
let recovery=teacher(submitted.record,"recover").record;assert.equal(recovery.attempt,2);assert.deepEqual(defenseExamGrade(recovery,f),submitted.grade);
recovery=play(recovery,true);const improved=teacher(recovery,"submit");assert.deepEqual(improved.grade,{theory:40,practice:60,total:100,attempt:2});assert.equal(calls,20);
const record=improved.record,finalStory={...story,narrativeProgress:{...story.narrativeProgress,semesterDefenseExam:record}};
assert(narrativeProgressCoherent(finalStory.narrativeProgress,f));assert.deepEqual(normalizeNarrativeProgress(finalStory.narrativeProgress,f).semesterDefenseExam,cloneDefenseExam(record,f));assert(!normalizeNarrativeProgress(finalStory.narrativeProgress,{...f,completedLessonIds:[]}).semesterDefenseExam);
const position={version:1,room:"academic-floor-3",x:actors[0].x,z:actors[0].z},packet={format:"Aurora.1",records:[position,finalStory,wallet,null,null]};
assert.deepEqual(validatePortableJourney(packet),packet);const forged={...record,steps:[3,0,3]};assert(!validDefenseExam(forged,f));assert.throws(()=>validatePortableJourney({...packet,records:[position,{...finalStory,narrativeProgress:{...finalStory.narrativeProgress,semesterDefenseExam:forged}},wallet,null,null]}));
assert.equal(year1Coverage(lessons,null,null,null,null,improved.grade).rows.find(s=>s.id==="defesa_mistica").semesters[0].exam,"graded");
// The second semester can begin only after the actually submitted exam and week 17.
assert(!defenseS2Ready(record,f));assert(!defenseS2Ready(undefined,{...f,actionDay:114}));
story=finalStory;
for(let i=0;story.actionDay<114;i++){
 assert(i<300);const period=story.actionBlockIndex,r=calendarAction(story,wallet,{type:period===11?"rest":"next-period",expectedDay:story.actionDay,expectedPeriod:period,ownBed:true,room:"residence-aurora",actor:"residence-rest"});
 assert(r.ok,r.message);story={...story,actionDay:r.actionDay,actionBlockIndex:r.actionBlockIndex,actionMinute:r.actionMinute,calendarProgress:r.calendarProgress};
}
const s2facts=narrativeFacts(story,wallet);assert(defenseS2Ready(record,s2facts));assert(!defenseS2Ready(forged,s2facts));
const study=id=>{const lesson=LESSONS.find(l=>l.id===id);for(const s of lesson.stages)for(const a of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const t=applyLessonAction(lessons,id,{type:s.type==="dialogue"?"continue":"select",id:a});assert(t.ok,t.message);lessons=t.progress;}};
for(const id of ["y1_magia_11","y1_magia_12","y1_magia_13","y1_magia_14"])study(id);
const initial=structuredClone(lessons),spellIds=p=>learnedQuickSpells({registered:true,spellUnlocked:true,lessonProgress:p,accessEvents:access.events}).map(s=>s.id);
let actions=0,motion=0;
for(const id of DEFENSE_S2_IDS){
 const spec=defenseLaterSpec(id),l=LESSONS.find(l=>l.id===id);
 for(let i=0;i<3;i++){const r=lessonAction(lessons,id,{type:"continue"});assert(r.ok);lessons=r.progress;}
 lab.refresh(lessons);
 assert(!lessonAction(lessons,id,{type:"select",id:l.stages[3].correct}).changed);
 assert(!defenseS2Authorized(lessons,undefined,s2facts));
 for(let i=0;i<3;i++){
  const view=defenseContinuationView(lessons,id),a=layout.actors.find(a=>a.id===view.next),task=spec.items[i];
  const base={actorId:a.id,room:"academic-floor-3",position:a,layout,isBlocked:blocked,registered:true,events:access.events,spellUnlocked:true,settled:lab.barrierSettled(),supervised:true,peer:{kind:"student",roomId:"sala_de_defesa",personId:"student-cassian",label:"Cassian Alvar"},s2Authorized:defenseS2Ready(record,narrativeFacts({...story,lessonProgress:lessons},wallet))};
  const run=extra=>applyDefenseContinuationAction(lessons,{...base,...extra});
  for(const extra of [{supervised:false},{s2Authorized:false},{room:"hall"},{position:{x:0,z:0}},{settled:false}])assert(!run(extra).changed);
  if(spec.key==="team")assert(!run({peer:null}).changed);
  let r=run({});
  if(task.pattern){assert(r.gestureRequired);const wrong=run({type:"gesture",points:traceSample(task.pattern).reverse()});assert(wrong.changed&&!wrong.ok);lessons=wrong.progress;r=run({type:"gesture",points:traceSample(task.pattern)});}
  if(task.answer){assert(r.choices.length>=3);const wrong=run({type:"classify",answer:r.choices.find(c=>c.id!==task.answer).id});assert(wrong.changed&&!wrong.ok);lessons=wrong.progress;r=run({type:"classify",answer:task.answer});}
  assert(r.ok&&r.changed,r.message);lessons=r.progress;lab.refresh(lessons);lab.animateBarrier(r,at);if(["protect","deflect","interrupt","dissipate","restore","stabilize","move","dispel"].includes(task.kind)){assert(!lab.barrierSettled());lab.update(at+450);assert(lab.snapshot().laterAnimating);lab.update(at+1250);assert(lab.barrierSettled());motion++;}
  at+=1500;actions++;assert(isValidLessonProgress(lessons));assert.deepEqual(normalizeLessonProgress(JSON.parse(JSON.stringify(lessons))),lessons);assert.equal(lab.snapshot().triangles,tri);
  if(i===2)for(let j=5;j<7;j++){let t=lessonAction(lessons,id,{type:"continue"});assert(t.ok);lessons=t.progress;}
  const st=i===2?7:3+i,done=lessonAction(lessons,id,{type:"select",id:l.stages[st].correct});assert(done.ok,done.message);lessons=done.progress;lab.refresh(lessons);
 }
 assert.equal(lessons.records[id].stage,8);
}
assert.equal(actions,42);assert.equal(motion,16);
assert.deepEqual(spellIds(lessons),spellIds(initial));for(const [id,r] of Object.entries(initial.records))assert.deepEqual(lessons.records[id],r);
const s2story={...story,lessonProgress:lessons},s2packet={...packet,records:[position,s2story,wallet,null,null]};
assert.deepEqual(validatePortableJourney(s2packet),s2packet);assert.throws(()=>validatePortableJourney({...s2packet,records:[position,{...s2story,narrativeProgress:emptyNarrativeProgress()},wallet,null,null]}));
const recovered=recoverDefenseS2(lessons);assert.deepEqual(recovered,{...initial,defenseContinuation:{...initial.defenseContinuation,mistakes:lessons.defenseContinuation.mistakes}});
console.log("DEFENSE_S2_FOURTEEN_CANON_LESSONS_42_PHYSICAL_ACTIONS_16_ANIMATIONS_EXAM_GATE_PORTABLE_PASS",JSON.stringify({actions,motion,tri,spells:spellIds(lessons)}));
lab.dispose();root.dispose();sector.dispose();assert.equal(scene.meshes.length,0);scene.dispose();engine.dispose();
console.log("DEFENSE_S1_14_LESSONS_40_60_THREE_PHYSICAL_CASES_RECOVERY_PORTABLE_PASS",JSON.stringify({first:submitted.grade,improved:improved.grade,calls,schedule}));

// Test-only: reuse a record earned through this actual assessment action engine.
export const closureExamFixture=structuredClone(improved.record);
