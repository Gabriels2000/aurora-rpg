// Prior S1 evaluation is produced by the genuine exam engine, not fabricated
// completion. This is a structural checkpoint, not a live browser playthrough.
import assert from "node:assert/strict";
import {calendarAction} from "./src/lote8-calendar.js";
import {runicExamTeacherAction,runicExamPracticeAction,runicExamView,RUNIC_S1_SPEC,RUNIC_S1_CASES} from "./src/year1-runic-exam.js";
import {emptyNarrativeProgress,narrativeFacts} from "./src/narrative-engine.js";
import {runicTraceSample} from "./test-runic-workshop-fixture.mjs";
export function runicFinalCheckpoint(lessonProgress,f){
 const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};
 let story={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,academicAccess:f.access,lessonProgress,narrativeProgress:emptyNarrativeProgress()};
 while(story.actionDay<114){const period=story.actionBlockIndex,r=calendarAction(story,wallet,{type:period===11?"rest":"next-period",expectedDay:story.actionDay,expectedPeriod:period,ownBed:true,room:"residence-aurora",actor:"residence-rest"});assert(r.ok,r.message);story={...story,actionDay:r.actionDay,actionBlockIndex:r.actionBlockIndex,actionMinute:r.actionMinute,calendarProgress:r.calendarProgress};}
 const facts=narrativeFacts(story,wallet),actor={kind:"teacher",id:"school-citizen-faculty-elias-runehart",personId:"faculty-elias-runehart",label:"Elias Runehart",roomId:RUNIC_S1_SPEC.teacherRoom,teaching:true,subject:"Caligrafia Rúnica"};
 const teacher=(r,type,x={})=>{const result=runicExamTeacherAction(r,facts,{confirmed:true,room:RUNIC_S1_SPEC.room,actor,type,...x});assert(result.ok,result.message);return result.record;};
 let r=teacher(undefined,"start");for(const q of RUNIC_S1_SPEC.questions)r=teacher(r,"answer",{question:q.id,answer:q.correct});
 for(const c of RUNIC_S1_CASES)for(const a of c.actions){const v=runicExamView(r,facts);const result=runicExamPracticeAction(r,facts,{...f.context,...(v.pattern?{type:"gesture",points:runicTraceSample(v.pattern)}:{type:"explain",answer:c.correct})});assert(result.ok,result.message);r=result.record;}
 r=teacher(r,"submit");story={...story,narrativeProgress:{...story.narrativeProgress,semesterRunicExam:r}};return {story,wallet};
}
