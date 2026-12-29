import assert from "node:assert/strict";
import {houseResidences,residencePlan,residenceBlocked,residenceLocation} from "./src/house-residence.js";
import {commonAnnex,dormAnnex} from "./src/residence-annexes.js";
import {privateResidenceWingPlan} from "./src/residence-wings.js";
import {validatePortableJourney} from "./src/journey.js";
const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};
const step=.25,key=(x,z)=>x+","+z;
assert(commonAnnex.areaM2>140&&dormAnnex.areaM2>140);
for(const h of houseResidences)for(const w of [null,"feminina","masculina"]){
 const p=residencePlan(h.id,w),a=[commonAnnex,dormAnnex,...(w?[privateResidenceWingPlan(w).annex]:[])];
 const seed={version:1,questStep:6,registration:5,selectedHouse:h.name.replace("Casa ",""),spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:1,actionBlockIndex:2,housingWing:w};
 const pack=(x,z,story=seed)=>({format:"Aurora.1",records:[{version:1,room:h.sector,x,z},story,wallet,{version:1,hp:100,maxHp:100},null]});
 // New coordinates retain the existing save shape and still obey wing access.
 for(const part of a){
  assert(!residenceBlocked(h.id,part.anchor.x,part.anchor.z,w));
  assert.deepEqual(validatePortableJourney(pack(part.anchor.x,part.anchor.z)),pack(part.anchor.x,part.anchor.z));
  for(const f of part.furnishings)assert(residenceBlocked(h.id,f.x,f.z,w),"new furniture must block");
 }
 for(const [side,wing] of [[-1,"feminina"],[1,"masculina"]])if(w!==wing){
  assert(residenceBlocked(h.id,side*31,3.15,w));
  assert.throws(()=>validatePortableJourney(pack(side*31,3.15)),/incompatível/);
 }
 assert(residenceBlocked(h.id,0,9,w));assert(residenceBlocked(h.id,0,-12.7,w));
 const q=[[0,30]],seen=new Set([key(0,30)]);
 for(let i=0;i<q.length;i++){const [x,z]=q[i];for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,nz=z+dz,k=key(nx,nz);if(!seen.has(k)&&!residenceBlocked(h.id,nx*step,nz*step,w)){seen.add(k);q.push([nx,nz]);}}}
 for(const anchor of Object.values(p.anchors))assert(seen.has(key(Math.round(anchor.x/step),Math.round(anchor.z/step))),`unreachable ${h.id} ${w} ${anchor.id}`);
 for(const part of a)assert(residenceLocation(h.id,part.anchor.x,part.anchor.z,w));
 console.log("RESIDENCE_ANNEX_REACHABLE_AND_PORTABLE",h.id,w,seen.size);
}
console.log("RESIDENCE_ANNEX_ROUTES_ALL_HOUSES_AND_WINGS_PASS");
