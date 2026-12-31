import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {NullEngine,Scene} from "@babylonjs/core";
import {RHYTHM_S1_SPEC,rhythmExamView,rhythmExamGrade,rhythmExamTeacherAction,rhythmExamPracticeAction,validRhythmExam,cloneRhythmExam} from "./src/year1-rhythm-exam.js";
import {visualRhythmStory,visualRhythmAccess,visualRhythmPlan,visualRhythmLab} from "./test-visual-rhythm-fixture.mjs";
import {LESSONS,emptyLessonProgress} from "./src/lesson-engine.js";
import {applyLessonAction} from "./test-lesson-gesture-actions.mjs";
import {academicBlocked,makeAcademicSector} from "./src/academic-sectors.js";
import {academicStateFor} from "./src/academic-access.js";
import {mountVisualRhythm} from "./src/visual-rhythm-world.js";
import {narrativeFacts,narrativeProgressCoherent,normalizeNarrativeProgress,emptyNarrativeProgress} from "./src/narrative-engine.js";
import {validatePortableJourney} from "./src/journey.js";
import {year1Coverage} from "./src/year1-coverage.js";
const canon=JSON.parse(readFileSync(new URL("./data/year1/exams.json",import.meta.url))).semesterExams.find(e=>e.id===RHYTHM_S1_SPEC.id);
assert.deepEqual(canon.scopeLessonIds,RHYTHM_S1_SPEC.scope);assert.equal(canon.calendarWeek,15);assert.equal(canon.teacher,RHYTHM_S1_SPEC.teacher);
let lessons=emptyLessonProgress();
for(const id of RHYTHM_S1_SPEC.scope){const l=LESSONS.find(x=>x.id===id);for(const s of l.stages)for(const a of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const result=applyLessonAction(lessons,id,{type:s.type==="dialogue"?"continue":"select",id:a});assert(result.ok,result.message);lessons=result.progress;}}
const wallet={version:1,studentCoins:0,cutsceneCompleted:true,inventory:[]},story={...visualRhythmStory,academicAccess:visualRhythmAccess,lessonProgress:lessons,actionDay:100,narrativeProgress:emptyNarrativeProgress()};delete story.prepared;
const f=narrativeFacts(story,wallet),actor={kind:"teacher",id:"school-citizen-faculty-lucien-bellamy",personId:"faculty-lucien-bellamy",label:"Lucien Bellamy",roomId:RHYTHM_S1_SPEC.teacherRoom,teaching:true,subject:"Música Arcana"};
const teacher=(r,type,x={},facts=f)=>rhythmExamTeacherAction(r,facts,{confirmed:true,room:RHYTHM_S1_SPEC.room,actor,type,...x});
assert(!teacher(undefined,"start",{confirmed:false}).changed);assert(!teacher(undefined,"start",{actor:{...actor,roomId:"sala_de_musica_arcana_visual"}}).changed);
assert(!teacher(undefined,"start",{}, {...f,actionDay:99}).changed);assert(!teacher(undefined,"start",{}, {...f,completedLessonIds:f.completedLessonIds.slice(0,-1)}).changed);
const blocked=(x,z)=>academicBlocked(RHYTHM_S1_SPEC.room,x,z,visualRhythmPlan),layout=visualRhythmLab;
const practical=(r,key,extra={})=>{const a=layout.actors.find(a=>a.key===key);return rhythmExamPracticeAction(r,f,{actorId:a.id,room:RHYTHM_S1_SPEC.room,position:a,layout,isBlocked:blocked,...extra});};
const answers=["group","c","a","c"],paths=[["circle","diamond","pause","double","diamond"],["circle","double","pause","diamond"],["circle","pause","diamond","double","circle"]];
let r=teacher(undefined,"start").record;assert(validRhythmExam(r,f));assert(!practical(r,"panel").changed);assert(!teacher(r,"submit").changed);
const theory=(record,first)=>{for(const [i,a] of answers.entries()){const v=rhythmExamView(record,f);assert(!Object.hasOwn(v.question,"correct"));assert(!teacher(record,"answer",{question:"other",answer:a}).changed);const q=teacher(record,"answer",{question:v.question.id,answer:first&&i===0?"split":a});assert(q.changed);record=q.record;}return record;};
const e=new NullEngine(),s=new Scene(e),sector=makeAcademicSector(s,RHYTHM_S1_SPEC.room,academicStateFor(visualRhythmAccess,visualRhythmStory)),world=mountVisualRhythm(s,sector.root,visualRhythmPlan);world.refresh(lessons);
const practice=(record,first)=>{for(const [i,path] of paths.entries()){
 let v=rhythmExamView(record,f);assert(v.state==="practice"&&!Object.hasOwn(v,"expected")&&!Object.hasOwn(v,"next"));
 assert(!practical(record,"circle").changed);assert(!practical(record,"panel",{room:"hall"}).changed);assert(!practical(record,"panel",{position:{x:0,z:0}}).changed);assert(!practical(record,"panel",{position:{...layout.actors[0],y:3}}).changed);
 record=practical(record,"panel").record;assert(!practical(record,"panel").changed);
 if(first&&i===0){const wrong=practical(record,"diamond");assert(wrong.changed&&!wrong.ok);record=wrong.record;}
 for(const symbol of path){const t=practical(record,symbol);assert(t.ok&&t.changed,t.message);record=JSON.parse(JSON.stringify(t.record));assert(validRhythmExam(record,f));world.refreshExam(rhythmExamView(record,f));assert.equal(world.status().exam.state,"practice");}
 assert(!practical(record,"circle").changed);
 record=practical(record,"panel").record;assert(validRhythmExam(record,f));
 }assert.equal(rhythmExamView(record,f).state,"return");return record;};
r=practice(theory(r,true),true);const first=teacher(r,"submit");assert.deepEqual(first.grade,{theory:30,practice:58,total:88,attempt:1});
let recovery=teacher(first.record,"recover").record;assert.deepEqual(rhythmExamGrade(recovery,f),first.grade);
recovery=practice(theory(recovery,false),false);const improved=teacher(recovery,"submit");assert.deepEqual(improved.grade,{theory:40,practice:60,total:100,attempt:2});
assert(!teacher(improved.record,"submit").changed);assert(!validRhythmExam({...improved.record,cases:[]},f));
const finalStory={...story,narrativeProgress:{...story.narrativeProgress,semesterRhythmExam:improved.record}};
assert(narrativeProgressCoherent(finalStory.narrativeProgress,f));assert.deepEqual(normalizeNarrativeProgress(finalStory.narrativeProgress,f).semesterRhythmExam,cloneRhythmExam(improved.record,f));assert(!normalizeNarrativeProgress(finalStory.narrativeProgress,{...f,completedLessonIds:[]}).semesterRhythmExam);
const pos={version:1,room:RHYTHM_S1_SPEC.room,x:layout.actors[0].x,z:layout.actors[0].z},packet={format:"Aurora.1",records:[pos,finalStory,wallet,null,null]};
assert.deepEqual(validatePortableJourney(packet),packet);
assert.equal(year1Coverage(lessons,null,null,null,null,null,null,null,null,improved.grade).rows.find(s=>s.id==="musica_arcana").semesters[0].exam,"graded");world.refreshExam(rhythmExamView(improved.record,f));world.dispose();sector.dispose();assert.equal(s.meshes.length,0);s.dispose();e.dispose();
console.log("RHYTHM_S1_14_LESSONS_THEORY_PHYSICAL_40_60_RECOVERY_PORTABLE_PASS",JSON.stringify({first:first.grade,improved:improved.grade}));

// Test-only: reuse a record earned through this actual assessment action engine.
export const closureExamFixture=structuredClone(improved.record);
