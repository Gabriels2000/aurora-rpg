import assert from "node:assert/strict";
import {emptyAcademicAccess,grantAcademicAccess} from "./src/academic-access.js";
import {greenhousePlanters,gardenBlocked} from "./src/greenhouse-garden.js";
import {herbologyLayout,herbologyPracticeView,applyHerbologyAction,HERBOLOGY_ACTORS as A} from "./src/herbology-practice.js";
export const herbologyStory={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,prepared:true};
export const herbologyAccess=grantAcademicAccess(emptyAcademicAccess(),herbologyStory,{sectorId:"garden",actorId:"greenhouse-1"}).progress;
export const herbologyLab=herbologyLayout(greenhousePlanters,gardenBlocked);
export function completeHerbologyFixture(progress,id){
 for(let n=0;n<15;n++){
  const v=herbologyPracticeView(progress,id);if(v.done)return progress;assert(v.ready);const actor=herbologyLab.actors.find(a=>a.id===v.next);
  const action=[A.record,A.foliageRecord,A.lilyRecord].includes(actor.id)||actor.id.endsWith("Record")?{type:"submit",answer:["suspend","unknown","compare","observe"][v.index]??"compare"}:{type:"interact"};
  const result=applyHerbologyAction(progress,{registered:true,lateAuthorized:true,events:herbologyAccess.events,actorId:actor.id,room:"garden",position:actor,layout:herbologyLab,isBlocked:gardenBlocked,...action});assert(result.ok&&result.changed,result.message);progress=result.progress;
 }
 throw Error("Incomplete herbology fixture.");
}
