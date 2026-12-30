import assert from "node:assert/strict";
import {academicPlan,academicBlocked} from "./src/academic-sectors.js";
import {academicStateFor,emptyAcademicAccess,grantAcademicAccess} from "./src/academic-access.js";
import {ASTRONOMY_SECTOR,astronomyLayout,astronomyPracticeView,applyAstronomyAction} from "./src/astronomy-practice.js";
export const astronomyStory={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,prepared:true};
export function astronomyAcademicAccess(access=emptyAcademicAccess()){
 for(const [sectorId,actorId] of [["academic-floor-2","academic-info-orientacao_academica"],["academic-floor-6","academic-info-biblioteca_central"],["academic-floor-7","academic-info-atelie_de_runas_e_artes"]])access=grantAcademicAccess(access,astronomyStory,{sectorId,actorId}).progress;
 return access;
}
export const astronomyAccess=astronomyAcademicAccess(),astronomyPlan=academicPlan(ASTRONOMY_SECTOR,academicStateFor(astronomyAccess,astronomyStory)),astronomyLab=astronomyLayout(astronomyPlan);
export function completeAstronomyFixture(progress,id){
 for(let n=0;n<20;n++){
  const view=astronomyPracticeView(progress,id);if(view.done)return progress;assert(view.ready);const a=astronomyLab.actors.find(a=>a.id===view.next);
  const r=applyAstronomyAction(progress,{registered:true,events:astronomyAccess.events,room:ASTRONOMY_SECTOR,actorId:a.id,position:a,layout:astronomyLab,isBlocked:(x,z)=>academicBlocked(ASTRONOMY_SECTOR,x,z,astronomyPlan)});
  assert(r.ok&&r.changed,r.message);progress=r.progress;
 }
 throw Error("astronomy fixture incomplete");
}
