import {ATRIUM_NEAR_PROFILE,atriumNearPivot,atriumGroundCameraPointAllowed} from "./lote8-atrium-near.js";
// Single-camera, opt-in exploration perspective. No meshes, extra camera,
// render-target, scene mutations, permission bypass or additional lighting.
export const CAMERA_MODE=Object.freeze({CLASSIC:"classic",NEAR:"near"});
export const NEAR_CAMERA=Object.freeze({radius:4.10,minRadius:1.35,maxRadius:4.80,defaultBeta:1.26,minBeta:.78,maxBeta:1.76,fov:55*Math.PI/180,pivot:1.20,transition:.48,sample:.14,recovery:4.8});
// The sanctuary has its own flat lower chamber and monumental canopy.
export const SANCTUARY_NEAR_PROFILE=Object.freeze({id:'sanctuary-lower',minBeta:1.03,maxBeta:2.32,pivot:1.2,raisedPivot:3.05,raiseFrom:1.43});
export const CAMERA_PREF_KEY="aurora-camera-preferences-v1";
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const finite=(n,f)=>Number.isFinite(n)?n:f;
const angleDelta=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const smooth=(t)=>t*t*(3-2*t);
const lerp=(a,b,t)=>a+(b-a)*t;
const point=p=>({x:p.x,y:p.y,z:p.z});
const positionFinite=p=>!!p&&[p.x,p.y,p.z].every(Number.isFinite);
export function cameraPreferences(value={}){
 return {version:1,mode:value?.mode===CAMERA_MODE.NEAR?CAMERA_MODE.NEAR:CAMERA_MODE.CLASSIC,sensitivity:clamp(finite(value?.sensitivity,1),.65,1.7)};
}
export function readCameraPreferences(storage){try{return cameraPreferences(JSON.parse(storage?.getItem(CAMERA_PREF_KEY)??"{}"));}catch{return cameraPreferences();}}
export function writeCameraPreferences(storage,value){try{storage?.setItem(CAMERA_PREF_KEY,JSON.stringify(cameraPreferences(value)));return !!storage;}catch{return false;}}
export function nearCameraZone(room,p,plan){
 // All loaded sectors may use the same camera. Geometry and permissions are
 // authoritative; unavailable plans and sealed rooms remain ineligible.
 if(typeof room!=="string"||!positionFinite(p)||!plan)return false;
 const contains=(r)=>[r?.minX,r?.maxX,r?.minZ,r?.maxZ].every(Number.isFinite)&&p.x>=r.minX&&p.x<=r.maxX&&p.z>=r.minZ&&p.z<=r.maxZ;
 if(plan.rooms?.some(r=>r.locked===true&&contains(r)))return false;
 // Terceira pessoa em todo lugar jogável: walkable ou bounds do setor
 // (pátio/jardim nem sempre expõem walkable ao controlador).
 return (plan.walkable??[]).some(contains)||contains(plan.bounds);
}
export function nearMovementBasis(alpha){
 // ArcRotateCamera stands on (+cos alpha,+sin alpha) in X/Z.
 const forward={x:-Math.cos(alpha),z:-Math.sin(alpha)};
 return {forward,right:{x:forward.z,z:-forward.x}};
}
export function behindPlayerYaw(yaw){return -Math.PI/2-finite(yaw,0);}
const pivotAt=(beta,profile)=>profile===ATRIUM_NEAR_PROFILE?atriumNearPivot(beta):profile===SANCTUARY_NEAR_PROFILE?lerp(profile.pivot,profile.raisedPivot,clamp((beta-profile.raiseFrom)/(profile.maxBeta-profile.raiseFrom),0,1)):NEAR_CAMERA.pivot;
export function nearPose(player,alpha,beta,radius,profile=null){
 const target={x:player.x,y:player.y+pivotAt(beta,profile),z:player.z};
 const h=Math.sin(beta)*radius;
 return {target,position:{x:target.x+Math.cos(alpha)*h,y:target.y+Math.cos(beta)*radius,z:target.z+Math.sin(alpha)*h}};
}
export function safeNearRadius(player,alpha,beta,desired,isBlocked,profile=null){
 // Deterministic bounded sweep against the *actual movement plan* supplied
 // by the sector, not the merged rendering geometry or every leaf. Conservative
 // 2D obstacle silhouettes prevent the camera seeing through a closed wall.
 // Minimum radius rejection is safe fallback, never a first-person view.
 if(!positionFinite(player)||typeof isBlocked!=="function")return 0;
 const length=clamp(finite(desired,NEAR_CAMERA.radius),0,NEAR_CAMERA.maxRadius),horizontal=Math.max(.35,Math.sin(beta));
 const step=NEAR_CAMERA.sample/horizontal,px=-Math.sin(alpha),pz=Math.cos(alpha);
 // Lateral probes: decor beside the boom (trunk, pillar, shelf edge) must
 // pull the camera in before it fills the frame, not only decor dead-centre.
 // Clearance ramps in with distance so standing next to a wall is not fatal.
 const probe=(x,z,y)=>isBlocked(x,z,y)||(profile===ATRIUM_NEAR_PROFILE&&!atriumGroundCameraPointAllowed(x,y,z));
 let allowed=length;
 for(let i=step;i<=length+step;i+=step){
  const d=Math.min(i,length),x=player.x+Math.cos(alpha)*d*horizontal,z=player.z+Math.sin(alpha)*d*horizontal;
  const y=player.y+pivotAt(beta,profile)+Math.cos(beta)*d,clear=.17*clamp((d-.55)/1.1,0,1);
  if(probe(x,z,y)||(clear>0&&(probe(x+px*clear,z+pz*clear,y)||probe(x-px*clear,z-pz*clear,y)))){allowed=Math.max(0,d-step-.16);break;}
  if(d===length)break;
 }
 return allowed;
}
export function chooseSafeNearPose(player,alpha,beta,desired,isBlocked,profile=null){
 // Score every candidate: a near offset at full radius beats a far swing
 // that only just clears the minimum. First-fit used to snap sideways.
 let best=null;
 for(const offset of [0,Math.PI/12,-Math.PI/12,Math.PI/6,-Math.PI/6,Math.PI/4,-Math.PI/4,Math.PI/3,-Math.PI/3,Math.PI/2,-Math.PI/2,2*Math.PI/3,-2*Math.PI/3,Math.PI]){
  const a=alpha+offset,radius=safeNearRadius(player,a,beta,desired,isBlocked,profile);
  if(radius<NEAR_CAMERA.minRadius)continue;
  if(offset===0&&radius>=desired-.01)return {alpha:a,radius};
  const score=radius-.55*Math.abs(offset);
  if(!best||score>best.score)best={alpha:a,radius,score};
 }
 return best?{alpha:best.alpha,radius:best.radius}:null;
}
export function makeLote8Camera({camera,getPlayer,getZone,isBlocked,getRoom,storage,getNearProfile=()=>null,onClassicProjection=()=>{},clearInput=()=>{},reducedMotion=()=>false,onChange=()=>{},allow=()=>true,recoverObstructed=false}){
 let prefs=readCameraPreferences(storage),mode=CAMERA_MODE.CLASSIC,saved=null,transition=null,reason="default-classic",nearAlpha=0,nearBeta=NEAR_CAMERA.defaultBeta,zoom=1,distance=NEAR_CAMERA.radius,requestedRadius=NEAR_CAMERA.radius,lastRoom=null,owner="classic",suspended=false,initialPreferencePending=prefs.mode===CAMERA_MODE.NEAR,retryDelay=0;
 let nearProfile=null,pitchMin=NEAR_CAMERA.minBeta,pitchMax=NEAR_CAMERA.maxBeta;
 // Third-person follow: latched behind-heading (see trackFollow), manual-look
 // grace, and a bounded occlusion sidestep offset. All reset on mode change.
 let lastPos=null,moveTime=0,stillTime=1,heading=null,stableTime=0,pendingLatch=0,followTarget=null,followCooldown=0,manualHold=0,occlusionOffset=0,occlusionTarget=0,occlusionTimer=0;
 const resetFollow=(p=null)=>{lastPos=p?{x:p.x,z:p.z}:null;moveTime=0;stillTime=1;heading=null;stableTime=0;pendingLatch=0;followTarget=null;followCooldown=0;manualHold=0;occlusionOffset=0;occlusionTarget=0;occlusionTimer=0;};
 const profileFor=p=>{const profile=getNearProfile(getRoom(),p);return profile===ATRIUM_NEAR_PROFILE||profile===SANCTUARY_NEAR_PROFILE?profile:null;};
 function syncProfile(p){const next=profileFor(p);if(next===nearProfile)return;nearProfile=next;pitchMin=next?.minBeta??NEAR_CAMERA.minBeta;pitchMax=next?.maxBeta??NEAR_CAMERA.maxBeta;nearBeta=clamp(nearBeta,pitchMin,pitchMax);camera.lowerBetaLimit=pitchMin;camera.upperBetaLimit=pitchMax;announce();}
 const canUse=()=>{try{return positionFinite(getPlayer())&&getZone(getRoom(),getPlayer())===true;}catch{return false;}};
 const remember=(next)=>{prefs=cameraPreferences({...prefs,mode:next});writeCameraPreferences(storage,prefs);};
 const announce=()=>onChange(snapshot());
 function snapshot(){return {mode,preferredMode:prefs.mode,owner,transition:transition?.kind??null,progress:transition?.elapsed??null,reason,available:canUse(),lookUpAvailable:nearProfile===ATRIUM_NEAR_PROFILE||nearProfile===SANCTUARY_NEAR_PROFILE,profile:nearProfile?.id??null,pitchLimits:{min:pitchMin,max:pitchMax},sensitivity:prefs.sensitivity,zoom,alpha:camera.alpha,beta:camera.beta,radius:camera.radius,requestedRadius,collisionLimited:distance+0.06<requestedRadius,following:followTarget!==null,occlusionOffset,savedPose:saved?{alpha:saved.alpha,beta:saved.beta,radius:saved.radius,target:{...saved.target}}:null,target:point(camera.target)};}
 function restoreClassic(why="manual",persist=false){
  if(saved){
   camera.mode=saved.projection;camera.alpha=saved.alpha;camera.beta=saved.beta;camera.radius=saved.radius;camera.fov=saved.fov;camera.minZ=saved.minZ;
   camera.lowerBetaLimit=saved.lowerBetaLimit;camera.upperBetaLimit=saved.upperBetaLimit;const p=getPlayer();if(positionFinite(p))camera.target.set(p.x,p.y+2.25,p.z);else camera.target.set(saved.target.x,saved.target.y,saved.target.z);
  }
  camera.inertialAlphaOffset=0;camera.inertialBetaOffset=0;camera.inertialRadiusOffset=0;
  transition=null;mode=CAMERA_MODE.CLASSIC;saved=null;resetFollow();nearProfile=null;pitchMin=NEAR_CAMERA.minBeta;pitchMax=NEAR_CAMERA.maxBeta;owner="classic";reason=why;clearInput();if(persist){remember(mode);initialPreferencePending=false;}else if(prefs.mode===CAMERA_MODE.NEAR){initialPreferencePending=true;retryDelay=.5;}onClassicProjection();announce();
 }
 function enter({persist=true,pref=false}={}){
  if(mode===CAMERA_MODE.NEAR)return true;
  if(!allow()||!canUse()){reason="zone-unavailable";announce();return false;}
  const p=getPlayer(),profile=profileFor(p),beta=restingBeta();let alpha=behindPlayerYaw(p.yaw),radius=safeNearRadius(p,alpha,beta,NEAR_CAMERA.radius,isBlocked,profile);
  if(recoverObstructed&&radius<NEAR_CAMERA.minRadius){const fallback=chooseSafeNearPose(p,alpha,beta,NEAR_CAMERA.radius,isBlocked,profile);if(fallback){alpha=fallback.alpha;radius=fallback.radius;}}
  if(radius<NEAR_CAMERA.minRadius){reason="blocked-no-safe-near-pose";announce();return false;}
  saved={projection:camera.mode,alpha:camera.alpha,beta:camera.beta,radius:camera.radius,fov:camera.fov,minZ:camera.minZ,lowerBetaLimit:camera.lowerBetaLimit,upperBetaLimit:camera.upperBetaLimit,target:point(camera.target),half:camera.orthoTop,aspect:Math.abs(camera.orthoRight/Math.max(.001,camera.orthoTop))||1};
  resetFollow(p);nearProfile=profile;pitchMin=profile?.minBeta??NEAR_CAMERA.minBeta;pitchMax=profile?.maxBeta??NEAR_CAMERA.maxBeta;nearAlpha=alpha;nearBeta=beta;zoom=1;distance=radius;requestedRadius=NEAR_CAMERA.radius;lastRoom=getRoom();initialPreferencePending=false;mode=CAMERA_MODE.NEAR;owner="exploration";reason=pref?"saved-preference":"manual";clearInput();if(persist)remember(mode);
  camera.lowerBetaLimit=pitchMin;camera.upperBetaLimit=pitchMax;camera.inertialAlphaOffset=0;camera.inertialBetaOffset=0;camera.inertialRadiusOffset=0;camera.minZ=.12;
  transition=reducedMotion()?null:{kind:"enter",elapsed:0,alpha:saved.alpha,beta:clamp(saved.beta,pitchMin,pitchMax),half:saved.half};
  if(!transition)applyNear(p,0);announce();return true;
 }
 function toggle(){
  if(mode!==CAMERA_MODE.NEAR){initialPreferencePending=false;return enter();}
  if(reducedMotion()||transition){restoreClassic("manual",true);return true;}
  remember(CAMERA_MODE.CLASSIC);clearInput();
  transition={kind:"exit",elapsed:0,alpha:camera.alpha,beta:camera.beta,half:saved.half};
  nearAlpha=saved.alpha;nearBeta=clamp(saved.beta,pitchMin,pitchMax);reason="manual";announce();return true;
 }
 function look(dx,dy){
  if(mode!==CAMERA_MODE.NEAR||transition||suspended||!allow())return false;
  manualHold=2.4;followTarget=null;pendingLatch=0;occlusionTarget=0;
  nearAlpha-=clamp(finite(dx,0),-160,160)*.0055*prefs.sensitivity;
  nearBeta=clamp(nearBeta+clamp(finite(dy,0),-160,160)*.0038*prefs.sensitivity,pitchMin,pitchMax);return true;
 }
 function lookUp(){if(mode!==CAMERA_MODE.NEAR||transition||suspended||!allow()||nearProfile!==ATRIUM_NEAR_PROFILE&&nearProfile!==SANCTUARY_NEAR_PROFILE)return false;nearBeta=pitchMax;reason="architecture-look-up";announce();return true;}
 function restingBeta(){
  const room=getRoom();
  return room==="hall"?1.52:room==="sanctuary-springs"||room?.startsWith("academic-")?1.42:NEAR_CAMERA.defaultBeta;
 }
 function setZoom(v){zoom=clamp(finite(v,1),.72,1.45);requestedRadius=clamp(NEAR_CAMERA.radius/Math.pow(zoom,1.35),2.48,NEAR_CAMERA.maxRadius);}
 function recenter(){if(mode===CAMERA_MODE.NEAR){nearAlpha=behindPlayerYaw(getPlayer()?.yaw);nearBeta=restingBeta();setZoom(1);manualHold=0;followTarget=null;pendingLatch=0;occlusionTarget=0;return true;}return false;}
 function setSensitivity(v){prefs=cameraPreferences({...prefs,sensitivity:v});writeCameraPreferences(storage,prefs);announce();}
 function trackFollow(p,dt){
  // Swing behind the player when they walk off in a new direction instead of
  // staying fixed on a compass point. The target heading is LATCHED in world
  // space: movement input is camera-relative, so chasing the live heading
  // would rotate the basis, rotate the heading, and spiral forever while a
  // key is held. A latch is taken on start-of-move / abrupt turn, or when
  // walking steadily side-on; walking straight at the camera never re-latches
  // (that input means "toward camera" for as long as it is held).
  manualHold=Math.max(0,manualHold-dt);followCooldown=Math.max(0,followCooldown-dt);pendingLatch=Math.max(0,pendingLatch-dt);
  if(followTarget!==null&&manualHold<=0){
   const err=angleDelta(nearAlpha,followTarget),step=clamp(err*(1-Math.exp(-3.2*dt)),-1.85*dt,1.85*dt);
   nearAlpha+=step;
   if(Math.abs(angleDelta(nearAlpha,followTarget))<.03){followTarget=null;followCooldown=1;}
  }
  if(!lastPos){lastPos={x:p.x,z:p.z};return;}
  const dx=p.x-lastPos.x,dz=p.z-lastPos.z;lastPos={x:p.x,z:p.z};
  const dist=Math.hypot(dx,dz);
  if(dist>.5){moveTime=0;heading=null;stableTime=0;pendingLatch=0;followTarget=null;return;} // teleport/room snap
  const speed=dt>0?dist/dt:0;
  if(speed<=.75){stillTime+=dt;stableTime=0;if(stillTime>.25)moveTime=0;return;}
  const raw=Math.atan2(dz,dx),wasStill=stillTime>.18;
  if(heading!==null&&moveTime>.25&&Math.abs(angleDelta(heading,raw))>.85)pendingLatch=.5; // abrupt turn
  stableTime=heading!==null&&Math.abs(angleDelta(heading,raw))<.35*dt?stableTime+dt:0;
  heading=heading===null?raw:heading+angleDelta(heading,raw)*(1-Math.exp(-10*dt));
  if(wasStill)pendingLatch=.5;
  moveTime+=dt;stillTime=0;
  if(reducedMotion()||manualHold>0||nearBeta>1.9||moveTime<.12)return;
  const behind=raw+Math.PI,err=Math.abs(angleDelta(nearAlpha+occlusionOffset,behind));
  if(err<=.2){pendingLatch=0;return;}
  // Wait for the smoothed heading to settle near the raw travel direction
  // before latching, or the swing targets a half-turned heading and has to
  // swing again. Expiry still latches (wall-sliding flips raw heading).
  const settled=Math.abs(angleDelta(heading,raw))<.25;
  if((pendingLatch>0&&(settled||pendingLatch<.15))||(followTarget===null&&followCooldown<=0&&stableTime>.45&&err>1&&err<1.77)){
   followTarget=behind;pendingLatch=0;occlusionTarget=0;
  }
 }
 function probeOcclusion(p,b,safe,dt){
  // Decor occluding the boom: sidestep a bounded amount toward the side with
  // real clearance instead of only pulling in close behind it. Probed on a
  // timer (each probe is a full sweep); offset eases back when centre clears.
  occlusionTimer-=dt;
  if(occlusionTimer<=0){
   occlusionTimer=.15;
   const centre=occlusionOffset===0?safe:safeNearRadius(p,nearAlpha,b,requestedRadius,isBlocked,nearProfile);
   if(manualHold>0||nearProfile===ATRIUM_NEAR_PROFILE||centre>=requestedRadius-.55)occlusionTarget=0;
   else{
    let best=centre,target=0;
    for(const off of [.28,-.28,.55,-.55]){const r=safeNearRadius(p,nearAlpha+off,b,requestedRadius,isBlocked,nearProfile);if(r>best+.45){best=r;target=off;}}
    occlusionTarget=target;
   }
  }
  occlusionOffset+=clamp(occlusionTarget-occlusionOffset,-.4*dt,.4*dt);
 }
 function applyNear(p,dt){
  const t=transition?clamp(transition.elapsed/NEAR_CAMERA.transition,0,1):1,blend=smooth(t);
  const goalAlpha=nearAlpha+(transition?0:occlusionOffset);
  const alpha=transition?transition.alpha+angleDelta(transition.alpha,nearAlpha)*blend:camera.alpha+angleDelta(camera.alpha,goalAlpha)*(1-Math.exp(-12*dt));
  const beta=transition?lerp(transition.beta,nearBeta,blend):lerp(camera.beta,nearBeta,1-Math.exp(-12*dt));
  let a=transition?alpha:dt===0?goalAlpha:alpha;const b=transition?beta:dt===0?nearBeta:beta;
  let safe=safeNearRadius(p,a,b,requestedRadius,isBlocked,nearProfile);
  let recovered=false;
  if(recoverObstructed&&safe<NEAR_CAMERA.minRadius){
   const fallback=chooseSafeNearPose(p,nearAlpha,b,requestedRadius,isBlocked,nearProfile);
   if(fallback){
    nearAlpha=fallback.alpha;recovered=true;followTarget=null;occlusionOffset=0;occlusionTarget=0;reason="collision-reposition";
    // Ease around to the safe side pulled-in rather than snapping, unless
    // the current boom is so obstructed that easing would clip decor.
    if(safe<NEAR_CAMERA.minRadius*.72){a=nearAlpha;safe=fallback.radius;}
   }
  }
  if(safe<NEAR_CAMERA.minRadius&&!(recovered&&safe>=NEAR_CAMERA.minRadius*.72)){restoreClassic("blocked-no-safe-near-pose");return false;}
  if(!transition&&dt>0)probeOcclusion(p,b,safe,dt);
  // Immediate inward collision correction; outward recovery biased slow.
  distance=safe<distance?safe:lerp(distance,safe,1-Math.exp(-NEAR_CAMERA.recovery*dt));
  camera.alpha=a;camera.beta=b;camera.radius=distance;
  const pose=nearPose(p,a,b,distance,nearProfile);camera.target.set(pose.target.x,pose.target.y,pose.target.z);// Preserve vertical context as the collision sweep retracts the boom.
  const aspect=Math.abs(camera.getEngine?.().getAspectRatio?.(camera)||saved.aspect);
  // Framing: tighter vertical span than before (player fills more of frame,
  // less edge distortion), widened in portrait so horizontal context survives.
  // Distinguish intentional zoom from collision retraction. A constant
  // span would undo the pinch by widening the field of view.
  const span=(2.72+.5*clamp(1-aspect,0,1)-.12*clamp(aspect-1.7,0,1))/Math.sqrt(zoom);
  const framing=clamp(2*Math.atan(span/distance),NEAR_CAMERA.fov,1.54);
  const goalFov=nearProfile===ATRIUM_NEAR_PROFILE||nearProfile===SANCTUARY_NEAR_PROFILE?lerp(framing,Math.max(framing,1.18),clamp((b-1.43)/.89,0,1)):framing;
  camera.fov=transition||dt===0?goalFov:lerp(camera.fov,goalFov,1-Math.exp(-8*dt));
  const entering=transition?.kind==="enter",exiting=transition?.kind==="exit";
  if((entering&&t<.55)||(exiting&&t>=.45)){
   camera.mode=1;const matched=distance*Math.tan(camera.fov/2);
   const half=entering?lerp(transition.half,matched,smooth(t/.55)):lerp(matched,transition.half,smooth((t-.45)/.55));
   camera.orthoTop=half;camera.orthoBottom=-half;camera.orthoRight=half*aspect;camera.orthoLeft=-camera.orthoRight;
  }else camera.mode=0;
  if(transition&&t>=1){if(exiting){restoreClassic("manual",true);return false;}transition=null;announce();}
  return true;
 }
 function update(dt){
  if(initialPreferencePending){retryDelay=Math.max(0,retryDelay-clamp(finite(dt,0),0,.1));if(retryDelay===0&&allow()&&canUse()){retryDelay=.5;enter({persist:false,pref:true});}}
  if(mode!==CAMERA_MODE.NEAR)return false;
  const p=getPlayer();
  if(!canUse()||getRoom()!==lastRoom){restoreClassic("zone-fallback");return false;}
  if(suspended){owner="paused";return true;}
  if(!allow()){owner="paused";return true;}
  owner="exploration";
  if(!transition)syncProfile(p);
  const elapsed=clamp(finite(dt,0),0,.05);
  if(transition)transition.elapsed+=elapsed;else trackFollow(p,elapsed);
  return applyNear(p,elapsed);
 }
 function suspend(value=true){suspended=!!value;if(suspended){owner=mode===CAMERA_MODE.NEAR?"paused":"classic";clearInput();}else owner=mode===CAMERA_MODE.NEAR?"exploration":"classic";announce();}
 function relinquish(why="external-camera"){if(mode===CAMERA_MODE.NEAR)restoreClassic(why);}
 return {toggle,enter,update,look,lookUp,setZoom,recenter,setSensitivity,snapshot,suspend,relinquish,restoreClassic,get near(){return mode===CAMERA_MODE.NEAR;},get transitionBusy(){return !!transition;},get ownsProjection(){return mode===CAMERA_MODE.NEAR;},get basis(){return mode===CAMERA_MODE.NEAR?nearMovementBasis(camera.alpha):null;}};
}
