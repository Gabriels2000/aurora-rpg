import assert from 'node:assert/strict';
import {ATRIUM_NAV_VERSION,ATRIUM_BRIDGE,ATRIUM_ELEVATIONS,ATRIUM_UPPER_FLIGHTS,ATRIUM_VERTICAL_SURFACES,ATRIUM_VERTICAL_EDGES,ATRIUM_SWITCHBACK,atriumSpineId,atriumSurfaceById,sampleAtriumSurface,assessAtriumTransition,highestAuthorizedAtriumLevel,recoverAtriumVerticalSave,tryAtriumVerticalStep} from './src/lote8-vertical-nav.js';
import {grandStairReturn,staircaseLandings,grandStairHeight} from './src/grand-staircase.js';
import {blocked} from './src/reception.js';
const start={questStep:6,registration:5,spellUnlocked:true,selectedHouse:'Aurora',prepared:true,litLanterns:['lantern1','lantern2','lantern3']};
const opts={enabled:true,bridgeReady:true};
const all={...start,permissions:Array.from({length:6},(_,i)=>`academic-floor-${i+3}`)};
assert.equal(ATRIUM_ELEVATIONS.length,8);assert.equal(ATRIUM_UPPER_FLIGHTS.length,6);assert.equal(ATRIUM_VERTICAL_SURFACES.length,28);
assert.equal(new Set(ATRIUM_VERTICAL_SURFACES.map(s=>s.id)).size,ATRIUM_VERTICAL_SURFACES.length);
assert.equal(new Set(ATRIUM_VERTICAL_EDGES.map(e=>e.id)).size,ATRIUM_VERTICAL_EDGES.length);
const save=(surfaceId,x,z,extra={})=>({version:ATRIUM_NAV_VERSION,room:'hall',surfaceId,x,z,...extra});
const north=ATRIUM_SWITCHBACK.backZ,south=ATRIUM_SWITCHBACK.frontZ;
// Real legacy stairs are physically accessible before registration; only the
// transition to academic floor 2 is gated. Existing X/Z restore is unchanged.
for(const a of staircaseLandings){
 const p=save(a.id,a.x,a.z);assert(recoverAtriumVerticalSave(p,{...start,registration:4}).ok);
 assert.equal(recoverAtriumVerticalSave(p,start).y,2.86);
 assert(assessAtriumTransition(a.id,'academic-floor-2',start).allowed);
 assert(!assessAtriumTransition(a.id,'academic-floor-2',{...start,registration:4}).allowed);
 assert(!blocked(a.x,a.z));
}
assert(!assessAtriumTransition('grand-stair-east-landing',ATRIUM_BRIDGE.id,all).allowed);
assert(!assessAtriumTransition('grand-stair-east-landing',ATRIUM_BRIDGE.id,all,{enabled:true}).allowed);
assert(assessAtriumTransition('grand-stair-east-landing',ATRIUM_BRIDGE.id,all,opts).allowed);
// Explicitly cannot teleport from the real landing to the planned bridge; the
// geometry/link for that connection is not yet implemented.
assert(!tryAtriumVerticalStep({surfaceId:staircaseLandings[1].id,x:7.7,z:-55.35},{surfaceId:atriumSpineId(2),x:11.34,z:-55.35},all,opts).ok);
const partial={...start,permanentPermissions:['academic-floor-4','academic-floor-6']};
assert.equal(highestAuthorizedAtriumLevel(partial),6);
assert(!assessAtriumTransition(atriumSpineId(3),'academic-floor-3',partial,opts).allowed);
assert(assessAtriumTransition(atriumSpineId(4),'academic-floor-4',partial,opts).allowed);
assert(!assessAtriumTransition(atriumSpineId(5),'academic-floor-5',partial,opts).allowed);
assert(assessAtriumTransition(atriumSpineId(6),'academic-floor-6',partial,opts).allowed);
assert(!assessAtriumTransition(atriumSpineId(6),'academic-floor-8',partial,opts).allowed);
assert(!assessAtriumTransition(atriumSpineId(6),'academic-floor-6',{...partial,temporaryRestrictions:['academic-floor-6']},opts).allowed);
assert.equal(highestAuthorizedAtriumLevel({...start,year:8,masteredYear:8}),2);
assert.equal(highestAuthorizedAtriumLevel({...all,registration:4}),1);
let ascents=0,descents=0;
for(const group of ATRIUM_UPPER_FLIGHTS){
 const {level:n,lower,upper,landing}=group;
 assert(Math.abs(lower.toY-upper.fromY)<1e-12);assert.equal(lower.toY,landing.height);
 assert.equal(lower.fromY,ATRIUM_ELEVATIONS[n-1]);assert.equal(upper.toY,ATRIUM_ELEVATIONS[n]);
 assert.equal(lower.steps,7);assert.equal(upper.steps,7);
 assert(lower.rise<=.24+1e-9&&upper.rise<=.24+1e-9);
 // Actual geometric tread centers are exact sample heights at 0.48m spacing.
 for(const f of [lower,upper]){
  const sign=Math.sign(f.z1-f.z0);
  for(let i=0;i<=f.steps;i++)assert(Math.abs(sampleAtriumSurface(f.id,f.x,f.z0+i*f.run*sign)-(f.fromY+i*f.rise))<1e-8);
  assert.equal(sampleAtriumSurface(f.id,f.x+.50,(f.z0+f.z1)/2,.34),null); // guard rail margin
  assert.equal(sampleAtriumSurface(f.id,f.x,f.z1+sign*.20),null);
  for(const dir of [1,-1]){
   let previous={surfaceId:f.id,x:f.x,z:dir===1?f.z0:f.z1};
   const end=dir===1?f.z1:f.z0,begin=previous.z;
   for(let k=1;k<=28;k++){
    const next={surfaceId:f.id,x:f.x,z:begin+(end-begin)*k/28};
    const step=tryAtriumVerticalStep(previous,next,all,opts);assert(step.ok,`${f.id} ${k}: ${step.reason}`);
    const restored=recoverAtriumVerticalSave(save(f.id,next.x,next.z),all,opts);assert(restored.ok);assert.equal(restored.y,step.y);
    previous=next;if(dir===1)ascents++;else descents++;
   }
  }
  const p=save(f.id,f.x,(f.z0+f.z1)/2);
  assert(!recoverAtriumVerticalSave(p,all).ok);assert(!recoverAtriumVerticalSave(p,all,{enabled:true}).ok);
  assert(!recoverAtriumVerticalSave({...p,y:99},all,opts).ok);
  assert(!recoverAtriumVerticalSave({...p,x:NaN},all,opts).ok);
  assert(!recoverAtriumVerticalSave({...p,version:0},all,opts).ok);
  assert(!tryAtriumVerticalStep({surfaceId:f.id,x:f.x,z:f.z0},{surfaceId:f.id,x:f.x,z:f.z1},all,opts).ok);
 }
 const steps=[
  [{surfaceId:atriumSpineId(n),x:lower.x,z:north-.10},{surfaceId:lower.id,x:lower.x,z:north+.10}],
  [{surfaceId:lower.id,x:lower.x,z:south-.10},{surfaceId:landing.id,x:lower.x,z:south+.10}],
  [{surfaceId:landing.id,x:upper.x,z:south+.10},{surfaceId:upper.id,x:upper.x,z:south-.10}],
  [{surfaceId:upper.id,x:upper.x,z:north+.10},{surfaceId:atriumSpineId(n+1),x:upper.x,z:north-.10}]
 ];
 for(const [a,b] of steps){assert(tryAtriumVerticalStep(a,b,all,opts).ok);assert(tryAtriumVerticalStep(b,a,all,opts).ok);}
 // At the upper spine landing, turn across the gallery to the next flight.
 let spinePose={surfaceId:atriumSpineId(n+1),x:upper.x,z:north-.20};
 for(let k=1;k<=8;k++){const next={...spinePose,x:upper.x+(lower.x-upper.x)*k/8};assert(tryAtriumVerticalStep(spinePose,next,all,opts).ok);spinePose=next;}
 assert.equal(sampleAtriumSurface(atriumSpineId(n+1),upper.x,-56.46,.34),null);
 assert.equal(sampleAtriumSurface(landing.id,upper.x,landing.bounds.maxZ-.05,.34),null);
 // Width shared across both lanes at the intermediate landing; no teleport.
 let p={surfaceId:landing.id,x:lower.x,z:south+.30};
 for(let k=1;k<=8;k++){const q={...p,x:lower.x+(upper.x-lower.x)*k/8};assert(tryAtriumVerticalStep(p,q,all,opts).ok);p=q;}
 if(n>=6){assert(!assessAtriumTransition(atriumSpineId(n),lower.id,partial,opts).allowed);assert(!recoverAtriumVerticalSave(save(lower.id,lower.x,(north+south)/2),partial,opts).ok);}
}
const unknown=recoverAtriumVerticalSave(save('forged-floor',0,0),all,opts);assert(!unknown.ok&&unknown.x===grandStairReturn.x&&unknown.z===grandStairReturn.z&&unknown.y===2.86);
const revoked=recoverAtriumVerticalSave(save(ATRIUM_UPPER_FLIGHTS.at(-1).upper.id,12.87,-52),{...all,registration:4},opts);assert(!revoked.ok&&revoked.x===0&&revoked.z===-48.4&&revoked.y===0&&!blocked(revoked.x,revoked.z));
assert.equal(atriumSurfaceById('unknown'),null);
console.log('LOTE8_VERTICAL_NAV_GRAPH_DISABLED_DEFAULT_CANONICAL_NONCONTIGUOUS_GATES_PHYSICAL_SURFACE_SAMPLES_RESTORE_PASS',{surfaces:ATRIUM_VERTICAL_SURFACES.length,edges:ATRIUM_VERTICAL_EDGES.length,ascents,descents});
