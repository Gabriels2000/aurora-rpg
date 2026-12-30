import assert from "node:assert/strict";
import {LESSONS,emptyLessonProgress,lessonRecord} from "./src/lesson-engine.js";
import {applyLessonAction} from "./test-lesson-gesture-actions.mjs";
import {assessmentOptions,isIndependentStage,independentFeedback} from "./src/lesson-assessment.js";
const selectedPositions=new Set();let checked=0,progress=emptyLessonProgress();
for(const lesson of LESSONS){
 for(const [i,stage] of lesson.stages.entries()){
   const record=lessonRecord(progress,lesson.id);
   if(stage.type==="dialogue"){progress=applyLessonAction(progress,lesson.id,{type:"continue"}).progress;continue;}
   const expected=stage.type==="choice"?stage.correct:stage.order[0];
   const all=assessmentOptions(stage,lesson.id,record);
   assert.deepEqual(all.map(o=>o.id).sort(),stage.options.map(o=>o.id).sort());
   assert.deepEqual(all,assessmentOptions(stage,lesson.id,record));
   if(isIndependentStage(stage)){
     selectedPositions.add(all.findIndex(o=>o.id===expected));
     const wrong=stage.options.find(o=>o.id!==expected);
     if(wrong){
       const result=applyLessonAction(progress,lesson.id,{type:"select",id:wrong.id});
       assert(!result.ok);assert.equal(result.message,independentFeedback(stage));
       assert.notEqual(result.message,wrong.feedback);
       assert.equal(lessonRecord(result.progress,lesson.id).stage,i);
       assert.equal(lessonRecord(result.progress,lesson.id).step,record.step);
       progress=result.progress;checked++;
     }
   }
   for(const id of stage.type==="choice"?[stage.correct]:stage.order){
      const result=applyLessonAction(progress,lesson.id,{type:"select",id});assert(result.ok);progress=result.progress;
   }
 }
 assert(lessonRecord(progress,lesson.id).completed);
}
assert(selectedPositions.size>=3);assert(checked>=65);
console.log("ASSESSMENT_NO_AUTOMATIC_ANSWER_KEYS_STABLE_SHUFFLE_ALL_"+LESSONS.length+"_LESSONS_PASS",checked,[...selectedPositions]);
