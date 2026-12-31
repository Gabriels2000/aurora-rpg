import assert from "node:assert/strict";
import {academicPlan,academicBlocked} from "./src/academic-sectors.js";
import {emptyAcademicAccess,grantAcademicAccess,academicStateFor} from "./src/academic-access.js";
import {HISTORY_STUDY_SECTOR,HISTORY_STUDY,historyStudyLayout,historyStudyView,applyHistoryStudyAction} from "./src/history-study.js";
export const historyStudyStory={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,prepared:true};
export const historyStudyAccess=grantAcademicAccess(emptyAcademicAccess(),historyStudyStory,{sectorId:"academic-floor-2",actorId:"academic-info-orientacao_academica"}).progress;
export const historyStudyPlan=academicPlan(HISTORY_STUDY_SECTOR,academicStateFor(historyStudyAccess,historyStudyStory)),historyStudyLab=historyStudyLayout(historyStudyPlan);
export function completeHistoryStudyFixture(progress,id){
 const v=historyStudyView(progress,id);assert(v.ready);
 for(const i of [1,0,2,3]){
  const a=historyStudyLab.actors[i],action=i===3?{type:"submit",answer:HISTORY_STUDY[v.index].correct}:{type:"interact"};
  const r=applyHistoryStudyAction(progress,{registered:true,events:historyStudyAccess.events,actorId:a.id,room:HISTORY_STUDY_SECTOR,position:a,layout:historyStudyLab,isBlocked:(x,z)=>academicBlocked(HISTORY_STUDY_SECTOR,x,z,historyStudyPlan),...action});assert(r.ok,r.message);progress=r.progress;
 }
 assert(historyStudyView(progress,id).done);return progress;
}

export async function historyS1ExamFixture(lessonProgress){
 const {HISTORY_S1_SPEC,HISTORY_S1_DOSSIERS,historyExamTeacherAction,historyExamPracticeAction}=await import("./src/year1-history-exam.js");
 const {narrativeFacts,emptyNarrativeProgress}=await import("./src/narrative-engine.js");
 const wallet={version:1,studentCoins:0,cutsceneCompleted:true,inventory:[]},f=narrativeFacts({...historyStudyStory,academicAccess:historyStudyAccess,lessonProgress,actionDay:100},wallet);
 const actor={kind:"teacher",id:"school-citizen-faculty-magnus-everhart",personId:"faculty-magnus-everhart",label:"Magnus Everhart",roomId:"biblioteca_central",teaching:true,subject:"História da Magia"};
 const teacher=(r,type,extra={})=>{const q=historyExamTeacherAction(r,f,{confirmed:true,room:HISTORY_STUDY_SECTOR,actor,type,...extra});assert(q.changed,q.message);return q.record;};
 const practice=(r,i,extra={})=>{const a=historyStudyLab.actors[i],q=historyExamPracticeAction(r,f,{actorId:a.id,room:HISTORY_STUDY_SECTOR,position:a,layout:historyStudyLab,isBlocked:(x,z)=>academicBlocked(HISTORY_STUDY_SECTOR,x,z,historyStudyPlan),...extra});assert(q.changed,q.message);return q.record;};
 let r=teacher(undefined,"start");for(const q of HISTORY_S1_SPEC.questions)r=teacher(r,"answer",{question:q.id,answer:q.correct});
 for(const d of HISTORY_S1_DOSSIERS){for(const i of [0,1,2])r=practice(r,i);r=practice(r,3,{type:"submit",dossierId:d.id,answer:d.correct});}
 r=teacher(r,"submit");return {...emptyNarrativeProgress(),semesterHistoryExam:r};
}
