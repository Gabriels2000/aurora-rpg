// Transient visual yielding for the actual citizen pool. The player, collider,
// authored routes, schedule, identities, contacts and save remain unchanged.
export const CITIZEN_CLEARANCE=Object.freeze({trigger:1.32,minimum:1.08,rejoin:2.15,cameraDistance:2.35,cameraColumn:.77,stepSpeed:2.4});
const {trigger,minimum,rejoin,cameraDistance,cameraColumn,stepSpeed}=CITIZEN_CLEARANCE;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const clearSegment=(a,b,blocked)=>{const n=Math.max(1,Math.ceil(dist(a,b)/.14));for(let i=0;i<=n;i++)if(blocked(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false;return true;};
export function citizenCameraConflict(point,player,camera){
 const c=camera?.position;if(!c||!Number.isFinite(c.x)||!Number.isFinite(c.z))return false;
 const cx=c.x-player.x,cz=c.z-player.z,len=Math.hypot(cx,cz),dy=Math.abs((c.y??20)-(player.y??0));
 if(len<.1||len>7||dy>4.2||dist(point,player)>cameraDistance)return false;
 const px=point.x-player.x,pz=point.z-player.z,side=Math.abs(px*cz-pz*cx)/len,along=(px*cx+pz*cz)/len;
 // The narrow near-camera column can cover either face of the avatar;
 // lateral actors remain fully visible and interactable.
 return side<cameraColumn&&along>-1.55&&along<len+.25;
}
const risk=(p,player,camera)=>dist(p,player)<trigger||citizenCameraConflict(p,player,camera);
function safeTeachingStation(origin,from,player,camera,blocked,reserved){
 // Keep the actual scheduled professor outside the body clearance but
 // inside the strict supervised interaction radius (including Herbology).
 // Verify every path and sightline; otherwise use ordinary safe yielding.
 if(dist(origin,player)>rejoin)return null;
 let best=null;
 for(const radius of [1.35,1.39])for(let j=0;j<24;j++){
  const angle=Math.atan2(origin.z-player.z,origin.x-player.x)+j*Math.PI/12;
  const p={x:player.x+Math.cos(angle)*radius,z:player.z+Math.sin(angle)*radius};
  if(risk(p,player,camera)||reserved.some(r=>dist(r,p)<.82)||blocked(p.x,p.z)||!clearSegment(player,p,blocked)||!clearSegment(origin,p,blocked)||from&&!clearSegment(from,p,blocked))continue;
  const score=dist(origin,p)+(from?dist(from,p)*.18:0)+.001*j;
  if(!best||score<best.score)best={...p,score};
 }
 return best?{x:best.x,z:best.z}:null;
}
function safeCandidate(origin,from,player,camera,blocked,reserved,teaching=false){
 if(teaching){const station=safeTeachingStation(origin,from,player,camera,blocked,reserved);if(station)return station;}
 // Deterministic bounded search only when necessary. Prefer minimum verified
 // displacement and a lateral view; do not add a pathfinding service.
 const outward=Math.atan2(origin.z-player.z,origin.x-player.x);
 let best=null;
 for(const radius of [.65,.95,1.30,1.65,2.00,2.40]){
  for(let j=0;j<12;j++){
   const angle=outward+j*Math.PI/6,p={x:origin.x+Math.cos(angle)*radius,z:origin.z+Math.sin(angle)*radius};
   if(dist(p,player)<trigger||citizenCameraConflict(p,player,camera)||reserved.some(r=>dist(r,p)<.82)||blocked(p.x,p.z))continue;
   if(!clearSegment(origin,p,blocked)||from&&dist(from,origin)>.06&&!clearSegment(from,p,blocked))continue;
   const score=radius+(from?dist(from,p)*.18:0)+.015*j+(dist(origin,player)<1.52&&dist(p,player)>1.52?.25:0);
   if(!best||score<best.score)best={...p,score};
  }
  if(best)break;
 }
 return best?{x:best.x,z:best.z}:null;
}
export function citizenClearance(state,origin,player,{blocked,camera=null,reserved=[],dt=0}={}){
 if(!origin||!player||typeof blocked!=="function")return origin;
 const previous=state.clearance,first=!previous;
 let current=previous?.position??{x:origin.x,z:origin.z},target=previous?.target??null,active=previous?.active===true;
 const originRisk=risk(origin,player,camera),teaching=state.person?.kind==="teacher"&&state.duty?.activity==="teaching";
 // Keep a safe lateral station while a player reads or approaches the NPC.
 // This prevents per-frame candidate hopping as the camera rotates.
 if(originRisk||active&&dist(origin,player)<rejoin){
  if(!target||risk(target,player,camera)||reserved.some(p=>dist(p,target)<.82)){
   target=safeCandidate(origin,first?null:current,player,camera,blocked,reserved,teaching);
  }
  if(target)active=true;else active=false;
 }else if(active){target={x:origin.x,z:origin.z};}
 if(active&&target){
  const remaining=dist(current,target),step=stepSpeed*Math.max(0,Math.min(.10,dt));
  if(first||dist(current,player)<minimum||citizenCameraConflict(current,player,camera)){
   // New/restored players are positioned before the first visual frame.
   // If an instantaneous player reposition intersects a citizen, immediately
   // move the visual actor onto its already checked local escape route.
   if(clearSegment(current,target,blocked))current={...target};
  }else if(remaining<=Math.max(.015,step)){
   if(clearSegment(current,target,blocked))current={...target};
  }else if(step>0){
   const p={x:current.x+(target.x-current.x)*step/remaining,z:current.z+(target.z-current.z)*step/remaining};
   if(clearSegment(current,p,blocked))current=p;
  }
  if(!originRisk&&dist(origin,player)>=rejoin&&dist(current,origin)<.02){active=false;target=null;current={x:origin.x,z:origin.z};}
 }else current={x:origin.x,z:origin.z};
 // If a constrained route cannot be shifted safely, retain the authored
 // pose rather than hide the citizen, teleport through scenery or alter saves.
 state.clearance={active,target,position:current};
 if(!active)return origin;
 const shifted=dist(current,origin)>.02,walking=previous&&dist(current,previous.position)>.008&&!first;
 const yaw=walking?Math.atan2(current.x-previous.position.x,current.z-previous.position.z):origin.yaw;
 return {...origin,x:current.x,z:current.z,yaw,distance:dist(current,player),moving:walking,gait:walking?Math.min(.65,(origin.gait??0)*.65+.35):0,
  stride:walking?(origin.stride??0)+dist(current,previous.position)*6:origin.stride,clearance:shifted?"yielded":"returning"};
}
