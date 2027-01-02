// Live bounded vertical route: legacy east landing, bridge, spines 2–8,
// and six genuine upper switchback pairs. No unlocks are granted here.
// The existing hall remains authoritative outside the explicit surfaces.
import {ATRIUM_NAV_VERSION,ATRIUM_BRIDGE,ATRIUM_ELEVATIONS,ATRIUM_UPPER_FLIGHTS,atriumSpineId,atriumSurfaceById,sampleAtriumSurface,tryAtriumVerticalStep,recoverAtriumVerticalSave,ATRIUM_VERTICAL_EDGES} from './lote8-vertical-nav.js';
import {grandStairHeight,grandStairReturn,GRAND_STAIR} from './grand-staircase.js';
import {academicById,canAccessAcademicSector} from './academic-sectors.js';
const freeze=Object.freeze,legacy='grand-stair-east-landing';
export const ATRIUM_RUNTIME_MAX_LEVEL=8;
const firstIds=new Set([ATRIUM_BRIDGE.id,atriumSpineId(2),...Object.values(ATRIUM_UPPER_FLIGHTS[0]).filter(v=>v?.id).map(v=>v.id),atriumSpineId(3)]);
const priorUpperIds=new Set([ATRIUM_BRIDGE.id,atriumSpineId(2),...ATRIUM_UPPER_FLIGHTS.slice(0,3).flatMap(f=>[f.lower.id,f.landing.id,f.upper.id,atriumSpineId(f.level+1)])]);
const allowed=new Set([ATRIUM_BRIDGE.id,atriumSpineId(2),...ATRIUM_UPPER_FLIGHTS.slice(0,ATRIUM_RUNTIME_MAX_LEVEL-2).flatMap(f=>[f.lower.id,f.landing.id,f.upper.id,atriumSpineId(f.level+1)])]);
const opts=freeze({enabled:true,bridgeReady:true});
// Canonical floor metadata and existing sector vestibules are authoritative.
// If a definition/level is absent, omit that door and cap physical traversal.
export const ATRIUM_RUNTIME_DOORS=freeze(Array.from({length:ATRIUM_RUNTIME_MAX_LEVEL-2},(_,i)=>{const n=i+3,d=academicById(`academic-floor-${n}`);return d?.floor===n?freeze({id:`atrium-floor-${n}-door`,kind:'atrium-door',label:d.label,destination:d.id,radius:.75,x:12.12,z:-55.60,surfaceId:atriumSpineId(n),level:n}):null;}).filter(Boolean));
export const ATRIUM_RUNTIME_RETURNS=freeze(Object.fromEntries(ATRIUM_RUNTIME_DOORS.map(a=>[a.destination,freeze({surfaceId:a.surfaceId,x:12.12,z:-55.40,y:ATRIUM_ELEVATIONS[a.level-1]})])));
export const ATRIUM_FIRST_DOOR=ATRIUM_RUNTIME_DOORS[0];
export const ATRIUM_FIRST_UPPER_RETURN=ATRIUM_RUNTIME_RETURNS['academic-floor-3'];
export const ATRIUM_BACKUP_FALLBACK=grandStairReturn;
export function canUseAtriumFirstRoute(state){return canAccessAcademicSector('academic-floor-2',state)&&canAccessAcademicSector('academic-floor-3',state);}
// Floor4/6 can be authorized before floor3/5 in canon. The old stair menu
// remains the lawful nonconsecutive route. This continuous physical spine
// advances only through an uninterrupted sequence of earned authorizations.
export function atriumPhysicalMaxLevel(state){
 if(!canUseAtriumFirstRoute(state))return 2;
 let n=3;while(n<ATRIUM_RUNTIME_MAX_LEVEL&&ATRIUM_RUNTIME_DOORS.some(d=>d.level===n+1)&&canAccessAcademicSector(`academic-floor-${n+1}`,state))n++;
 return n;
}
const requiredLevel=s=>s?.kind==='bridge'?3:s?.kind==='spine'?Math.max(3,s.level):s?.level+1;
export function canUseAtriumSurface(surfaceId,state){const s=atriumSurfaceById(surfaceId);return !!s&&allowed.has(surfaceId)&&atriumPhysicalMaxLevel(state)>=requiredLevel(s);}
export function isAtriumRuntimeApproach(p){return !!p&&p.x>GRAND_STAIR.centers[1]&&p.x<ATRIUM_BRIDGE.bounds.maxX&&grandStairHeight(p.x,p.z)>=GRAND_STAIR.landingHeight-.01;}
export function atriumFirstLocation(surfaceId){const s=atriumSurfaceById(surfaceId);return !allowed.has(surfaceId)||!s?null:freeze({id:`atrium-${s.kind}`,label:s.kind==='bridge'?'Ponte do Átrio':s.kind==='spine'?`${s.level}º nível · Galeria do Átrio`:'Escadaria do Átrio'});}
export function atriumFirstHeight(surfaceId,x,z){return allowed.has(surfaceId)?sampleAtriumSurface(surfaceId,x,z,.34):null;}
export function atriumDoorAvailable(surfaceId,x,z,state){
 const actor=ATRIUM_RUNTIME_DOORS.find(a=>a.surfaceId===surfaceId);
 return actor&&canUseAtriumSurface(surfaceId,state)&&canAccessAcademicSector(actor.destination,state)&&Math.hypot(x-actor.x,z-actor.z)<=actor.radius?actor:null;
}
export function atriumFirstDoorAvailable(surfaceId,x,z,state){return atriumDoorAvailable(surfaceId,x,z,state)?.id===ATRIUM_FIRST_DOOR.id;}
export function atriumReturnTarget(room,state){const a=ATRIUM_RUNTIME_RETURNS[room];return a&&canUseAtriumSurface(a.surfaceId,state)&&canAccessAcademicSector(room,state)?a:null;}
export function isAtriumReturnAnchor(anchor,state){return !!anchor&&ATRIUM_RUNTIME_DOORS.some(a=>atriumReturnTarget(a.destination,state)===anchor);}
const pose=(id,x,z)=>({surfaceId:id,x,z});
const ok=(surfaceId,x,z,y)=>freeze({ok:true,surfaceId,x,z,y});
const fail=(p,why)=>freeze({ok:false,reason:why,surfaceId:p.surfaceId??null,x:p.x,z:p.z,y:p.y??grandStairHeight(p.x,p.z)});
export function atriumRuntimeStep(p,nx,nz,state,legacyBlocked){
 if(!p||![p.x,p.z,nx,nz].every(Number.isFinite)||Math.hypot(nx-p.x,nz-p.z)>.46)return fail(p??{},'invalid-step');
 const sid=p.surfaceId??null;
 if(!sid){
  if(canUseAtriumFirstRoute(state)&&grandStairHeight(p.x,p.z)>=GRAND_STAIR.landingHeight-.01&&p.x>GRAND_STAIR.centers[1]&&nx>=ATRIUM_BRIDGE.bounds.minX&&nx>p.x+1e-6){const link=tryAtriumVerticalStep(pose(legacy,p.x,p.z),pose(ATRIUM_BRIDGE.id,nx,nz),state,opts);if(link.ok)return ok(link.surfaceId,nx,nz,link.y);}
  return legacyBlocked(nx,nz)?fail(p,'ground-collision'):ok(null,nx,nz,grandStairHeight(nx,nz));
 }
 if(!canUseAtriumSurface(sid,state))return fail(p,'permission-or-surface-invalid');
 const from=pose(sid,p.x,p.z),candidates=[sid,...ATRIUM_VERTICAL_EDGES.filter(e=>e.from===sid&&(e.to===legacy||canUseAtriumSurface(e.to,state))).map(e=>e.to)];
 for(const dest of candidates){const step=tryAtriumVerticalStep(from,pose(dest,nx,nz),state,opts);if(!step.ok)continue;if(dest===legacy){if(legacyBlocked(nx,nz))continue;return ok(null,nx,nz,step.y);}return ok(dest,nx,nz,step.y);}
 return fail(p,'guard-or-closed-upper-route');
}
// Aurora.1 stays five records/version 1. Preserve the exact old first-route
// atrium field and prior 4/5 atriumUpper field. High spines use optional
// atriumHigh, ignored by prior builds which restore the safe legacy landing.
export function makeAtriumRuntimeSave(surfaceId,x,z,state){if(!canUseAtriumSurface(surfaceId,state))return null;const value={version:ATRIUM_NAV_VERSION,room:'hall',surfaceId,x,z};return recoverAtriumRuntimeSave(value,state).ok?freeze(value):null;}
const fieldFor=id=>firstIds.has(id)?'atrium':priorUpperIds.has(id)?'atriumUpper':'atriumHigh';
export function atriumRuntimeSaveFields(value){return !value?{}:{[fieldFor(value.surfaceId)]:value};}
export function atriumRuntimeRecord(pos){const fields=['atrium','atriumUpper','atriumHigh'].filter(k=>pos?.[k]!==undefined);return fields.length===1?pos[fields[0]]:null;}
export function recoverAtriumRuntimeSave(value,state){
 const fallback=reason=>freeze({ok:false,reason,surfaceId:null,x:ATRIUM_BACKUP_FALLBACK.x,z:ATRIUM_BACKUP_FALLBACK.z,y:GRAND_STAIR.landingHeight});
 if(!value||!canUseAtriumSurface(value.surfaceId,state))return fallback('closed-or-unknown-physical-route');
 const result=recoverAtriumVerticalSave(value,state,opts);return result.ok?result:fallback(result.reason);
}
export function isAtriumPortableRecordValid(pos,state){
 const fields=['atrium','atriumUpper','atriumHigh'].filter(k=>pos?.[k]!==undefined);
 if(!fields.length)return true;
 if(fields.length!==1||pos.room!=='hall'||pos.x!==ATRIUM_BACKUP_FALLBACK.x||pos.z!==ATRIUM_BACKUP_FALLBACK.z)return false;
 const value=pos[fields[0]];
 return !!value&&fieldFor(value.surfaceId)===fields[0]&&recoverAtriumRuntimeSave(value,state).ok;
}
export function atriumReturnSaveFields(room,state){const a=atriumReturnTarget(room,state);if(!a)return {};const level=ATRIUM_RUNTIME_DOORS.find(d=>d.destination===room).level;return level===3?{atriumReturn:true}:level<=5?{atriumReturnLevel:level}:{atriumReturnHighLevel:level};}
export function isAtriumReturnValid(pos,state){
 const fields=['atriumReturn','atriumReturnLevel','atriumReturnHighLevel'].filter(k=>pos?.[k]!==undefined);
 if(!fields.length)return true;if(fields.length!==1)return false;
 const field=fields[0],level=field==='atriumReturn'?(pos.atriumReturn===true?3:null):pos[field];
 if(!Number.isInteger(level)||level<3||level>ATRIUM_RUNTIME_MAX_LEVEL)return false;
 if(field!==(level===3?'atriumReturn':level<=5?'atriumReturnLevel':'atriumReturnHighLevel'))return false;
 return pos.room===`academic-floor-${level}`&&!!atriumReturnTarget(pos.room,state);
}
