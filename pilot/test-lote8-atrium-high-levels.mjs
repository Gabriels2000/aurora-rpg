import assert from 'node:assert/strict';
import {emptyAcademicAccess,grantAcademicAccess,academicStateFor} from './src/academic-access.js';
import {academicById,canAccessAcademicSector,canAccessAcademicRoom} from './src/academic-sectors.js';
import {ATRIUM_UPPER_FLIGHTS,ATRIUM_ELEVATIONS,ATRIUM_SWITCHBACK,ATRIUM_BRIDGE,atriumSpineId} from './src/lote8-vertical-nav.js';
import {ATRIUM_RUNTIME_MAX_LEVEL,ATRIUM_RUNTIME_DOORS,ATRIUM_BACKUP_FALLBACK,atriumPhysicalMaxLevel,atriumRuntimeStep,atriumDoorAvailable,atriumReturnTarget,isAtriumReturnAnchor,atriumReturnSaveFields,isAtriumReturnValid,makeAtriumRuntimeSave,atriumRuntimeSaveFields,atriumRuntimeRecord,recoverAtriumRuntimeSave,isAtriumPortableRecordValid} from './src/lote8-atrium-runtime.js';
import {validatePortableJourney} from './src/journey.js';
import {blocked} from './src/reception.js';
const base={questStep:6,registration:5,spellUnlocked:true,selectedHouse:'Aurora',prepared:true,litLanterns:['lantern1','lantern2','lantern3']};
const derive=(p,sectorId,actorId)=>{const r=grantAcademicAccess(p,base,{sectorId,actorId});assert(r.changed,actorId);return r.progress;};
const initial=emptyAcademicAccess(),ori=derive(initial,'academic-floor-2','academic-info-orientacao_academica'),def=derive(ori,'academic-floor-4','academic-info-sala_de_magia_i'),bot=derive(def,'garden','greenhouse-1'),lib=derive(bot,'academic-floor-6','academic-info-biblioteca_central'),runes=derive(lib,'academic-floor-7','academic-info-atelie_de_runas_e_artes');
const stateOf=p=>academicStateFor(p,base),sOri=stateOf(ori),sDef=stateOf(def),sBot=stateOf(bot),sLib=stateOf(lib),state=stateOf(runes);
assert.equal(ATRIUM_RUNTIME_MAX_LEVEL,8);assert.equal(ATRIUM_RUNTIME_DOORS.length,6);for(const d of ATRIUM_RUNTIME_DOORS){assert.equal(d.label,academicById(d.destination).label);assert.equal(d.level,academicById(d.destination).floor);}
assert.equal(atriumPhysicalMaxLevel(sOri),2);assert.equal(atriumPhysicalMaxLevel(sDef),4);assert.equal(atriumPhysicalMaxLevel(sBot),6);assert.equal(atriumPhysicalMaxLevel(sLib),7);assert.equal(atriumPhysicalMaxLevel(state),8);
assert(canAccessAcademicSector('academic-floor-6',sOri));assert(!canAccessAcademicSector('academic-floor-7',sBot));assert(!canAccessAcademicSector('academic-floor-8',sLib));assert(canAccessAcademicSector('academic-floor-8',state));assert.equal(state.year,1);assert.equal(state.masteredYear,0);
// Circulation is not room access or later-year completion. These explicit
// future/protected rooms must remain sealed despite reaching all eight levels.
assert(!canAccessAcademicRoom('academic-floor-6','broken_seals_archive_section',state));assert(!canAccessAcademicRoom('academic-floor-7','sala_de_musica_arcana_visual',state));assert(!canAccessAcademicRoom('academic-floor-8','cartografia_celeste',state));assert(!canAccessAcademicSector('academic-north-tower',state));
assert(canAccessAcademicSector('academic-floor-8',{...state,temporaryRestrictions:['academic-floor-5']}));assert.equal(atriumPhysicalMaxLevel({...state,temporaryRestrictions:['academic-floor-5']}),4);
let p={surfaceId:null,x:7.7,z:-48.4,y:0},steps=0,records=[];
function walk(x,z,ctx=state){const start={...p},n=Math.ceil(Math.hypot(x-start.x,z-start.z)/.075);for(let k=1;k<=n;k++){const nx=start.x+(x-start.x)*k/n,nz=start.z+(z-start.z)*k/n,q=atriumRuntimeStep(p,nx,nz,ctx,blocked);assert(q.ok,JSON.stringify({p,nx,nz,q}));assert(Math.hypot(q.x-p.x,q.z-p.z)<=.076&&Math.abs(q.y-p.y)<.06);p=q;steps++;if(p.surfaceId){const value=makeAtriumRuntimeSave(p.surfaceId,p.x,p.z,ctx),fields=atriumRuntimeSaveFields(value),record={version:1,room:'hall',x:ATRIUM_BACKUP_FALLBACK.x,z:ATRIUM_BACKUP_FALLBACK.z,...fields};assert(value&&Object.keys(fields).length===1&&isAtriumPortableRecordValid(record,ctx));const restored=recoverAtriumRuntimeSave(JSON.parse(JSON.stringify(atriumRuntimeRecord(record))),ctx);assert(restored.ok&&Math.abs(restored.y-p.y)<1e-9);if(k===n)records.push(record);}}}
const A=ATRIUM_SWITCHBACK.laneA,B=ATRIUM_SWITCHBACK.laneB;
walk(7.7,-55.35);walk(A,-55.35);assert.equal(p.surfaceId,ATRIUM_BRIDGE.id);walk(A,-54.4);
for(let n=2;n<=7;n++){
 const f=ATRIUM_UPPER_FLIGHTS[n-2];assert.equal(p.surfaceId,atriumSpineId(n));walk(A,-54.4);walk(A,-52.20);assert.equal(p.surfaceId,f.lower.id);
 const fields=atriumRuntimeSaveFields(makeAtriumRuntimeSave(p.surfaceId,p.x,p.z,state));assert.equal(Object.keys(fields)[0],n===2?'atrium':n<=4?'atriumUpper':'atriumHigh');
 walk(A,-50.34);assert.equal(p.surfaceId,f.landing.id);walk(B,-50.34);walk(B,-52.2);assert.equal(p.surfaceId,f.upper.id);walk(B,-54.4);assert.equal(p.surfaceId,atriumSpineId(n+1));assert.equal(p.y,ATRIUM_ELEVATIONS[n]);
 walk(12.12,-54.4);walk(12.12,-55.4);const door=atriumDoorAvailable(p.surfaceId,p.x,p.z,state);assert.equal(door?.destination,`academic-floor-${n+1}`);const ret=atriumReturnTarget(door.destination,state);assert.equal(ret.surfaceId,p.surfaceId);assert.equal(ret.y,p.y);assert(isAtriumReturnAnchor(ret,state));assert.deepEqual(atriumReturnSaveFields(door.destination,state),n===2?{atriumReturn:true}:n<=4?{atriumReturnLevel:n+1}:{atriumReturnHighLevel:n+1});
 // Stop at the real boundary for each missing canonical event.
 const beforeNext={4:sDef,5:sBot,6:sLib}[n]; // at level5/6/7
 if(n>=4){walk(A,-55.4);walk(A,-54.10);if(n===7)assert(!atriumRuntimeStep(p,A,-53.95,state,blocked).ok);else if(n===4)assert(!atriumRuntimeStep(p,A,-53.95,{...state,temporaryRestrictions:['academic-floor-6']},blocked).ok);else if(n===5)assert(!atriumRuntimeStep(p,A,-53.95,sBot,blocked).ok);else if(n===6)assert(!atriumRuntimeStep(p,A,-53.95,sLib,blocked).ok);walk(B,-54.4);}else walk(B,-54.4);
}
assert.equal(p.y,22.92);
for(let n=7;n>=2;n--){const f=ATRIUM_UPPER_FLIGHTS[n-2];walk(B,-50.34);assert.equal(p.surfaceId,f.landing.id);walk(A,-50.34);walk(A,-54.4);assert.equal(p.surfaceId,atriumSpineId(n));assert.equal(p.y,ATRIUM_ELEVATIONS[n-1]);if(n>2)walk(B,-54.4);}
walk(A,-55.35);walk(8.5,-55.35);assert.equal(p.surfaceId,null);walk(7.7,-55.35);walk(7.7,-48.4);assert.equal(p.y,0);
const early=records.find(r=>r.atrium),mid=records.find(r=>r.atriumUpper),high=records.find(r=>r.atriumHigh?.surfaceId===atriumSpineId(8));assert(early&&mid&&high);
for(const r of [early,mid,high]){assert(isAtriumPortableRecordValid(r,state));assert(!isAtriumPortableRecordValid({...r,atrium:early.atrium,atriumUpper:mid.atriumUpper},state));}
assert(!isAtriumPortableRecordValid({...high,atriumUpper:high.atriumHigh,atriumHigh:undefined},state));assert(!isAtriumPortableRecordValid({...high,atriumHigh:{...high.atriumHigh,y:24}},state));assert(!isAtriumPortableRecordValid({...high,atriumHigh:{...high.atriumHigh,surfaceId:atriumSpineId(9)}},state));assert(!isAtriumPortableRecordValid(high,sLib));
const fallback=recoverAtriumRuntimeSave(high.atriumHigh,sLib);assert(!fallback.ok&&fallback.x===ATRIUM_BACKUP_FALLBACK.x&&fallback.z===ATRIUM_BACKUP_FALLBACK.z&&!blocked(fallback.x,fallback.z));
const story={version:1,...base,academicAccess:runes},wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]},backup=(pos,s=story)=>({format:'Aurora.1',records:[pos,s,wallet,{version:1,hp:80,maxHp:100},null]});
for(const rec of [early,mid,high])assert.deepEqual(validatePortableJourney(structuredClone(backup(rec))),backup(rec));assert.throws(()=>validatePortableJourney(backup(high,{...story,academicAccess:lib})),/incompatível/);
for(const n of [3,4,5,6,7,8]){const room=`academic-floor-${n}`,ret=atriumReturnSaveFields(room,state),rec={version:1,room,x:0,z:5.9,...ret};assert(isAtriumReturnValid(rec,state));assert.deepEqual(validatePortableJourney(backup(rec)),backup(rec));assert(!isAtriumReturnValid({...rec,atriumReturn:true,atriumReturnLevel:5},state));}
assert.throws(()=>validatePortableJourney(backup({version:1,room:'academic-floor-8',x:0,z:5.9,atriumReturnLevel:8})),/incompatível/);assert.throws(()=>validatePortableJourney(backup({version:1,room:'academic-floor-8',x:0,z:5.9,atriumReturnHighLevel:8},{...story,academicAccess:lib})),/incompatível/);
console.log('LOTE8_ATRIUM_LEVEL6_8_CANONICAL_EVENTS_ALL_8_PHYSICAL_SPINES_NO_FUTURE_ROOM_UNLOCK_PORTABLE_RETURN_PASS',{steps,peak:22.92,final:p,records:records.length});
