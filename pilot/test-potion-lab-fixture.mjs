import {POTION_MORE_PRACTICE} from "./src/potion-lab.js";
// Test-only replay of the actual physical action engine. The separate
// test-potion-lab-browser.mjs validates the full route and genuine touch actions.
import assert from "node:assert/strict";
import {academicPlan,academicBlocked} from "./src/academic-sectors.js";
import {academicStateFromSave,emptyAcademicAccess,grantAcademicAccess} from "./src/academic-access.js";
import {emptyLessonProgress,applyLessonAction} from "./src/lesson-engine.js";
import {POTION_ACTORS,POTION_LESSON_ID,POTION_MEASURES_ID,POTION_MEASURE_ACTIONS,POTION_IDENTIFY_ID,POTION_IDENTIFY_ACTIONS,POTION_LAVENDER_ID,POTION_LAVENDER_ACTIONS,POTION_SOLAR_ID,POTION_SOLAR_ACTIONS,POTION_ORDER_ID,POTION_ORDER_ACTIONS,POTION_MIX_ID,POTION_MIX_ACTIONS,POTION_TIME_ID,POTION_TIME_ACTIONS,POTION_INFUSION_ID,POTION_INFUSION_ACTIONS,POTION_GLOW_ID,POTION_GLOW_ACTIONS,POTION_SECTOR,potionLabLayout,potionPracticeView,applyPotionLabAction} from "./src/potion-lab.js";
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true};
const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};
const grant=grantAcademicAccess(emptyAcademicAccess(),{...base,prepared:true},{sectorId:"garden",actorId:"greenhouse-1"});assert(grant.changed);
export const potionAcademicAccess=grant.progress;
const plan=academicPlan(POTION_SECTOR,academicStateFromSave({...base,academicAccess:potionAcademicAccess},wallet)),layout=potionLabLayout(plan);
const ids=[POTION_ACTORS.card,POTION_ACTORS.a,POTION_ACTORS.pot,POTION_ACTORS.b,POTION_ACTORS.pot,POTION_ACTORS.gauge];
export function completePotionLabFixture(progress,id=POTION_LESSON_ID,{lateAuthorized=false}={}){
  const view=potionPracticeView(progress,id);assert(view.ready);
  for(const actorId of (POTION_MORE_PRACTICE[id]?.actions??(id===POTION_INFUSION_ID?POTION_INFUSION_ACTIONS:id===POTION_GLOW_ID?POTION_GLOW_ACTIONS:id===POTION_MIX_ID?POTION_MIX_ACTIONS:id===POTION_TIME_ID?POTION_TIME_ACTIONS:id===POTION_SOLAR_ID?POTION_SOLAR_ACTIONS:id===POTION_ORDER_ID?POTION_ORDER_ACTIONS:id===POTION_LAVENDER_ID?POTION_LAVENDER_ACTIONS:id===POTION_IDENTIFY_ID?POTION_IDENTIFY_ACTIONS:id===POTION_MEASURES_ID?POTION_MEASURE_ACTIONS:ids)).slice(view.step)){
    const position=layout.actors.find(a=>a.id===actorId),result=applyPotionLabAction(progress,{registered:true,events:potionAcademicAccess.events,room:POTION_SECTOR,actorId,position,layout,lateAuthorized,isBlocked:(x,z)=>academicBlocked(POTION_SECTOR,x,z,plan)});
    assert(result.changed&&result.ok,result.message);progress=result.progress;
  }
  return progress;
}
export function verifiedPotionCheckpoint(){
  let progress=emptyLessonProgress();
  for(let i=0;i<3;i++){const r=applyLessonAction(progress,POTION_LESSON_ID,{type:"continue"});assert(r.changed);progress=r.progress;}
  return completePotionLabFixture(progress);
}
