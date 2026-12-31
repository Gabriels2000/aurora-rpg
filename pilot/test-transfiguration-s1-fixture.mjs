// Declared structural checkpoint: replay actual S1 exam engine actions,
// not a browser/hardware claim.
import assert from "node:assert/strict";
import {TRANSFIG_S1_SPEC,TRANSFIG_S1_CASES,transfigurationExamTeacherAction,transfigurationExamPracticeAction,transfigurationExamView,transfigurationExamGrade} from "./src/year1-transfiguration-exam.js";
import {academicPlan,academicBlocked} from "./src/academic-sectors.js";
import {transfigurationLabLayout,TRANSFIG_PRECISION_PATTERN} from "./src/transfiguration-practice.js";
import {narrativeFacts} from "./src/narrative-engine.js";
import {traceSample} from "./test-lesson-gesture-actions.mjs";
export function completeTransfigurationS1Fixture(story,wallet){
 const facts=narrativeFacts(story,wallet),actor={kind:"teacher",id:"school-citizen-faculty-eveline-thorne",personId:"faculty-eveline-thorne",label:"Eveline Thorne",roomId:TRANSFIG_S1_SPEC.teacherRoom,teaching:true,subject:"Transfiguração"};
 const teacher=(record,type,extra={})=>{const r=transfigurationExamTeacherAction(record,facts,{confirmed:true,room:TRANSFIG_S1_SPEC.room,actor,type,...extra});assert(r.ok&&r.changed,r.message);return r.record;};
 let record=teacher(undefined,"start");
 for(const q of TRANSFIG_S1_SPEC.questions)record=teacher(record,"answer",{question:q.id,answer:q.correct});
 const plan=academicPlan(TRANSFIG_S1_SPEC.room,{...story,prepared:true,permissions:story.academicAccess.permanent}),layout=transfigurationLabLayout(plan),blocked=(x,z)=>academicBlocked(TRANSFIG_S1_SPEC.room,x,z,plan);
 for(const c of TRANSFIG_S1_CASES){for(const id of c.actions){const a=layout.actors.find(x=>x.id===id),context={actorId:id,room:TRANSFIG_S1_SPEC.room,position:a,layout,isBlocked:blocked};let r=transfigurationExamPracticeAction(record,facts,context);if(r.gestureRequired)r=transfigurationExamPracticeAction(record,facts,{...context,type:"gesture",points:traceSample(TRANSFIG_PRECISION_PATTERN)});assert(r.ok&&r.changed,r.message);record=r.record;}}
 record=teacher(record,"submit");assert.equal(transfigurationExamGrade(record,facts).total,100);return record;
}
