import assert from "node:assert/strict";
import {trailFixture} from "./trail-fixture.mjs";
import {validatePortableJourney} from "./src/journey.js";
import {narrativeFacts} from "./src/narrative-engine.js";
import {correctionEligible,CORRECTION_SECTOR,correctionLayout} from "./src/lote8-year1-mission-rune-correction.js";
import {academicPlan,academicBlocked} from "./src/academic-sectors.js";
import {academicStateFromSave} from "./src/academic-access.js";
import {schoolClock} from "./src/school-population.js";
export function runeCorrectionFixture(){
 const f=trailFixture(),q=f.story.narrativeProgress;
 const story={...f.story,narrativeProgress:{version:1,guardian:q.guardian,research:q.research,botany:q.botany,historyInvestigation:q.historyInvestigation,runicReview:q.runicReview}};
 const position={version:1,room:CORRECTION_SECTOR,x:-6.6,z:-8.6},state=academicStateFromSave(story,f.wallet);
 const plan=academicPlan(CORRECTION_SECTOR,state),blocked=(x,z)=>academicBlocked(CORRECTION_SECTOR,x,z,plan);
 assert(correctionLayout(plan,blocked)&&!blocked(position.x,position.z));assert(correctionEligible(story.narrativeProgress,narrativeFacts(story,f.wallet)));assert.equal(story.actionBlockIndex,12);
 validatePortableJourney({format:"Aurora.1",records:[position,story,f.wallet,null,null]});
 return {...f,story,position,state};
}

// Separate explicit post-seal fixture for the scheduled-teacher variant.
// Calendar is advanced through its legal API; night variant stays unchanged.
import {researchAction} from "./src/research-engine.js";
import {calendarAction} from "./src/lote8-calendar.js";
export function runeCorrectionDayFixture(){
 const f=runeCorrectionFixture(),old=f.story.narrativeProgress,seal=researchAction(old.research,true,narrativeFacts(f.story,f.wallet),{type:"cast",actor:"research-seal",spell:"clarus"});assert(seal.changed&&seal.research.seal);
 let story={...f.story,narrativeProgress:{...old,research:seal.research}};
 const advance=type=>{const r=calendarAction(story,f.wallet,{type,expectedDay:story.actionDay,expectedPeriod:story.actionBlockIndex,...(type==="rest"?{room:"residence-aurora",ownBed:true,actor:"residence-rest"}:{})});assert(r.changed);story={...story,actionDay:r.actionDay,actionBlockIndex:r.actionBlockIndex,actionMinute:0,calendarProgress:r.calendarProgress};};
 advance("rest");while(story.actionDay<5){while(story.actionBlockIndex<11)advance("next-period");advance("rest");}while(story.actionBlockIndex<4)advance("next-period");
 assert.equal(schoolClock(story).subject,"Caligrafia Rúnica");assert(validatePortableJourney({format:"Aurora.1",records:[f.position,story,f.wallet,null,null]}));
 return {...f,story,state:academicStateFromSave(story,f.wallet)};
}
