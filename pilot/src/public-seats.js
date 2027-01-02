// Two existing declared public seating anchors only. No new furniture,
// route or saved pose; reuse the original articulated student rig.
import {CLOISTER_ID,cloisterActors,cloisterPlan,cloisterBlocked} from "./cloister-court.js";
import {FUNDADORES_ID,districtById,districtBlocked} from "./outdoor-districts.js";
const freeze=Object.freeze;
const claustro=cloisterPlan.obstacles.find(o=>o.id==="cloister-bench-3");
const founders=districtById(FUNDADORES_ID),bench=founders.props.find(p=>p.id==="founders-seat-1"&&p.type==="bench");
const seatSpecs=freeze({
 [CLOISTER_ID]:freeze({actor:cloisterActors.find(a=>a.id==="cloister-convivio"),target:freeze({kind:"sit",x:(claustro.minX+claustro.maxX)/2-.07,z:(claustro.minZ+claustro.maxZ)/2,y:.63,yaw:-Math.PI/2,label:"Banco de convivência"}),blocked:cloisterBlocked}),
 [FUNDADORES_ID]:freeze({actor:founders.actors.find(a=>a.id==="founders-rest"),target:freeze({kind:"sit",x:bench.x,z:bench.z-.07,y:.63,yaw:Math.PI,label:"Banco do bosque"}),blocked:(x,z)=>districtBlocked(FUNDADORES_ID,x,z)})
});
export function publicSeatTarget(room,actorId){const s=seatSpecs[room];return s&&s.actor.id===actorId?s.target:null;}
export function canStartPublicSeat({room,actor,target,position,authorized}={}){
 const s=seatSpecs[room];if(!authorized||!s||!actor||!target||!position)return false;
 if(["id","x","z","radius"].some(k=>actor[k]!==s.actor[k]))return false;
 if(["kind","x","y","z","yaw"].some(k=>target[k]!==s.target[k]))return false;
 if(!Number.isFinite(position.x)||!Number.isFinite(position.z)||s.blocked(position.x,position.z)||!s.blocked(target.x,target.z))return false;
 if(Math.hypot(position.x-actor.x,position.z-actor.z)>actor.radius+.15)return false;
 // The front of each backed bench faces the existing approach lane.
 // Never offer a seated pose from the back or over a neighboring obstacle.
 const dx=position.x-target.x,dz=position.z-target.z;
 return dx*Math.sin(target.yaw)+dz*Math.cos(target.yaw)>.35;
}
