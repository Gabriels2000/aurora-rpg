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
