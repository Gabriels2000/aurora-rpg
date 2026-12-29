// First live vertical slice only. Pure state/position resolver; no renderer,
// no actor side effects and no unlock grant. The existing hall is authoritative
// for all ground positions outside the explicit east landing bridge.
import {ATRIUM_NAV_VERSION,ATRIUM_BRIDGE,ATRIUM_UPPER_FLIGHTS,atriumSpineId,atriumSurfaceById,sampleAtriumSurface,tryAtriumVerticalStep,recoverAtriumVerticalSave,assessAtriumTransition,ATRIUM_VERTICAL_EDGES} from './lote8-vertical-nav.js';
import {grandStairHeight,grandStairReturn,GRAND_STAIR} from './grand-staircase.js';
import {canAccessAcademicSector} from './academic-sectors.js';
const freeze=Object.freeze,first=ATRIUM_UPPER_FLIGHTS[0],legacy='grand-stair-east-landing';
const allowed=new Set([ATRIUM_BRIDGE.id,atriumSpineId(2),first.lower.id,first.landing.id,first.upper.id,atriumSpineId(3)]);
const opts=freeze({enabled:true,bridgeReady:true});
export const ATRIUM_FIRST_UPPER_RETURN=freeze({surfaceId:atriumSpineId(3),x:12.12,z:-55.40,y:6.12});
export const ATRIUM_FIRST_DOOR=freeze({id:'atrium-floor-3-door',kind:'atrium-door',label:'3º nível · Defesa e treinamento',destination:'academic-floor-3',radius:.75,x:12.12,z:-55.60,surfaceId:atriumSpineId(3)});
export const ATRIUM_BACKUP_FALLBACK=grandStairReturn;
export function canUseAtriumFirstRoute(state){return canAccessAcademicSector('academic-floor-2',state)&&canAccessAcademicSector('academic-floor-3',state);}
export function isAtriumRuntimeApproach(p){return !!p&&p.x>GRAND_STAIR.centers[1]&&p.x<ATRIUM_BRIDGE.bounds.maxX&&grandStairHeight(p.x,p.z)>=GRAND_STAIR.landingHeight-.01;}
export function atriumFirstLocation(surfaceId){const s=atriumSurfaceById(surfaceId);return !allowed.has(surfaceId)||!s?null:freeze({id:`atrium-${s.kind}`,label:s.kind==='bridge'?'Ponte do Átrio':s.kind==='spine'?`${s.level}º nível · Galeria do Átrio`:'Escadaria do Átrio'});}
export function atriumFirstHeight(surfaceId,x,z){return allowed.has(surfaceId)?sampleAtriumSurface(surfaceId,x,z,.34):null;}
export function atriumFirstDoorAvailable(surfaceId,x,z,state){return surfaceId===ATRIUM_FIRST_DOOR.surfaceId&&canUseAtriumFirstRoute(state)&&Math.hypot(x-ATRIUM_FIRST_DOOR.x,z-ATRIUM_FIRST_DOOR.z)<=ATRIUM_FIRST_DOOR.radius;}
const pose=(id,x,z)=>({surfaceId:id,x,z});
const ok=(surfaceId,x,z,y)=>freeze({ok:true,surfaceId,x,z,y});
const fail=(p,why)=>freeze({ok:false,reason:why,surfaceId:p.surfaceId??null,x:p.x,z:p.z,y:p.y??grandStairHeight(p.x,p.z)});
// The caller supplies existing collision/doors for ground fallback. A bridge
// entry is possible only by a contiguous step from the physical east landing;
// standing underneath the same X/Z never chooses an elevated surface.
export function atriumRuntimeStep(p,nx,nz,state,legacyBlocked){
  if(!p||![p.x,p.z,nx,nz].every(Number.isFinite)||Math.hypot(nx-p.x,nz-p.z)>.46)return fail(p??{},'invalid-step');
  const sid=p.surfaceId??null;
  if(!sid){
    if(canUseAtriumFirstRoute(state)&&grandStairHeight(p.x,p.z)>=GRAND_STAIR.landingHeight-.01&&p.x>GRAND_STAIR.centers[1]&&nx>=ATRIUM_BRIDGE.bounds.minX&&nx>p.x+1e-6){
      const link=tryAtriumVerticalStep(pose(legacy,p.x,p.z),pose(ATRIUM_BRIDGE.id,nx,nz),state,opts);
      if(link.ok)return ok(link.surfaceId,nx,nz,link.y);
    }
    return legacyBlocked(nx,nz)?fail(p,'ground-collision'):ok(null,nx,nz,grandStairHeight(nx,nz));
  }
  if(!allowed.has(sid)||!canUseAtriumFirstRoute(state))return fail(p,'permission-or-surface-invalid');
  const from=pose(sid,p.x,p.z),candidates=[sid,...ATRIUM_VERTICAL_EDGES.filter(e=>e.from===sid&&(allowed.has(e.to)||e.to===legacy)).map(e=>e.to)];
  for(const dest of candidates){
    const step=tryAtriumVerticalStep(from,pose(dest,nx,nz),state,opts);
    if(!step.ok)continue;
    if(dest===legacy){if(legacyBlocked(nx,nz))continue;return ok(null,nx,nz,step.y);}
    return ok(dest,nx,nz,step.y);
  }
  return fail(p,'guard-or-closed-upper-route');
}
// Portable save nests the new surface record while keeping the outer Aurora.1
// X/Z at a real safe legacy landing for rollback to older builds. No Y trusted.
export function makeAtriumRuntimeSave(surfaceId,x,z,state){
  if(!allowed.has(surfaceId)||!canUseAtriumFirstRoute(state))return null;
  const value={version:ATRIUM_NAV_VERSION,room:'hall',surfaceId,x,z};
  return recoverAtriumRuntimeSave(value,state).ok?freeze(value):null;
}
export function recoverAtriumRuntimeSave(value,state){
  const fallback=reason=>freeze({ok:false,reason,surfaceId:null,x:ATRIUM_BACKUP_FALLBACK.x,z:ATRIUM_BACKUP_FALLBACK.z,y:GRAND_STAIR.landingHeight});
  if(!value||!allowed.has(value.surfaceId)||!canUseAtriumFirstRoute(state))return fallback('closed-or-unknown-first-route');
  const result=recoverAtriumVerticalSave(value,state,opts);
  return result.ok?result:fallback(result.reason);
}
export function isAtriumPortableRecordValid(pos,state){
  if(!pos||pos.atrium===undefined)return true;
  return pos.room==='hall'&&pos.x===ATRIUM_BACKUP_FALLBACK.x&&pos.z===ATRIUM_BACKUP_FALLBACK.z&&recoverAtriumRuntimeSave(pos.atrium,state).ok;
}
export function isAtriumReturnValid(pos,state){return pos?.atriumReturn===undefined||pos.atriumReturn===true&&pos.room==='academic-floor-3'&&canUseAtriumFirstRoute(state);}
