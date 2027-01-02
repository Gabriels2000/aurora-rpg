import assert from 'node:assert/strict';
import {GRAND_STAIR as S,grandStairHeight,grandStairLandingAvailable,grandStairReturn,staircaseLandings} from './src/grand-staircase.js';
import {blocked,stops,plan} from './src/reception.js';
import {canAccessAcademicSector} from './src/academic-sectors.js';
for(const cx of S.centers){
 let prior=0;
 for(let z=-48.4;z>=-55.6;z-=.03){
  assert(!blocked(cx,z),'walkable stair center '+cx+','+z);
  const h=grandStairHeight(cx,z);assert(h>=prior-1e-9&&h<=S.landingHeight+1e-9);assert(h-prior<=.03*S.rise/S.run+1e-9);prior=h;
  if(z<S.front-.4){for(const dx of [-2.37,2.37])assert(blocked(cx+dx,z),'physical rail');}
 }
 for(let i=0;i<S.steps;i++)assert(Math.abs(grandStairHeight(cx,S.start-i*S.run)-(i+1)*S.rise)<1e-8);
 assert.equal(grandStairHeight(cx,S.landingZ),S.landingHeight);
 assert.equal(grandStairHeight(cx,-48.5),0);assert.equal(grandStairHeight(cx+3,-54),0);
 const a=staircaseLandings.find(a=>a.x===cx);assert(stops.includes(a)&&plan.anchors[a.id]===a);
 assert(grandStairLandingAvailable(a,cx,S.landingZ));
 assert(!grandStairLandingAvailable(a,cx,-52));assert(!grandStairLandingAvailable(a,cx+2,S.landingZ));
}
assert(!blocked(grandStairReturn.x,grandStairReturn.z));assert.equal(grandStairHeight(grandStairReturn.x,grandStairReturn.z),2.86);
const state={questStep:6,registration:5,spellUnlocked:true,selectedHouse:"Aurora",prepared:true,litLanterns:["lantern1","lantern2","lantern3"]};
assert(canAccessAcademicSector('academic-floor-2',state));assert(!canAccessAcademicSector('academic-floor-2',{...state,registration:4}));
assert(!canAccessAcademicSector('academic-floor-3',state));
console.log('GRAND_STAIR_PHYSICAL_TREADS_RAILS_LANDINGS_PERMISSIONS_PASS');
