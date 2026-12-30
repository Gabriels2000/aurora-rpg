import assert from "node:assert/strict";
import {MAGIC_S1_SPEC,semesterExamTeacherAction,semesterExamView,semesterExamPracticeAction,semesterExamGrade,validSemesterExam} from "./src/year1-semester-exams.js";
import {createPracticeChallenge} from "./src/practice-challenge.js";
const f={registered:true,actionDay:100,accessEvents:["orientation-first-year"],completedLessonIds:[...MAGIC_S1_SPEC.scope]};
const a={confirmed:true,room:"academic-floor-4",actor:{kind:"teacher",id:"school-citizen-faculty-celestine-arvand",personId:"faculty-celestine-arvand",label:"Celestine Arvand",roomId:"sala_de_magia_i"}};
const teacher=(r,type,extra={})=>semesterExamTeacherAction(r,f,{...a,type,...extra});
assert(!semesterExamTeacherAction(undefined,{...f,actionDay:99},{...a,type:"start"}).changed);
assert(!semesterExamTeacherAction(undefined,{...f,completedLessonIds:f.completedLessonIds.slice(0,-1)},{...a,type:"start"}).changed);
assert(!semesterExamTeacherAction(undefined,f,{...a,confirmed:false,type:"start"}).changed);
let r=teacher(undefined,"start").record;assert(validSemesterExam(r,f));assert(!teacher(r,"submit").changed);
for(const [i,q] of MAGIC_S1_SPEC.questions.entries()){
 const v=semesterExamView(r,f);assert.equal(v.question.id,q.id);assert(!Object.hasOwn(v.question,"correct"));
 assert(!teacher(r,"answer",{question:"not-current",answer:q.correct}).changed);
 r=teacher(r,"answer",{question:q.id,answer:i===2?q.options.find(o=>o.id!==q.correct).id:q.correct}).record;
 assert(validSemesterExam(r,f));r=JSON.parse(JSON.stringify(r));
}
for(const spell of MAGIC_S1_SPEC.skills){
 const action={type:"cast",room:"academic-floor-4",actor:"practice-"+spell,spell};
 assert(!semesterExamPracticeAction(r,f,{...action,challengeReceipt:{spell}}).changed);
 const c=createPracticeChallenge(spell),cfg=c.config;c.aimAt((cfg.aim.min+cfg.aim.max)/2);assert(c.confirmAim().ok);let result;
 if(cfg.mode==="translation"){for(let n=10;n<=70;n+=10)c.moveAlong(n);c.moveAlong(78);result=c.confirmMotion();}
 else if(cfg.mode==="shield"){c.beginCharge();while(c.snapshot().charge<cfg.charge.max+4)c.advance(20);result=c.releaseCharge();}
 else for(let n=0;n<cfg.pulses;n++){c.beginCharge();while(c.snapshot().charge<(cfg.charge.min+cfg.charge.max)/2)c.advance(20);result=c.releaseCharge();}
 assert(result.ok&&result.receipt);
 assert(!semesterExamPracticeAction(r,f,{...action,room:"hall",challengeReceipt:result.receipt}).changed);
 const done=semesterExamPracticeAction(r,f,{...action,challengeReceipt:result.receipt});assert(done.changed);r=done.record;
 assert(!semesterExamPracticeAction(r,f,{...action,challengeReceipt:result.receipt}).changed);
 assert(validSemesterExam(r,f));
}
assert.equal(semesterExamGrade(r,f),null);
const submitted=teacher(r,"submit");assert(submitted.changed);assert.deepEqual(submitted.grade,{theory:30,practice:60,total:90,attempt:1});
assert(!teacher(submitted.record,"submit").changed);
assert(!validSemesterExam({...submitted.record,proofs:["motus"]},f));
const recovery=teacher(submitted.record,"recover").record;assert.equal(recovery.attempt,2);assert.deepEqual(semesterExamGrade(recovery,f),submitted.grade);assert(validSemesterExam(recovery,f));assert(!validSemesterExam({...recovery,previousBest:{...submitted.record,attempt:9}},f));
console.log("MAGIA_S1_SEMESTER_SCOPE_REAL_THREE_PRACTICE_RECEIPTS_40_60_WEIGHT_RECOVERY_PASS");
