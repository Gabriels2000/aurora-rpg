import assert from "node:assert/strict";
import {historyStudyPlan,historyStudyAccess,historyStudyStory} from "./test-history-study-fixture.mjs";
import {academicBlocked} from "./src/academic-sectors.js";
import {CREATURE_SECTOR,CREATURE_EXERCISES,creatureStudyLayout,creatureStudyView,applyCreatureStudyAction} from "./src/creature-study.js";
export {historyStudyPlan as creaturePlan,historyStudyAccess as creatureAccess,historyStudyStory as creatureStory};
export const creatureLab=creatureStudyLayout(historyStudyPlan);
export function completeCreatureStudyFixture(progress,id){
 for(let n=0;n<7;n++){
 const v=creatureStudyView(progress,id);if(v.done)break;
 const a=creatureLab.actors.find(a=>a.key===v.next),args={registered:true,events:historyStudyAccess.events,actorId:a.id,room:CREATURE_SECTOR,position:a,layout:creatureLab,isBlocked:(x,z)=>academicBlocked(CREATURE_SECTOR,x,z,historyStudyPlan)};
 const result=applyCreatureStudyAction(progress,v.next==="record"?{...args,type:"submit",answer:CREATURE_EXERCISES[v.index].answers[(v.index===0||v.index===3)&&v.step===CREATURE_EXERCISES[v.index].route.length-1?1:0][0]}:args);assert(result.ok,result.message);progress=result.progress;
 }
 assert(creatureStudyView(progress,id).done);return progress;
}
