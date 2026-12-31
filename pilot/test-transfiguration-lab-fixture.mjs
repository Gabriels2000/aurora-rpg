import assert from "node:assert/strict";
import {academicPlan,academicBlocked} from "./src/academic-sectors.js";
import {emptyAcademicAccess,grantAcademicAccess} from "./src/academic-access.js";
import {TRANSFIG_EXERCISES,TRANSFIG_SECTOR,transfigurationLabLayout,transfigurationPracticeView,applyTransfigurationAction} from "./src/transfiguration-practice.js";
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,prepared:true,year:1};
export function transfigurationAcademicAccess(access=emptyAcademicAccess()){return grantAcademicAccess(access,base,{sectorId:"academic-floor-2",actorId:"academic-info-orientacao_academica"}).progress;}
const access=transfigurationAcademicAccess(),plan=academicPlan(TRANSFIG_SECTOR,{...base,permissions:access.permanent}),layout=transfigurationLabLayout(plan);
export function completeTransfigurationFixture(progress,id){
 const index=TRANSFIG_EXERCISES.findIndex(ex=>ex.lesson===id);
 while(transfigurationPracticeView(progress).steps[index]<TRANSFIG_EXERCISES[index].actions.length){
  const view=transfigurationPracticeView(progress);assert(view.ready);
  const actor=layout.actors.find(a=>a.id===view.next),context={registered:true,events:access.events,room:TRANSFIG_SECTOR,actorId:actor.id,position:actor,layout,isBlocked:(x,z)=>academicBlocked(TRANSFIG_SECTOR,x,z,plan)};
  let result=applyTransfigurationAction(progress,context);
  if(result.gestureRequired){const pts=[];for(let i=1;i<result.pattern.points.length;i++){const a=result.pattern.points[i-1],b=result.pattern.points[i];for(let j=0;j<12;j++)pts.push(a.map((n,k)=>n+(b[k]-n)*j/12));}pts.push(result.pattern.points.at(-1).slice());result=applyTransfigurationAction(progress,{...context,type:"gesture",points:pts});}
  assert(result.changed&&result.ok,result.message);progress=result.progress;
 }
 return progress;
}
