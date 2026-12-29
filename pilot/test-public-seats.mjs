import assert from "node:assert/strict";
import {publicSeatTarget,canStartPublicSeat} from "./src/public-seats.js";
import {cloisterActors,cloisterBlocked,cloisterPlan,cloisterAuthorized} from "./src/cloister-court.js";
import {FUNDADORES_ID,districtById,districtBlocked,districtAuthorized} from "./src/outdoor-districts.js";
import {emptyAcademicAccess,grantAcademicAccess} from "./src/academic-access.js";
const base={questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],prepared:true};const wallet={cutsceneCompleted:true};
let academicAccess=emptyAcademicAccess();assert(!cloisterAuthorized({...base,academicAccess},wallet));assert(!districtAuthorized(FUNDADORES_ID,{...base,academicAccess},wallet));
academicAccess=grantAcademicAccess(academicAccess,base,{sectorId:"academic-floor-2",actorId:"academic-info-orientacao_academica"}).progress;assert(cloisterAuthorized({...base,academicAccess},wallet));assert(!districtAuthorized(FUNDADORES_ID,{...base,academicAccess},wallet));
academicAccess=grantAcademicAccess(academicAccess,base,{sectorId:"academic-floor-6",actorId:"academic-info-biblioteca_central"}).progress;assert(districtAuthorized(FUNDADORES_ID,{...base,academicAccess},wallet));
for(const [room,actor,blocked] of [["cloister",cloisterActors.find(a=>a.id==="cloister-convivio"),cloisterBlocked],[FUNDADORES_ID,districtById(FUNDADORES_ID).actors.find(a=>a.id==="founders-rest"),(x,z)=>districtBlocked(FUNDADORES_ID,x,z)]]){
 const target=publicSeatTarget(room,actor.id),position={x:actor.x,z:actor.z},args={room,actor,target,position,authorized:true};
 assert.equal(target.kind,"sit");assert.equal(target.y,.63);assert(!blocked(position.x,position.z));assert(blocked(target.x,target.z));assert(canStartPublicSeat(args));assert(!canStartPublicSeat({...args,authorized:false}));assert(!canStartPublicSeat({...args,room:"hall"}));assert(!canStartPublicSeat({...args,target:{...target,x:target.x+.1}}));assert(!canStartPublicSeat({...args,actor:{...actor,x:actor.x+.1}}));assert(!canStartPublicSeat({...args,position:{x:target.x,z:target.z}}));assert(!canStartPublicSeat({...args,position:{x:actor.x+10,z:actor.z+10}}));assert(!canStartPublicSeat({...args,position:{x:target.x-Math.sin(target.yaw),z:target.z-Math.cos(target.yaw)}}));
}
assert.equal(publicSeatTarget("hall",undefined),null);assert.equal(publicSeatTarget("cloister","cloister-reading"),null);assert.equal(publicSeatTarget(FUNDADORES_ID,"artes-bench"),null);
console.log("PUBLIC_SEATS_ACTUAL_FOOTPRINT_PERMISSION_FRONT_SIDE_CANONICAL_TARGET_PASS");
