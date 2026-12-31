import assert from "node:assert/strict";
import {publicSeatTarget,canStartPublicSeat,seatActors} from "./src/public-seats.js";
import {blocked as hallBlocked} from "./src/reception.js";
import {cloisterActors,cloisterBlocked,cloisterPlan,cloisterAuthorized} from "./src/cloister-court.js";
import {ARTES_ID,FUNDADORES_ID,districtById,districtBlocked,districtAuthorized} from "./src/outdoor-districts.js";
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

// Generic props must remain interactable on every frame, and a removed seat
// or forged target cannot trigger the pose anywhere outside the current plan.
const room="audit-seats",plan={props:[{id:"chair",kind:"chair",x:1,z:2},{id:"chair",kind:"chair",x:1,z:2},{id:"invalid",kind:"chair",x:NaN,z:2}]};
const [chair]=seatActors(room,plan);assert.equal(seatActors(room,plan).length,1);
assert.deepEqual(seatActors(room,plan)[0],chair);
const target=publicSeatTarget(room,chair.id),args={room,actor:chair,target,position:{x:chair.x,z:chair.z},authorized:true};
assert(canStartPublicSeat(args));
assert(!canStartPublicSeat({...args,target:{...target,z:-100}}));
assert(!canStartPublicSeat({...args,actor:{...chair,x:chair.x+.2}}));
assert(!canStartPublicSeat({...args,authorized:false}));
assert.equal(seatActors(room,{props:[]}).length,0);
assert.equal(publicSeatTarget(room,chair.id),null);
assert(!canStartPublicSeat(args));
seatActors(room,plan);seatActors("garden",null);assert.equal(publicSeatTarget(room,chair.id),null);
console.log("DYNAMIC_SEATS_REPEAT_PLAN_CANONICAL_TARGET_PASS");

for(const [id,expected] of [[ARTES_ID,2],[FUNDADORES_ID,1]]){
 const d=districtById(id),seats=seatActors(id,d.plan);assert.equal(seats.length,expected);
 assert.equal(seatActors(id,d.plan).length,expected);
 for(const a of seats){const target=publicSeatTarget(id,a.id);assert(districtBlocked(id,target.x,target.z));
  assert(!districtBlocked(id,a.x,a.z));assert(canStartPublicSeat({room:id,actor:a,target,position:a,authorized:true}));
 }
}
const entrySeats=seatActors("hall").filter(a=>a.id.startsWith("seat-entry-gallery-"));assert.equal(entrySeats.length,2);
for(const actor of entrySeats){
 const target=publicSeatTarget("hall",actor.id);assert(!hallBlocked(actor.x,actor.z));assert(hallBlocked(target.x,target.z));assert(canStartPublicSeat({room:"hall",actor,target,position:actor,authorized:true}));
}
console.log("DISTRICT_EXISTING_BENCHES_REGISTERED_NO_DUPLICATION_PASS");
