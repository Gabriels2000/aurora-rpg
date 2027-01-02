import assert from "node:assert/strict";
import {trailFixture} from "./trail-fixture.mjs";
import {emptyResearch} from "./src/research-engine.js";
import {emptyAcademicAccess,grantAcademicAccess,academicStateFromSave} from "./src/academic-access.js";
import {academicPlan,academicBlocked} from "./src/academic-sectors.js";
import {patrolBoardActor,PATROL_SECTOR,patrolEligible} from "./src/lote8-year1-mission-patrol.js";
import {narrativeFacts} from "./src/narrative-engine.js";
import {validatePortableJourney} from "./src/journey.js";
export function patrolFixture(){
 const f=trailFixture(),s=f.story;
 const story={...s,actionDay:2,actionBlockIndex:0,narrativeProgress:{version:1,guardian:s.narrativeProgress.guardian,research:{...emptyResearch(),consulted:true,authorized:true}}};
 story.academicAccess=grantAcademicAccess(emptyAcademicAccess(),{...story,prepared:true},{sectorId:PATROL_SECTOR,actorId:"academic-info-orientacao_academica"}).progress;
 // trailFixture now earns physical Herbologia receipts. Its restricted patrol
 // snapshot must preserve the matching legal orientation, not forge receipts.
 if(story.lessonProgress.herbologyPractice){const botany=grantAcademicAccess(story.academicAccess,{...story,prepared:true},{sectorId:"garden",actorId:"greenhouse-1"});assert(botany.changed);story.academicAccess=botany.progress;}

 const position={version:1,room:PATROL_SECTOR,x:-2.7,z:-8.6};
 const plan=academicPlan(PATROL_SECTOR,academicStateFromSave(story,f.wallet)),blocked=(x,z)=>academicBlocked(plan.id,x,z,plan);
 const board=patrolBoardActor(plan,blocked);
 assert(board&&!blocked(position.x,position.z)&&patrolEligible(story.narrativeProgress,narrativeFacts(story,f.wallet)));
 validatePortableJourney({format:"Aurora.1",records:[position,story,f.wallet,null,null]});
 return {story,wallet:f.wallet,position,board};
}
