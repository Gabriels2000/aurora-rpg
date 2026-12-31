import assert from "node:assert/strict";
import {academicPlan,academicBlocked} from "./src/academic-sectors.js";
import {academicStateFor,emptyAcademicAccess,grantAcademicAccess} from "./src/academic-access.js";
import {RUNIC_WORKSHOP_SECTOR,applyRunicWorkshopAction,runicWorkshopView} from "./src/runic-workshop.js";
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,prepared:true,year:1};
let access=emptyAcademicAccess();for(const [sectorId,actorId] of [["academic-floor-2","academic-info-orientacao_academica"],["academic-floor-6","academic-info-biblioteca_central"]]){const r=grantAcademicAccess(access,base,{sectorId,actorId});assert(r.changed);access=r.progress;}
const plan=academicPlan(RUNIC_WORKSHOP_SECTOR,academicStateFor(access,base)),actor=plan.actors.find(a=>a.id==="runic-replica-bench");
export const runicWorkshopFixture={access,plan,actor,context:{registered:true,supervised:true,events:access.events,room:RUNIC_WORKSHOP_SECTOR,actor,position:actor,isBlocked:(x,z)=>academicBlocked(RUNIC_WORKSHOP_SECTOR,x,z,plan)}};
export function runicTraceSample(pattern){const [a,b]=pattern.points;return Array.from({length:25},(_,i)=>a.map((v,k)=>v+(b[k]-v)*i/24));}
export function completeRunicWorkshopFixture(progress,id){
 let view;while((view=runicWorkshopView(progress,id))){const result=applyRunicWorkshopAction(progress,{...runicWorkshopFixture.context,points:runicTraceSample(view.pattern)});assert(result.ok,result.message);progress=result.progress;}
 return progress;
}
