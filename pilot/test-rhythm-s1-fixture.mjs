// Explicit fixture: build prior S1 assessment through its real action engine;
// never claim this is browser or physical-player evidence.
import assert from "node:assert/strict";
import {rhythmExamTeacherAction,rhythmExamPracticeAction,rhythmExamView,rhythmExamGrade,RHYTHM_S1_SPEC} from "./src/year1-rhythm-exam.js";
import {visualRhythmLab,visualRhythmPlan} from "./test-visual-rhythm-fixture.mjs";
import {academicBlocked} from "./src/academic-sectors.js";
import {narrativeFacts} from "./src/narrative-engine.js";
export function completeRhythmS1Fixture(story,wallet){
 const facts=narrativeFacts(story,wallet),actor={kind:"teacher",id:"school-citizen-faculty-lucien-bellamy",personId:"faculty-lucien-bellamy",label:"Lucien Bellamy",roomId:RHYTHM_S1_SPEC.teacherRoom,teaching:true,subject:"Música Arcana"};
 const teacher=(record,type,extra={})=>{const r=rhythmExamTeacherAction(record,facts,{confirmed:true,room:RHYTHM_S1_SPEC.room,actor,type,...extra});assert(r.ok&&r.changed,r.message);return r.record;};
 let record=teacher(undefined,"start");
 for(const answer of ["group","c","a","c"]){const v=rhythmExamView(record,facts);record=teacher(record,"answer",{question:v.question.id,answer});}
 const blocked=(x,z)=>academicBlocked(RHYTHM_S1_SPEC.room,x,z,visualRhythmPlan);
 for(const path of [["circle","diamond","pause","double","diamond"],["circle","double","pause","diamond"],["circle","pause","diamond","double","circle"]]){
  for(const key of ["panel",...path,"panel"]){const a=visualRhythmLab.actors.find(x=>x.key===key);const r=rhythmExamPracticeAction(record,facts,{actorId:a.id,room:RHYTHM_S1_SPEC.room,position:a,layout:visualRhythmLab,isBlocked:blocked});assert(r.ok&&r.changed,r.message);record=r.record;}
 }
 record=teacher(record,"submit");assert.equal(rhythmExamGrade(record,facts).total,100);return record;
}
