import assert from "node:assert/strict";
import {LESSONS,lessonRecord,applyLessonAction,normalizeLessonProgress,isValidLessonProgress} from "./src/lesson-engine.js";
import {RUNIC_LESSON_IDS,runicPracticeRune} from "./src/runic-continuation-lessons.js";
import {lessonGesture,evaluateLessonGesture} from "./src/lesson-gesture.js";
import {applyLessonAction as fixtureAction} from "./test-lesson-gesture-actions.mjs";
let p={version:1,records:{}},traces=0;
for(const l of LESSONS.filter(l=>l.subjectId==="caligrafia_runica"&&Number(l.id.split("_").at(-1))<=5))for(const s of l.stages)for(const id of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const r=fixtureAction(p,l.id,{type:s.type==="dialogue"?"continue":"select",id});assert(r.ok,r.message);p=r.progress;}
const sample=(a,b)=>Array.from({length:20},(_,i)=>a.map((x,j)=>x+(b[j]-x)*i/19));
for(const id of RUNIC_LESSON_IDS){
 const l=LESSONS.find(l=>l.id===id),rune=runicPracticeRune(id);assert(rune);
 for(const [stage,s] of l.stages.entries()){
  for(const expected of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){
   const current=lessonRecord(p,id),pattern=lessonGesture(id,stage,current.step,expected);
   if(pattern){
    const [a,b]=pattern.points,[x1,y1,x2,y2]=rune.strokes[current.step];assert.deepEqual(a,[.5+x1*1.36,.5+y1*1.36]);assert.deepEqual(b,[.5+x2*1.36,.5+y2*1.36]);
    assert(!applyLessonAction(p,id,{type:"select",id:expected}).changed);
    const incorrect=applyLessonAction(p,id,{type:"gesture",id:expected,points:sample(b,a)});assert(incorrect.changed&&!incorrect.ok);assert.equal(lessonRecord(incorrect.progress,id).step,current.step);p=incorrect.progress;
    const good=applyLessonAction(p,id,{type:"gesture",id:expected,points:sample(a,b)});assert(good.changed&&good.ok,good.message);p=good.progress;traces++;assert(isValidLessonProgress(p));p=normalizeLessonProgress(JSON.parse(JSON.stringify(p)));
   }else{
    const r=applyLessonAction(p,id,{type:s.type==="dialogue"?"continue":"select",id:expected});assert(r.ok&&r.changed,r.message);p=r.progress;
   }
  }
 }
 assert.equal(lessonRecord(p,id).stage,8);
}
assert.equal(traces,RUNIC_LESSON_IDS.reduce((n,id)=>n+3*runicPracticeRune(id).strokes.length,0));
console.log("SIX_CANON_RUNIC_LESSONS_REAL_STROKE_GEOMETRY_REVERSE_REJECT_RELOAD_PASS",traces);
