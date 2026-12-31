import {earnedPracticeReceipt} from "./test-practice-challenge-actions.mjs";
// Prior authorized checkpoint for the environmental-target slice. Construct
// prior academy records via their own engines; never seed a target as solved.
import assert from "node:assert/strict";
import {LESSONS,applyLessonAction as ordinaryAction,emptyLessonProgress} from "./src/lesson-engine.js";
import {emptyAcademicAccess,grantAcademicAccess} from "./src/academic-access.js";
import {emptyNarrativeProgress,narrativeFacts,applyPracticeAction} from "./src/narrative-engine.js";
import {PRACTICE_STATIONS} from "./src/practice-progress.js";
import {validatePortableJourney} from "./src/journey.js";
import {existsSync} from "node:fs";
let applyLessonAction=ordinaryAction;
// Integrated gesture-learning tests supply geometric samples only in this
// test fixture. The production engine always validates the actual path.
if(existsSync(new URL("./test-lesson-gesture-actions.mjs",import.meta.url)))({applyLessonAction}=await import("./test-lesson-gesture-actions.mjs"));
export function castleMagicFixture(position={version:1,room:"hall",x:30.85,z:-53.7},{supervised=true}={}){
 const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};
 let story={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,actionMinute:0,arrivalDayClosed:true,lessonProgress:emptyLessonProgress(),narrativeProgress:emptyNarrativeProgress()};
 const access=grantAcademicAccess(emptyAcademicAccess(),{...story,prepared:true},{sectorId:"academic-floor-2",actorId:"academic-info-orientacao_academica"});assert(access.changed);story.academicAccess=access.progress;
 for(const l of LESSONS.filter(l=>l.subjectId==="magia"&&Number(l.id.split("_").at(-1))<=15))for(const stage of l.stages)for(const id of stage.type==="dialogue"?["continue"]:stage.type==="choice"?[stage.correct]:stage.order){
  const r=applyLessonAction(story.lessonProgress,l.id,stage.type==="dialogue"?{type:"continue"}:{type:"select",id});assert(r.ok,l.id+" "+id+" "+r.message);story.lessonProgress=r.progress;
 }
 if(supervised)for(const s of PRACTICE_STATIONS){
   const r=applyPracticeAction(story.narrativeProgress,narrativeFacts(story,wallet),{type:"cast",room:"academic-floor-4",actor:s.id,spell:s.spell,challengeReceipt:earnedPracticeReceipt(s.spell)});
   assert(r.changed);story.narrativeProgress=r.progress;
 }
 validatePortableJourney({format:"Aurora.1",records:[position,story,wallet,null,null]});
 return {position,story,wallet};
}
