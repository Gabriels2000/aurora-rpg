// Test helper: replay geometric samples through the real evaluator, rather
// than granting the expected action or editing a lesson record.
import {LESSONS,applyLessonAction as actualAction,lessonRecord} from "./src/lesson-engine.js";
import {lessonGesture} from "./src/lesson-gesture.js";
export function traceSample(pattern){
 const dense=[];
 for(let i=1;i<pattern.points.length;i++){
  const a=pattern.points[i-1],b=pattern.points[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.035));
  for(let j=0;j<n;j++)dense.push(a.map((v,k)=>v+(b[k]-v)*j/n));
 }
 return [...dense,pattern.points.at(-1).slice()];
}
export function applyLessonAction(progress,id,action){
 const r=lessonRecord(progress,id),s=LESSONS.find(l=>l.id===id)?.stages[r?.stage];
 const pattern=lessonGesture(id,r?.stage,r?.step,s?.order?.[r?.step]);
 if(pattern&&action?.type==="select"&&action.id===pattern.action)return actualAction(progress,id,{type:"gesture",id:pattern.action,points:traceSample(pattern)});
 return actualAction(progress,id,action);
}
