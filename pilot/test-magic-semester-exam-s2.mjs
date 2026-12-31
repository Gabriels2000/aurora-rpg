import {calendarAction} from "./src/lote8-calendar.js";
import {emptyNarrativeProgress,magicS2Facts,narrativeFacts,narrativeProgressCoherent,normalizeNarrativeProgress} from "./src/narrative-engine.js";
import {validatePortableJourney} from "./src/journey.js";
import {year1Coverage} from "./src/year1-coverage.js";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {NullEngine,Scene,TransformNode} from "@babylonjs/core";
import {MAGIC_S2_SPEC,MAGIC_S2_CASES,magicS2ExamView,magicS2ExamGrade,magicS2ExamTeacherAction,magicS2ExamPracticeAction,validMagicS2Exam,cloneMagicS2Exam} from "./src/year1-magic-exam-s2.js";
import {MAGIC_S1_SPEC,semesterExamTeacherAction,semesterExamPracticeAction} from "./src/year1-semester-exams.js";
import {LESSONS,emptyLessonProgress} from "./src/lesson-engine.js";
import {applyLessonAction as fixtureAction} from "./test-lesson-gesture-actions.mjs";
import {magicWorkshopFixture,practiceReceipt} from "./test-magic-workshop-fixture.mjs";
import {PRACTICE_STATIONS,practiceActor} from "./src/practice-progress.js";
import {castleMagicAction,castleMagicTarget} from "./src/castle-magic-progress.js";
import {academicBlocked} from "./src/academic-sectors.js";
import {blocked as hallBlocked} from "./src/reception.js";
import {planLote8Magic} from "./src/lote8-magic-intent.js";
import {mountPracticeStations} from "./src/practice-stations.js";
const canon=JSON.parse(readFileSync(new URL("./data/year1/exams.json",import.meta.url))).semesterExams.find(x=>x.id===MAGIC_S2_SPEC.id);
assert.deepEqual(canon.scopeLessonIds,MAGIC_S2_SPEC.scope);assert.equal(canon.teacher,MAGIC_S2_SPEC.teacher);assert.equal(canon.calendarWeek,31);assert.deepEqual(canon.sections.map(s=>s.weight),[40,60]);
let lessons=emptyLessonProgress();for(const l of LESSONS.filter(l=>l.subjectId==="magia"))for(const s of l.stages)for(const id of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const r=fixtureAction(lessons,l.id,{type:s.type==="dialogue"?"continue":"select",id});assert(r.ok,r.message);lessons=r.progress;}
const f=magicWorkshopFixture(lessons),actor={kind:"teacher",id:"school-citizen-faculty-celestine-arvand",personId:"faculty-celestine-arvand",label:MAGIC_S2_SPEC.teacher,roomId:MAGIC_S2_SPEC.teacherRoom,teaching:true,subject:"Magia"},context={confirmed:true,room:MAGIC_S2_SPEC.room,actor};
let facts={...f.facts,completedLessonIds:LESSONS.filter(l=>l.subjectId==="magia").map(l=>l.id),actionDay:212,spellPractice:f.practice,castleMagic:f.castle};
const s1Teacher=(r,type,x={})=>semesterExamTeacherAction(r,facts,{...context,type,...x}).record;
let s1=s1Teacher(undefined,"start");for(const q of MAGIC_S1_SPEC.questions)s1=s1Teacher(s1,"answer",{question:q.id,answer:q.correct});
for(const spell of MAGIC_S1_SPEC.skills){const r=semesterExamPracticeAction(s1,facts,{type:"cast",room:"academic-floor-4",actor:"practice-"+spell,spell,challengeReceipt:practiceReceipt(spell)});assert(r.changed);s1=r.record;}
s1=s1Teacher(s1,"submit");assert(s1.submitted);facts={...facts,semesterMagicExam:s1};
const teacher=(r,type,x={},ff=facts)=>magicS2ExamTeacherAction(r,ff,{...context,type,...x});
assert(!teacher(undefined,"start",{}, {...facts,actionDay:211}).changed);assert(!teacher(undefined,"start",{}, {...facts,semesterMagicExam:undefined}).changed);assert(!teacher(undefined,"start",{}, {...facts,completedLessonIds:facts.completedLessonIds.slice(0,-1)}).changed);assert(!teacher(undefined,"start",{actor:{...actor,teaching:false}}).changed);
const engine=new NullEngine(),scene=new Scene(engine),root=new TransformNode("exam",scene),world=mountPracticeStations(scene,root,f.plan);let casts=0,fields=0,time=100;
function play(r,recovery=false){
 for(const [i,q] of MAGIC_S2_SPEC.questions.entries()){const v=magicS2ExamView(r,facts);assert(!Object.hasOwn(v.question,"correct"));const answer=!recovery&&i===0?q.options.find(o=>o.id!==q.correct).id:q.correct;const result=teacher(r,"answer",{question:q.id,answer});assert(result.ok);r=result.record;}
 for(const c of MAGIC_S2_CASES)for(const a of c.actions){
  assert(!teacher(r,"submit").changed);const v=magicS2ExamView(r,facts);let result;
  if(a.type==="explain"){
   if(!recovery&&c.id==="form"){const bad=teacher(r,"explain",{answer:a.options.find(x=>x.id!==a.correct).id});assert(bad.changed&&!bad.ok);r=bad.record;}
   result=teacher(r,"explain",{answer:a.correct});
  }else{
   const field=a.type==="field",station=PRACTICE_STATIONS.find(s=>s.spell===a.spell),target=field?castleMagicTarget(a.target):practiceActor(station),position={x:target.x,y:0,z:target.z};
   const act=x=>magicS2ExamPracticeAction(r,facts,{room:field?target.room:"academic-floor-4",actor:target,position,isBlocked:field?hallBlocked:(x,z)=>academicBlocked("academic-floor-4",x,z,f.plan),supervised:true,...x});
   assert(!act({room:"wrong"}).changed);assert(!act({supervised:false}).changed);assert(!act({position:{x:position.x+5,z:position.z}}).changed);assert(!act({isBlocked:()=>true}).changed);
   if(field){
    if(!recovery){assert(act({type:"verify"}).fieldRequired);const observation=castleMagicAction(facts.castleMagic,f.practice,facts,{type:"cast",actor:target.id,spell:a.spell,room:target.room,position});assert(observation.changed);facts={...facts,castleMagic:observation.record};}
    assert(!castleMagicAction(facts.castleMagic,f.practice,facts,{type:"cast",actor:target.id,spell:a.spell,room:target.room,position}).changed);result=act({type:"verify"});fields++;
   }else{
    assert(act({}).challengeRequired);assert(!act({type:"cast",spell:a.spell,challengeReceipt:{}}).changed);assert(!act({type:"cast",spell:a.spell,challengeReceipt:practiceReceipt(a.spell)}).changed);
    result=act({type:"cast",spell:a.spell,challengeReceipt:practiceReceipt(a.profile,true)});assert(result.ok);
    const state={registered:true,spellUnlocked:true,lessonProgress:lessons,spellPractice:f.practice,accessEvents:f.access.events};
    const intent=planLote8Magic({state,kind:"practice",spell:a.spell,room:"academic-floor-4",origin:position,actor:target,authority:result,isBlocked:(x,z)=>academicBlocked("academic-floor-4",x,z,f.plan)});assert(intent.ok,intent.message);
    const before=world.snapshot().find(s=>s.id===station.id);world.cast(a.spell,time);world.update(time+3500);const after=world.snapshot().find(s=>s.id===station.id);assert.equal(after.casts,before.casts+1);assert(after.done);time+=4000;casts++;
   }
  }
  assert(result.ok&&result.changed,result.message);r=result.record;assert(validMagicS2Exam(r,facts));assert.deepEqual(cloneMagicS2Exam(JSON.parse(JSON.stringify(r)),facts),r);
 }
 return r;
}
let r=teacher(undefined,"start").record;r=play(r);const first=teacher(r,"submit");assert.deepEqual(first.grade,{theory:30,practice:58,total:88,attempt:1});assert(!teacher(first.record,"submit").changed);
r=teacher(first.record,"recover").record;assert.deepEqual(magicS2ExamGrade(r,facts),first.grade);r=play(r,true);const second=teacher(r,"submit");assert.deepEqual(second.grade,{theory:40,practice:60,total:100,attempt:2});
assert(!validMagicS2Exam({...second.record,steps:[3,0,3]},facts));assert(!validMagicS2Exam(second.record,{...facts,castleMagic:f.castle}));assert(!validMagicS2Exam(second.record,{...facts,semesterMagicExam:undefined}));assert.equal(casts,8);assert.equal(fields,4);
// Real portable journey uses actual calendar engine advancement; prior
// coursework/exam receipts above are test-only structural checkpoints.
const wallet={version:1,studentCoins:0,cutsceneCompleted:true,inventory:[]};
let story={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,academicAccess:f.access,lessonProgress:lessons,narrativeProgress:{...emptyNarrativeProgress(),spellPractice:f.practice,castleMagic:facts.castleMagic,semesterMagicExam:s1,semesterMagicExamS2:second.record}};
while(story.actionDay<212){const period=story.actionBlockIndex,c=calendarAction(story,wallet,{type:period===11?"rest":"next-period",expectedDay:story.actionDay,expectedPeriod:period,ownBed:true,room:"residence-aurora",actor:"residence-rest"});assert(c.ok,c.message);story={...story,actionDay:c.actionDay,actionBlockIndex:c.actionBlockIndex,actionMinute:c.actionMinute,calendarProgress:c.calendarProgress};}
const nf=narrativeFacts(story,wallet),packet={format:"Aurora.1",records:[{version:1,room:"academic-floor-4",x:-10.8,z:-18.5},story,wallet,null,null]};
assert(narrativeProgressCoherent(story.narrativeProgress,nf));assert.deepEqual(normalizeNarrativeProgress(story.narrativeProgress,nf).semesterMagicExamS2,second.record);assert.deepEqual(validatePortableJourney(packet),packet);
const forged=structuredClone(packet);forged.records[1].narrativeProgress.semesterMagicExamS2.steps=[3,0,3];assert.throws(()=>validatePortableJourney(forged));const recovered=normalizeNarrativeProgress(forged.records[1].narrativeProgress,nf);assert(!recovered.semesterMagicExamS2);assert.deepEqual(recovered.semesterMagicExam,s1);assert.deepEqual(recovered.castleMagic,story.narrativeProgress.castleMagic);
const missingField=structuredClone(packet);missingField.records[1].narrativeProgress.castleMagic=f.castle;assert.throws(()=>validatePortableJourney(missingField));
const concurrent=structuredClone(packet);concurrent.records[1].narrativeProgress.semesterMagicExamS2.submitted=false;concurrent.records[1].narrativeProgress.semesterMagicExam={...s1,attempt:2,answers:[],proofs:[],submitted:false,previousBest:s1};assert.throws(()=>validatePortableJourney(concurrent));
assert.equal(year1Coverage(lessons,null,null,null,null,null,null,null,null,null,null,{magia:magicS2ExamGrade(second.record,magicS2Facts(story.narrativeProgress,nf))}).rows.find(r=>r.id==="magia").semesters[1].exam,"graded");
const triangles=scene.meshes.reduce((n,m)=>n+m.getTotalIndices()/3,0);assert.equal(scene.lights.length,0);world.dispose();root.dispose();scene.dispose();engine.dispose();
console.log("MAGIC_S2_14_LESSONS_40_60_REAL_CONTROL_WORLD_RECEIPTS_RECOVERY_PASS",JSON.stringify({first:first.grade,second:second.grade,casts,fields,triangles}));

// Test-only: reuse a record earned through this actual assessment action engine.
export const closureExamFixture=structuredClone(second.record);
export const closureMagicFixture={s1:structuredClone(s1),spellPractice:structuredClone(facts.spellPractice),castleMagic:structuredClone(facts.castleMagic),practiceLessons:[...facts.practiceLessons]};
