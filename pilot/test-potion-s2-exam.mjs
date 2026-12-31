import {narrativeProgressCoherent,normalizeNarrativeProgress} from "./src/narrative-engine.js";
import {validatePortableJourney} from "./src/journey.js";
import {year1Coverage} from "./src/year1-coverage.js";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {NullEngine,Scene,TransformNode} from "@babylonjs/core";
import {POTION_S2_SPEC,POTION_S2_CASES,potionS2ExamFacts,potionS2ExamTeacherAction,potionS2ExamPracticeAction,potionS2ExamView,potionS2ExamGrade,validPotionS2Exam,clonePotionS2Exam} from "./src/year1-potion-s2-exam.js";
import {POTION_ACTORS as A,POTION_SECTOR,potionLabLayout} from "./src/potion-lab.js";
import {LESSONS} from "./src/lesson-engine.js";
import {applyLessonAction} from "./test-lesson-gesture-actions.mjs";
import {academicBlocked,academicPlan} from "./src/academic-sectors.js";
import {academicStateFromSave} from "./src/academic-access.js";
import {mountPotionLab} from "./src/potion-lab-world.js";
import {narrativeFacts} from "./src/narrative-engine.js";
import {verifiedPotionS1Story} from "./test-potion-semester-exam.mjs";
const canon=JSON.parse(readFileSync(new URL("./data/year1/exams.json",import.meta.url))).semesterExams.find(x=>x.id===POTION_S2_SPEC.id);assert.deepEqual(POTION_S2_SPEC.scope,canon.scopeLessonIds);assert.equal(canon.teacher,POTION_S2_SPEC.teacher);assert.equal(canon.calendarWeek,31);assert.deepEqual(canon.sections.map(s=>s.weight),[40,60]);
let lessons=structuredClone(verifiedPotionS1Story.lessonProgress);
for(const id of POTION_S2_SPEC.scope){const l=LESSONS.find(x=>x.id===id);assert(l);for(const st of l.stages)for(const a of st.type==="dialogue"?["continue"]:st.type==="choice"?[st.correct]:st.order){const t=applyLessonAction(lessons,id,{type:st.type==="dialogue"?"continue":"select",id:a});assert(t.ok,t.message);lessons=t.progress;}}
const prefix=structuredClone(lessons),s1=verifiedPotionS1Story.narrativeProgress.semesterPotionExam,wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]},story={...verifiedPotionS1Story,lessonProgress:lessons,actionDay:212,actionBlockIndex:0,actionMinute:0,calendarProgress:{version:1,originDay:2,rests:210,period:0,archivedNight:false}};
const raw=narrativeFacts(story,wallet),f=potionS2ExamFacts(raw,s1),actor={kind:"teacher",id:"school-citizen-faculty-dorian-ashcombe",personId:"faculty-dorian-ashcombe",label:"Dorian Ashcombe",roomId:"laboratorio_de_pocoes",teaching:true,subject:"Poções"};
const teacher=(r,type,x={},facts=f)=>potionS2ExamTeacherAction(r,facts,{confirmed:true,room:POTION_SECTOR,actor,type,...x});
assert(!teacher(undefined,"start",{confirmed:false}).changed);assert(!teacher(undefined,"start",{actor:{...actor,teaching:false}}).changed);assert(!teacher(undefined,"start",{actor:{...actor,roomId:"other"}}).changed);assert(!teacher(undefined,"start",{},potionS2ExamFacts({...raw,actionDay:211},s1)).changed);assert(!teacher(undefined,"start",{},potionS2ExamFacts({...raw,completedLessonIds:raw.completedLessonIds.filter(id=>id!=="y1_pocoes_28")},s1)).changed);assert(!teacher(undefined,"start",{},potionS2ExamFacts({...raw,accessEvents:[]},s1)).changed);assert(!teacher(undefined,"start",{},potionS2ExamFacts(raw,undefined)).changed);
const engine=new NullEngine(),scene=new Scene(engine),parent=new TransformNode("test",scene),plan=academicPlan(POTION_SECTOR,academicStateFromSave(story,wallet)),layout=potionLabLayout(plan),world=mountPotionLab(scene,parent,plan);world.refresh(lessons);const origin=world.snapshot(),count=scene.meshes.length,blocked=(x,z)=>academicBlocked(POTION_SECTOR,x,z,plan);
const practice=(r,id,x={})=>potionS2ExamPracticeAction(r,f,{actorId:id,room:POTION_SECTOR,position:layout.actors.find(a=>a.id===id),layout,isBlocked:blocked,...x});
let calls=0,peak=0,maxTriangles=0;
function play(r,recovery=false){
 for(const [i,q] of POTION_S2_SPEC.questions.entries()){const v=potionS2ExamView(r,f);assert(v.question&&!Object.hasOwn(v.question,"correct"));assert(!teacher(r,"answer",{question:"other",answer:q.correct}).changed);const t=teacher(r,"answer",{question:q.id,answer:!recovery&&i===0?q.options.find(o=>o.id!==q.correct).id:q.correct});assert(t.changed);r=t.record;assert(validPotionS2Exam(r,f));}
 for(const [i,c] of POTION_S2_CASES.entries()){
  const samples=[];world.refresh(lessons,potionS2ExamView(r,f).visual);const initial=world.snapshot().s2;assert(initial);
  for(const [step,id] of c.actions.entries()){
   assert(!teacher(r,"submit").changed);assert(!practice(r,id,{room:"hall"}).changed);assert(!practice(r,id,{position:{x:0,z:0}}).changed);assert(!practice(r,id,{position:{...layout.actors.find(a=>a.id===id),y:3}}).changed);assert(!practice(r,id,{isBlocked:()=>true}).changed);
   if(!recovery&&i===0&&step===1){const wrong=practice(r,A.b);assert(wrong.changed&&!wrong.ok);r=wrong.record;assert.equal(r.errors[0],1);assert.equal(r.steps[0],1);}
   if(step>0&&id!==A.card){const reread=practice(r,A.card);assert(!reread.changed&&reread.ok);}
   const t=practice(r,id);assert(t.changed&&t.ok,t.message);r=t.record;calls++;assert(validPotionS2Exam(r,f));const v=potionS2ExamView(r,f);assert.equal(v.visual.examId,POTION_S2_SPEC.id);world.refresh(lessons,v.visual);const s=world.snapshot();assert.equal(s.step,v.visual.step);samples.push(s.s2);assert.equal(scene.meshes.length,count);assert.equal(scene.lights.length,0);peak=Math.max(peak,s.activeBatches);maxTriangles=Math.max(maxTriangles,s.triangles);assert(s.activeBatches<=12&&s.triangles<3000);r=JSON.parse(JSON.stringify(r));
  }
  const v=potionS2ExamView(r,f);assert.equal(v.state,"explain");assert(!Object.hasOwn(v.question,"correct"));assert(samples.at(-1).archived);assert(!samples.at(-1).active);assert.deepEqual(samples.at(-1).objects,initial.objects);assert(!practice(r,A.pot).changed);
  if(i===0){assert.equal(samples[1].pattern,"seguranca_divergente");assert.equal(samples[3].pattern,"repouso");assert.equal(samples[6].pattern,"seguranca_corrigida");assert.equal(samples[6].marks,1);}
  if(i===1){assert.equal(samples[3].marks,2);assert.equal(samples[3].pattern,"excesso");assert.equal(samples[5].marks,1);assert.equal(samples[5].pattern,"corrigida");}
  if(i===2){assert.deepEqual(samples[2].placed,["b"]);assert.deepEqual(samples[4].placed,["b","a"]);assert.equal(samples[6].pattern,"aplicacao_final");assert.deepEqual(samples.at(-1).placed,[]);}
  const q=c.explanation,attempt=teacher(r,"explain",{question:q.id,answer:!recovery&&i===1?q.options.find(o=>o.id!==q.correct).id:q.correct});assert(attempt.changed);r=attempt.record;assert(validPotionS2Exam(r,f));
 }
 assert.equal(potionS2ExamView(r,f).state,"return");world.refresh(lessons);assert.equal(world.snapshot().lesson,origin.lesson);return r;
}
let first=teacher(undefined,"start").record;assert(!practice(first,A.card).changed);first=play(first);assert.equal(potionS2ExamGrade(first,f),null);const submitted=teacher(first,"submit");assert.deepEqual(submitted.grade,{theory:30,practice:53,total:83,attempt:1});assert(!teacher(submitted.record,"submit").changed);
let recovery=teacher(submitted.record,"recover").record;assert.equal(recovery.attempt,2);assert.deepEqual(potionS2ExamGrade(recovery,f),submitted.grade);recovery=play(recovery,true);const improved=teacher(recovery,"submit");assert.deepEqual(improved.grade,{theory:40,practice:60,total:100,attempt:2});assert.equal(calls,68);assert.deepEqual(lessons,prefix);
for(const forged of [{...improved.record,steps:[11,0,15]},{...improved.record,explanations:[]},{...improved.record,errors:[0,-1,0]}])assert(!validPotionS2Exam(forged,f));
assert.deepEqual(clonePotionS2Exam(improved.record,f),JSON.parse(JSON.stringify(improved.record)));assert(!clonePotionS2Exam(improved.record,potionS2ExamFacts(raw,undefined)));
assert.equal(story.narrativeProgress.semesterPotionExam,s1);world.dispose();parent.dispose();assert.equal(scene.meshes.length,0);scene.dispose();engine.dispose();
console.log("POTION_S2_14_LESSONS_WEEK31_S1_GATE_40_60_SYMBOLIC_DEVIATION_SCALE_BA_RESTORATION_RECOVERY_JSON_PASS",JSON.stringify({first:submitted.grade,improved:improved.grade,calls,peak,maxTriangles}));

const portableStory={...story,narrativeProgress:{...story.narrativeProgress,semesterPotionS2Exam:improved.record}},position={version:1,room:POTION_SECTOR,x:layout.actors[0].x,z:layout.actors[0].z},packet={format:"Aurora.1",records:[position,portableStory,wallet,null,null]},actualFacts=narrativeFacts(portableStory,wallet);
assert(narrativeProgressCoherent(portableStory.narrativeProgress,actualFacts));
assert.deepEqual(validatePortableJourney(packet),packet);assert.deepEqual(normalizeNarrativeProgress(portableStory.narrativeProgress,actualFacts).semesterPotionS2Exam,improved.record);
const dual={...portableStory.narrativeProgress,semesterPotionExam:{...s1,attempt:s1.attempt+1,answers:[],steps:[0,0,0],errors:[0,0,0],explanations:[],submitted:false,previousBest:(({previousBest,...best})=>best)(s1)},semesterPotionS2Exam:{...improved.record,answers:[],steps:[0,0,0],errors:[0,0,0],explanations:[],submitted:false}};
assert(!narrativeProgressCoherent(dual,actualFacts));assert(!normalizeNarrativeProgress(dual,actualFacts).semesterPotionS2Exam);
for(const patch of [{...portableStory.narrativeProgress,semesterPotionS2Exam:{...improved.record,errors:[-1,0,0]}},{...portableStory.narrativeProgress,semesterPotionExam:undefined}]){
 assert.throws(()=>validatePortableJourney({...packet,records:[position,{...portableStory,narrativeProgress:patch},...packet.records.slice(2)]}));
}
const repair=normalizeNarrativeProgress({...portableStory.narrativeProgress,semesterPotionS2Exam:{...improved.record,errors:[-1,0,0]}},actualFacts);assert(!repair.semesterPotionS2Exam);assert.deepEqual(repair.semesterPotionExam,s1);
assert.equal(year1Coverage(lessons,null,null,null,null,null,null,null,null,null,null,{pocoes:improved.grade}).rows.find(s=>s.id==="pocoes").semesters[1].exam,"graded");
console.log("POTION_S2_RUNTIME_PORTABLE_INTEGRATION_AND_S1_PRESERVATION_PASS");

// Test-only: reuse a record earned through this actual assessment action engine.
export const closureExamFixture=structuredClone(improved.record);
