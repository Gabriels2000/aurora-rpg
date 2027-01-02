import assert from "node:assert/strict";
import {GESTURE_PATTERNS,evaluateLessonGesture,lessonGesture} from "./src/lesson-gesture.js";
import {LESSONS,emptyLessonProgress,applyLessonAction,normalizeLessonProgress,lessonRecord,isValidLessonProgress} from "./src/lesson-engine.js";
import {traceSample,applyLessonAction as sampleAction} from "./test-lesson-gesture-actions.mjs";
for(const pattern of Object.values(GESTURE_PATTERNS)){
 const trace=traceSample(pattern),good=evaluateLessonGesture(pattern,trace);
 assert(good.ok&&good.score>=95,JSON.stringify(good));
 const jitter=trace.map(([x,y],i)=>[x+Math.sin(i)*.014,y+Math.cos(i)*.014]);assert(evaluateLessonGesture(pattern,jitter).ok);
 assert(!evaluateLessonGesture(pattern,trace.slice().reverse()).ok);
 assert(!evaluateLessonGesture(pattern,[trace[0],trace[0],trace.at(-1),trace.at(-1)]).ok);
 assert(!evaluateLessonGesture(pattern,[trace[0],[NaN,0],trace.at(-1),trace.at(-1)]).ok);
 assert(!evaluateLessonGesture(pattern,Array(769).fill([.5,.5])).ok);
}
let p=emptyLessonProgress();
for(const l of LESSONS.filter(l=>/^y1_magia_0[1-4]$/.test(l.id))){
 for(const s of l.stages)for(const id of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const r=sampleAction(p,l.id,{type:s.type==="dialogue"?"continue":"select",id});assert(r.ok);p=r.progress;}
}
const id="y1_magia_05",lesson=LESSONS.find(l=>l.id===id),found=[];
for(const [index,s] of lesson.stages.entries()){
 for(const name of s.type==="dialogue"?["continue"]:s.order){
  const before=lessonRecord(p,id);const pattern=lessonGesture(id,index,before.step,name);
  if(pattern){
   found.push(pattern.id);
   const bypass=applyLessonAction(p,id,{type:"select",id:name});assert(!bypass.ok&&!bypass.changed);assert.deepEqual(bypass.progress,p);
   const attempt=applyLessonAction(p,id,{type:"gesture",id:name,points:traceSample(pattern).reverse()});assert(!attempt.ok&&attempt.changed&&lessonRecord(attempt.progress,id).mistakes===before.mistakes+1);
   p=normalizeLessonProgress(JSON.parse(JSON.stringify(attempt.progress)));assert(isValidLessonProgress(p));assert.equal(lessonRecord(p,id).stage,index);
   assert(!applyLessonAction(p,"y1_magia_06",{type:"continue"}).changed);
   const answer=applyLessonAction(p,id,{type:"gesture",id:name,points:traceSample(pattern)});assert(answer.ok&&answer.changed);p=answer.progress;
  }else{const r=applyLessonAction(p,id,{type:s.type==="dialogue"?"continue":"select",id:name});assert(r.ok);p=r.progress;}
 }
}
assert.deepEqual(found,["stairs","arc","turns"]);assert(lessonRecord(p,id).completed);
assert(applyLessonAction(p,"y1_magia_06",{type:"continue"}).ok);
console.log("AURORA_ORIGINAL_GESTURES_REAL_TRACE_DIRECTION_TOLERANCE_SAVE_RETRY_NO_BUTTON_BYPASS_PASS");
