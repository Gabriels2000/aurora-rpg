import assert from "node:assert/strict";
import {residencePoseTarget,canStartResidencePose} from "./src/residence-pose.js";
import {houseResidences,residencePlan,residenceBlocked,residenceInteractions} from "./src/house-residence.js";
for(const h of houseResidences)for(const wing of [null,"feminina","masculina"]){
 const actors=residenceInteractions(h.id,wing),blocked=(x,z)=>residenceBlocked(h.id,x,z,wing);
 for(const actor of actors.filter(a=>residencePoseTarget(a.id,wing))){
  const target=residencePoseTarget(actor.id,wing),base={actor,target,position:{x:actor.x,z:actor.z},authorized:true,ownHouse:true,wing,blocked};
  assert(canStartResidencePose(base));assert(!canStartResidencePose({...base,authorized:false}));
  assert(!canStartResidencePose({...base,target:{...target,x:target.x+2}}));
  assert(!canStartResidencePose({...base,position:{x:actor.x+5,z:actor.z+5}}));
  if(target.kind==="lie")assert(!canStartResidencePose({...base,ownHouse:false}));
  const plan=residencePlan(h.id,wing);assert(plan&&blocked(target.x,target.z),"furniture collision must remain intact");
 }
 if(!wing)assert.equal(residencePoseTarget("residence-private-rest",wing),null);
}
console.log("RESIDENCE_POSE_PERMISSION_CANONICAL_TARGET_AND_COLLISION_PASS");
