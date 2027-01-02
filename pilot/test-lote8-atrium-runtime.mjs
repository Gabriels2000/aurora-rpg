import assert from 'node:assert/strict';
import {emptyAcademicAccess,grantAcademicAccess,academicStateFor} from './src/academic-access.js';
import {ATRIUM_SWITCHBACK,ATRIUM_UPPER_FLIGHTS,ATRIUM_BRIDGE,atriumSpineId} from './src/lote8-vertical-nav.js';
import {atriumRuntimeStep,canUseAtriumFirstRoute,ATRIUM_FIRST_DOOR,ATRIUM_BACKUP_FALLBACK,atriumFirstDoorAvailable,makeAtriumRuntimeSave,recoverAtriumRuntimeSave,isAtriumPortableRecordValid,isAtriumReturnValid} from './src/lote8-atrium-runtime.js';
import {validatePortableJourney} from "./src/journey.js";
import {blocked} from './src/reception.js';
import {grandStairHeight} from './src/grand-staircase.js';
const base={questStep:6,registration:5,spellUnlocked:true,selectedHouse:'Aurora',prepared:true,litLanterns:['lantern1','lantern2','lantern3']};
let access=emptyAcademicAccess();
assert(!canUseAtriumFirstRoute(academicStateFor(access,base)));
const orientation=grantAcademicAccess(access,base,{sectorId:'academic-floor-2',actorId:'academic-info-orientacao_academica'});assert(orientation.changed);access=orientation.progress;
const partial=academicStateFor(access,base);assert(!canUseAtriumFirstRoute(partial));
const defense=grantAcademicAccess(access,base,{sectorId:'academic-floor-4',actorId:'academic-info-sala_de_magia_i'});assert(defense.changed);access=defense.progress;
const state=academicStateFor(access,base);assert(canUseAtriumFirstRoute(state));
const f=ATRIUM_UPPER_FLIGHTS[0],S=ATRIUM_SWITCHBACK;
let p={surfaceId:null,x:7.7,z:-48.4,y:0},steps=0;
function walk(targetX,targetZ,context=state){
 const begin={...p},n=Math.ceil(Math.hypot(targetX-begin.x,targetZ-begin.z)/.075);
 for(let i=1;i<=n;i++){
  const x=begin.x+(targetX-begin.x)*i/n,z=begin.z+(targetZ-begin.z)*i/n;
  const q=atriumRuntimeStep(p,x,z,context,blocked);
  assert(q.ok,JSON.stringify({from:p,to:[x,z],reason:q.reason}));assert(Math.hypot(q.x-p.x,q.z-p.z)<=.076);assert(Math.abs(q.y-p.y)<.06);p=q;steps++;
  if(p.surfaceId){const rec=makeAtriumRuntimeSave(p.surfaceId,p.x,p.z,context);assert(rec);const restored=recoverAtriumRuntimeSave(JSON.parse(JSON.stringify(rec)),context);assert(restored.ok&&Math.abs(restored.y-p.y)<1e-9);}
 }
}
walk(7.7,-55.35);assert.equal(p.y,2.86);assert.equal(p.surfaceId,null);
// Same east landing, no grant from first orientation alone; no bypass.
let denied={...p};for(let x=7.775;x<11.4;x+=.075){const q=atriumRuntimeStep(denied,x,-55.35,partial,blocked);if(!q.ok)break;denied=q;}assert(!denied.surfaceId&&denied.x<9.58);
walk(11.34,-55.35);assert.equal(p.surfaceId,ATRIUM_BRIDGE.id);
walk(11.34,-54.40);assert.equal(p.surfaceId,atriumSpineId(2));
walk(11.34,-52.20);assert.equal(p.surfaceId,f.lower.id);assert(p.y>2.86&&p.y<f.landing.height);
const stop=makeAtriumRuntimeSave(p.surfaceId,p.x,p.z,state);assert(recoverAtriumRuntimeSave(stop,state).ok);
assert(!atriumRuntimeStep(p,p.x+.60,p.z,state,blocked).ok);
assert(!atriumRuntimeStep(p,p.x+.35,p.z,state,blocked).ok); // next step into side guard from center at edge margin
walk(11.34,-50.34);assert.equal(p.surfaceId,f.landing.id);
walk(12.87,-50.34);assert.equal(p.surfaceId,f.landing.id);
walk(12.87,-54.38);assert.equal(p.surfaceId,atriumSpineId(3));assert.equal(p.y,6.12);
walk(12.12,-54.38);walk(12.12,-55.4);assert(atriumFirstDoorAvailable(p.surfaceId,p.x,p.z,state));
const position={version:1,room:'hall',x:ATRIUM_BACKUP_FALLBACK.x,z:ATRIUM_BACKUP_FALLBACK.z,atrium:makeAtriumRuntimeSave(p.surfaceId,p.x,p.z,state)};
assert(isAtriumPortableRecordValid(position,state));
const story={version:1,...base,academicAccess:access},wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};
const backup=(pos,s=story)=>({format:'Aurora.1',records:[pos,s,wallet,{version:1,hp:76,maxHp:100},null]});
assert.deepEqual(validatePortableJourney(structuredClone(backup(position))),backup(position));
assert.throws(()=>validatePortableJourney(backup(position,{...story,academicAccess:orientation.progress})),/incompatível/);
assert.throws(()=>validatePortableJourney(backup({...position,atrium:{...position.atrium,y:123}})),/incompatível/);
assert.deepEqual(validatePortableJourney(backup({version:1,room:'hall',x:0,z:-12.1})),backup({version:1,room:'hall',x:0,z:-12.1}));
assert.deepEqual(validatePortableJourney(backup({version:1,room:'academic-floor-3',x:0,z:5.9,atriumReturn:true})),backup({version:1,room:'academic-floor-3',x:0,z:5.9,atriumReturn:true}));
assert.throws(()=>validatePortableJourney(backup({version:1,room:'academic-floor-4',x:0,z:5.9,atriumReturn:true})),/incompatível/);assert(!isAtriumPortableRecordValid(position,partial));
assert(!isAtriumPortableRecordValid({...position,x:p.x},state));assert(!isAtriumPortableRecordValid({...position,atrium:{...position.atrium,y:99}},state));
assert(!isAtriumPortableRecordValid({...position,atrium:{...position.atrium,surfaceId:atriumSpineId(8)}},state));
assert(isAtriumPortableRecordValid({version:1,room:'hall',x:0,z:-12.1},partial));
assert(isAtriumReturnValid({room:'academic-floor-3',atriumReturn:true},state));assert(!isAtriumReturnValid({room:'academic-floor-4',atriumReturn:true},state));
// A genuinely blocked next floor still rejects the physical step.
walk(11.34,-55.4);walk(11.34,-54.10);const upperSealed=atriumRuntimeStep(p,11.34,-53.95,{...state,temporaryRestrictions:['academic-floor-4']},blocked);assert(!upperSealed.ok);
// Descend continuously on the same physical surfaces, no reset/teleport.
walk(12.87,-54.10);walk(12.87,-50.34);walk(11.34,-50.34);walk(11.34,-54.45);walk(11.34,-55.35);walk(8.5,-55.35);assert.equal(p.surfaceId,null);assert.equal(p.y,2.86);
walk(7.7,-55.35);walk(7.7,-48.4);assert.equal(p.y,0);assert.equal(p.surfaceId,null);
// Ground X/Z under the bridge cannot select a higher surface; keep legacy hall.
let under={surfaceId:null,x:11.34,z:-49.5,y:0};const u=atriumRuntimeStep(under,11.36,-49.5,state,blocked);assert(u.ok&&u.surfaceId===null&&u.y===0);
assert(!recoverAtriumRuntimeSave(stop,partial).ok);
console.log('LOTE8_ATRIUM_FIRST_ROUTE_GENUINE_EVENT_GATES_CONTIGUOUS_ASCENT_DESCENT_SAVE_PASS',{steps,peak:6.12,final:p});
