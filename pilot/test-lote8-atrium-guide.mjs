import assert from 'node:assert/strict';
import {emptyAcademicAccess,grantAcademicAccess,academicStateFor} from './src/academic-access.js';
import {atriumGuideLeg} from './src/lote8-atrium-guide.js';
import {atriumRuntimeStep,atriumDoorAvailable,atriumPhysicalMaxLevel,makeAtriumRuntimeSave,recoverAtriumRuntimeSave} from './src/lote8-atrium-runtime.js';
import {ATRIUM_ELEVATIONS,ATRIUM_BRIDGE,atriumSpineId,ATRIUM_VERTICAL_SURFACES,atriumSurfaceBounds,sampleAtriumSurface} from './src/lote8-vertical-nav.js';
import {blocked} from './src/reception.js';
const base={questStep:6,registration:5,spellUnlocked:true,selectedHouse:'Aurora',prepared:true,litLanterns:['lantern1','lantern2','lantern3']};
let access=emptyAcademicAccess();const chain=[['academic-floor-2','academic-info-orientacao_academica'],['academic-floor-4','academic-info-sala_de_magia_i'],['garden','greenhouse-1'],['academic-floor-6','academic-info-biblioteca_central'],['academic-floor-7','academic-info-atelie_de_runas_e_artes']];
const states=[academicStateFor(access,base)];for(const [sectorId,actorId] of chain){const r=grantAcademicAccess(access,base,{sectorId,actorId});assert(r.changed);access=r.progress;states.push(academicStateFor(access,base));}
const state=states.at(-1);assert.equal(atriumPhysicalMaxLevel(state),8);assert.equal(atriumGuideLeg({surfaceId:null,x:7.7,y:0,z:-48.4},8,states[1],blocked),null);
let steps=0,legs=0;function walk(p,x,z,st=state){const a={...p},n=Math.ceil(Math.hypot(x-a.x,z-a.z)/.08);for(let i=1;i<=n;i++){const nx=a.x+(x-a.x)*i/n,nz=a.z+(z-a.z)*i/n;const first=atriumRuntimeStep(p,nx,p.z,st,blocked);assert(first.ok,JSON.stringify({p,first,x,z}));const q=atriumRuntimeStep(first,nx,nz,st,blocked);assert(q.ok,JSON.stringify({p,q,x,z}));p=q;steps++;}return p;}
function guide(p,target,st=state){
 for(let n=0;n<120;n++){
  if(target===null&&!p.surfaceId&&p.y<.01&&p.z>-49.02)return p;
  if(target===2&&!p.surfaceId&&p.y>=2.74&&Math.abs(p.z+55.35)<.85)return p;
  if(target!==null&&target>2&&atriumDoorAvailable(p.surfaceId,p.x,p.z,st)?.level===target)return p;
  const leg=atriumGuideLeg(p,target,st,blocked);assert(leg&&leg.path.length>1,JSON.stringify({target,p,leg}));legs++;
  for(const point of leg.path.slice(1)){p=walk(p,point.x,point.z,st);assert(Math.abs(p.y-point.y)<.09,JSON.stringify({p,point}));}
 }
 throw Error('route did not arrive');
}
for(const n of [2,3,4,5,6,7,8]){
 const start={surfaceId:null,x:7.7,y:0,z:-48.4},end=guide(start,n);assert(Math.abs(end.y-ATRIUM_ELEVATIONS[n-1])<.13);
 const returned=guide(end,null);assert.equal(returned.y,0);assert.equal(returned.surfaceId,null);
}
for(const n of [8,7,6,5,4,3]){
 const p={surfaceId:atriumSpineId(n),x:12.12,z:-55.4,y:ATRIUM_ELEVATIONS[n-1]},end=guide(p,3);assert.equal(atriumDoorAvailable(end.surfaceId,end.x,end.z,state)?.level,3);
}
for(const s of ATRIUM_VERTICAL_SURFACES.filter(s=>s.kind!=='legacy-landing')){
 const b=atriumSurfaceBounds(s),x=(b.minX+b.maxX)/2,z=(b.minZ+b.maxZ)/2,y=sampleAtriumSurface(s.id,x,z,.34);
 assert(Number.isFinite(y),s.id);
 const saved=makeAtriumRuntimeSave(s.id,x,z,state);assert(saved);const p=recoverAtriumRuntimeSave(JSON.parse(JSON.stringify(saved)),state);assert(p.ok&&Math.abs(p.y-y)<1e-9);
 const end=guide(p,null);assert.equal(end.y,0);
 const top=guide(p,8);assert.equal(atriumDoorAvailable(top.surfaceId,top.x,top.z,state)?.level,8);
}
for(const st of states){const top=atriumPhysicalMaxLevel(st),start={surfaceId:null,x:7.7,y:0,z:-48.4};assert(guide(start,top,st));if(top<8)assert.equal(atriumGuideLeg(start,top+1,st,blocked),null);}
const restricted={...state,temporaryRestrictions:['academic-floor-5']};assert.equal(atriumPhysicalMaxLevel(restricted),4);assert.equal(atriumGuideLeg({surfaceId:atriumSpineId(5),x:12.12,z:-55.4,y:ATRIUM_ELEVATIONS[4]},null,restricted,blocked),null);
console.log('ATRIUM_GUIDE_RUNTIME_VALIDATED_HEIGHT_AWARE_ALL_8_RETURN_AND_MID_FLIGHT_RESTORE_PASS',{legs,steps});
