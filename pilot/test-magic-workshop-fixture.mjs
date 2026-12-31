import {blocked as hallBlocked} from "./src/reception.js";
import assert from "node:assert/strict";
import {PRACTICE_STATIONS,practiceActor,practiceAction} from "./src/practice-progress.js";
import {createPracticeChallenge} from "./src/practice-challenge.js";
import {castleMagicTarget,castleMagicAction} from "./src/castle-magic-progress.js";
import {applyMagicWorkshopAction,magicWorkshopView} from "./src/magic-workshop.js";
import {academicPlan,academicBlocked} from "./src/academic-sectors.js";
import {academicStateFor,emptyAcademicAccess,grantAcademicAccess} from "./src/academic-access.js";
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,prepared:true,year:1};
const access=grantAcademicAccess(emptyAcademicAccess(),base,{sectorId:"academic-floor-2",actorId:"academic-info-orientacao_academica"}).progress,plan=academicPlan("academic-floor-4",academicStateFor(access,base));
export function practiceReceipt(profile,negative=false){
 const c=createPracticeChallenge(profile),cfg=c.config;assert(c);if(negative)assert(!c.confirmAim().ok);c.aimAt((cfg.aim.min+cfg.aim.max)/2);assert(c.confirmAim().ok);
 let result;
 if(cfg.mode==="reconstruction"){if(negative)assert(!c.fitPiece("p0","s0").ok);assert(c.fitPiece("p0","s1").ok);assert(c.fitPiece("p1","s2").ok);result=c.fitPiece("p2","s0");}
 else if(cfg.mode==="shield"){assert(c.beginCharge());while(c.snapshot().charge<cfg.charge.max+4)c.advance(20);result=c.releaseCharge();}
 else if(["translation","shape","levitation"].includes(cfg.mode)){
  const mid=(cfg.travel.min+cfg.travel.max)/2;if(negative)assert(!c.moveAlong(90).ok);for(let n=10;n<mid;n+=10)assert(c.moveAlong(n).ok);assert(c.moveAlong(mid).ok);result=c.confirmMotion();assert(result.ok);
  if(cfg.mode==="shape"){for(let n=10;n<mid;n+=10)assert(c.moveAlong(n).ok);assert(c.moveAlong(mid).ok);result=c.confirmMotion();}
  if(cfg.mode==="levitation"){for(let n=Math.floor(mid/10)*10;n>=0;n-=10)assert(c.moveAlong(n).ok);result=c.confirmMotion();}
 }else for(let i=0;i<cfg.pulses;i++){assert(c.beginCharge());while(c.snapshot().charge<(cfg.charge.min+cfg.charge.max)/2)c.advance(20);result=c.releaseCharge();assert(result.ok);}
 assert(result.ok&&result.receipt);return result.receipt;
}
export function magicWorkshopFixture(progress){
 assert(PRACTICE_STATIONS.every(s=>progress.records[s.lesson]?.stage===8));
 const facts={registered:true,light:true,accessEvents:access.events,practiceLessons:PRACTICE_STATIONS.map(s=>s.spell)};
 let practice;for(const s of PRACTICE_STATIONS){const r=practiceAction(practice,facts,{type:"cast",actor:s.id,spell:s.spell,room:"academic-floor-4",challengeReceipt:practiceReceipt(s.spell)});assert(r.changed);practice=r.practice;}
 // Prior environmental observation is replayed through its actual authority
 // in structural fixtures only; not a browser-played claim.
 const t=castleMagicTarget("castle-refectio-reading-disc"),result=castleMagicAction(undefined,practice,facts,{type:"cast",spell:t.spell,actor:t.id,room:t.room,position:{...t,y:0}});assert(result.changed);
 let castle=result.record;
 for(const id of ["castle-ventus-vane","castle-motus-plaque"]){const t=castleMagicTarget(id),r=castleMagicAction(castle,practice,facts,{type:"cast",spell:t.spell,actor:t.id,room:t.room,position:{...t,y:0}});assert(r.changed);castle=r.record;}
 return {access,plan,practice,castle,facts};
}
export function magicWorkshopContextFixture(view,f){
 const {task,station}=view,actor=task.kind==="castle"?castleMagicTarget(task.target):practiceActor(station),position={x:actor.x,y:0,z:actor.z};
 return {registered:true,supervised:true,events:f.access.events,practice:f.practice,castle:f.castle,room:task.kind==="castle"?actor.room:"academic-floor-4",actor,position,yaw:Math.atan2(station.x-position.x,station.z-position.z),isBlocked:task.kind==="castle"?hallBlocked:(x,z)=>academicBlocked("academic-floor-4",x,z,f.plan)};
}
export function completeMagicWorkshopFixture(progress,id){
 const f=magicWorkshopFixture(progress);let view;
 while((view=magicWorkshopView(progress,id))){
  const common=magicWorkshopContextFixture(view,f),task=view.task,result=applyMagicWorkshopAction(progress,{...common,type:task.kind==="castle"?"verify":task.kind==="inspect"?"interact":"cast",spell:task.spell,receipt:task.profile?practiceReceipt(task.profile):undefined});
  assert(result.ok,result.message);progress=result.progress;
 }
 return progress;
}
