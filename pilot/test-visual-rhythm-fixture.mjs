import assert from "node:assert/strict";
import {academicPlan,academicBlocked} from "./src/academic-sectors.js";
import {emptyAcademicAccess,grantAcademicAccess,academicStateFor} from "./src/academic-access.js";
import {VISUAL_RHYTHM_SECTOR,RHYTHM_ACTORS,visualRhythmLayout,visualRhythmView,applyVisualRhythmAction} from "./src/visual-rhythm-practice.js";
export const visualRhythmStory={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,prepared:true};
let a=emptyAcademicAccess();for(const [sectorId,actorId] of [["academic-floor-2","academic-info-orientacao_academica"],["academic-floor-6","academic-info-biblioteca_central"]])a=grantAcademicAccess(a,visualRhythmStory,{sectorId,actorId}).progress;
export const visualRhythmAccess=a,visualRhythmPlan=academicPlan(VISUAL_RHYTHM_SECTOR,academicStateFor(a,visualRhythmStory)),visualRhythmLab=visualRhythmLayout(visualRhythmPlan);
export function completeVisualRhythmFixture(progress,id){
 for(let n=0;n<20;n++){
  const v=visualRhythmView(progress,id);if(v.done)return progress;assert(v.ready);const a=visualRhythmLab.actors.find(a=>a.id===RHYTHM_ACTORS[v.next]);
  const r=applyVisualRhythmAction(progress,{registered:true,events:visualRhythmAccess.events,actorId:a.id,room:VISUAL_RHYTHM_SECTOR,position:a,layout:visualRhythmLab,isBlocked:(x,z)=>academicBlocked(VISUAL_RHYTHM_SECTOR,x,z,visualRhythmPlan)});
  assert(r.ok&&r.changed,r.message);progress=r.progress;
 }
 throw Error("Incomplete visual sequence fixture.");
}
