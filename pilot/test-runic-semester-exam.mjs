import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {NullEngine,Scene,TransformNode} from "@babylonjs/core";
import {RUNIC_S1_SPEC,RUNIC_S1_CASES,runicExamView,runicExamGrade,runicExamTeacherAction,runicExamPracticeAction,validRunicExam,cloneRunicExam} from "./src/year1-runic-exam.js";
import {LESSONS,emptyLessonProgress} from "./src/lesson-engine.js";
import {applyLessonAction as fixtureAction} from "./test-lesson-gesture-actions.mjs";
import {runicWorkshopFixture as f,runicTraceSample} from "./test-runic-workshop-fixture.mjs";
import {attachReplicaBench} from "./src/runic-replicas.js";
import {narrativeFacts,narrativeProgressCoherent,normalizeNarrativeProgress,emptyNarrativeProgress} from "./src/narrative-engine.js";
import {validatePortableJourney} from "./src/journey.js";
import {calendarAction} from "./src/lote8-calendar.js";
import {schoolClock,scheduledTeachingSite,createFacultyRoster} from "./src/school-population.js";
import {year1Coverage} from "./src/year1-coverage.js";
const canon=JSON.parse(readFileSync(new URL("./data/year1/exams.json",import.meta.url))).semesterExams.find(x=>x.id===RUNIC_S1_SPEC.id);
assert.deepEqual(RUNIC_S1_SPEC.scope,canon.scopeLessonIds);assert.equal(canon.teacher,RUNIC_S1_SPEC.teacher);assert.equal(canon.calendarWeek,15);assert.deepEqual(canon.sections.map(s=>s.weight),[40,60]);
let lessons=emptyLessonProgress();for(const id of RUNIC_S1_SPEC.scope){const l=LESSONS.find(x=>x.id===id);for(const s of l.stages)for(const action of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const r=fixtureAction(lessons,id,{type:s.type==="dialogue"?"continue":"select",id:action});assert(r.ok,r.message);lessons=r.progress;}}
const wallet={version:1,studentCoins:0,cutsceneCompleted:true,inventory:[]};let story={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,academicAccess:f.access,lessonProgress:lessons,narrativeProgress:emptyNarrativeProgress()};
const person=createFacultyRoster().find(p=>p.name==="Elias Runehart"),actor={kind:"teacher",id:"school-citizen-"+person.id,personId:person.id,label:person.name,roomId:"atelie_de_runas_e_artes",teaching:true,subject:"Caligrafia Rúnica"};
let count=0;while(story.actionDay<100||!scheduledTeachingSite(actor,RUNIC_S1_SPEC.room,schoolClock(story),true)){assert(++count<1400);const period=story.actionBlockIndex,r=calendarAction(story,wallet,{type:period===11?"rest":"next-period",expectedDay:story.actionDay,expectedPeriod:period,ownBed:true,room:"residence-aurora",actor:"residence-rest"});assert(r.ok,r.message);story={...story,actionDay:r.actionDay,actionBlockIndex:r.actionBlockIndex,actionMinute:r.actionMinute,calendarProgress:r.calendarProgress};}
const facts=narrativeFacts(story,wallet),teacher=(r,type,x={},ff=facts)=>runicExamTeacherAction(r,ff,{confirmed:true,room:RUNIC_S1_SPEC.room,actor,type,...x});
assert(!teacher(undefined,"start",{confirmed:false}).changed);assert(!teacher(undefined,"start",{actor:{...actor,teaching:false}}).changed);assert(!teacher(undefined,"start",{}, {...facts,actionDay:99}).changed);assert(!teacher(undefined,"start",{}, {...facts,completedLessonIds:facts.completedLessonIds.slice(0,-1)}).changed);
const engine=new NullEngine(),scene=new Scene(engine),root=new TransformNode("exam",scene),sector={root,plan:f.plan,updateView(){},dispose(){root.dispose();}};
attachReplicaBench(scene,sector);sector.updateView(f.actor);const practice=(r,extra={})=>runicExamPracticeAction(r,facts,{...f.context,...extra});
let moves=0,maxTris=0;
function play(r,recovery=false){
 for(const [i,q] of RUNIC_S1_SPEC.questions.entries()){const v=runicExamView(r,facts);assert(!Object.hasOwn(v.question,"correct"));const answer=!recovery&&i===0?q.options.find(o=>o.id!==q.correct).id:q.correct;r=teacher(r,"answer",{question:q.id,answer}).record;}
 sector.replicas.refreshStudy(lessons,runicExamView(r,facts).study);
 for(const [i,c] of RUNIC_S1_CASES.entries())for(let j=0;j<c.actions.length;j++){
  assert(!teacher(r,"submit").changed);assert(!practice(r,{room:"hall"}).changed);assert(!practice(r,{supervised:false}).changed);assert(!practice(r,{position:{x:f.actor.x+5,z:f.actor.z}}).changed);assert(!practice(r,{isBlocked:()=>true}).changed);
  const v=runicExamView(r,facts);let result;
  if(v.pattern){assert(practice(r).gestureRequired);
   if(!recovery&&i===0&&j===0){const bad=practice(r,{type:"gesture",points:runicTraceSample(v.pattern).reverse()});assert(bad.changed&&!bad.ok);r=bad.record;}
   result=practice(r,{type:"gesture",points:runicTraceSample(v.pattern)});
  }else{assert(practice(r).choices?.length===3);
   if(!recovery&&i===2){const bad=practice(r,{type:"explain",answer:c.options.find(o=>o.id!==c.correct).id});assert(bad.changed&&!bad.ok);r=bad.record;}
   result=practice(r,{type:"explain",answer:c.correct});
  }
  assert(result.ok&&result.changed);moves++;r=result.record;assert(validRunicExam(r,facts));const view=runicExamView(r,facts);sector.replicas.refreshStudy(lessons,view.study);
  if(view.study){const status=sector.replicas.studyStatus();assert.equal(status.step,view.study.step);assert.equal(scene.meshes.length,1);maxTris=Math.max(maxTris,status.triangles);sector.replicas.refreshStudy(lessons,runicExamView(JSON.parse(JSON.stringify(r)),facts).study);assert.deepEqual(sector.replicas.studyStatus(),status);}
 }
 return r;
}
let r=teacher(undefined,"start").record;assert(!practice(r).changed);r=play(r);const first=teacher(r,"submit");assert.deepEqual(first.grade,{theory:30,practice:56,total:86,attempt:1});assert(!teacher(first.record,"submit").changed);
r=teacher(first.record,"recover").record;assert.deepEqual(runicExamGrade(r,facts),first.grade);r=play(r,true);const improved=teacher(r,"submit");assert.deepEqual(improved.grade,{theory:40,practice:60,total:100,attempt:2});assert.equal(moves,26);
const finalStory={...story,narrativeProgress:{...story.narrativeProgress,semesterRunicExam:improved.record}};
assert(narrativeProgressCoherent(finalStory.narrativeProgress,facts));assert.deepEqual(normalizeNarrativeProgress(finalStory.narrativeProgress,facts).semesterRunicExam,cloneRunicExam(improved.record,facts));
const pos={version:1,room:RUNIC_S1_SPEC.room,x:f.actor.x,z:f.actor.z},packet={format:"Aurora.1",records:[pos,finalStory,wallet,null,null]};assert.deepEqual(validatePortableJourney(packet),packet);
const forged={...improved.record,steps:[5,0,4]};assert(!validRunicExam(forged,facts));assert.throws(()=>validatePortableJourney({...packet,records:[pos,{...finalStory,narrativeProgress:{...finalStory.narrativeProgress,semesterRunicExam:forged}},wallet,null,null]}));
assert.equal(year1Coverage(lessons,null,null,null,null,null,null,null,null,null,improved.grade).rows.find(s=>s.id==="caligrafia_runica").semesters[0].exam,"graded");sector.dispose();assert.equal(scene.meshes.length,0);scene.dispose();engine.dispose();
console.log("RUNIC_S1_14_LESSON_40_60_PHYSICAL_SLATES_EXPLANATIONS_RECOVERY_PORTABLE_PASS",JSON.stringify({first:first.grade,improved:improved.grade,moves,maxTris,day:story.actionDay,block:story.actionBlockIndex}));

// Test-only: reuse a record earned through this actual assessment action engine.
export const closureExamFixture=structuredClone(improved.record);
