// Original, procedural static rest poses for the existing articulated Aurora
// student. No new rig, animation asset, light, physics or saved posture state.
import {Quaternion,Vector3} from "@babylonjs/core";
const freeze=Object.freeze;
export const residencePoseTargets=freeze({
  chair:freeze({kind:"sit",x:5,z:1.72,y:.54,yaw:0,label:"Cadeira de estudos"}),
  bench:freeze({kind:"sit",x:-4.7,z:15.30,y:.635,yaw:Math.PI,label:"Banco da saleta"}),
  bed:freeze({kind:"lie",x:-5.75,z:-5.85,y:.765,yaw:0,label:"Cama de acolhimento"}),
});
export function residencePoseTarget(actorId,wing){
  if(actorId==="residence-chair")return residencePoseTargets.chair;
  if(actorId==="residence-bench")return residencePoseTargets.bench;
  if(actorId==="residence-rest")return residencePoseTargets.bed;
  if(actorId==="residence-private-rest"&&["feminina","masculina"].includes(wing))
    return freeze({kind:"lie",x:(wing==="feminina"?-1:1)*14.3,z:-.98,y:.765,yaw:0,label:"Cama individual · 1º ano"});
  return null;
}
// Validate the actual live actor + distance and resident permission before
// acting. Never accept arbitrary coordinates from UI or saved data.
export function canStartResidencePose({actor,target,position,authorized,ownHouse,wing,blocked}={}){
  if(!authorized||!actor||!target||!position||typeof blocked!=="function")return false;
  const canonical=residencePoseTarget(actor.id,wing);
  if(!canonical||["kind","x","y","z","yaw"].some(key=>canonical[key]!==target[key]))return false;
  if(target.kind==="lie"&&!ownHouse)return false;
  if(actor.id==="residence-private-rest"&&!["feminina","masculina"].includes(wing))return false;
  return Number.isFinite(position.x)&&Number.isFinite(position.z)&&!blocked(position.x,position.z)&&
    Math.hypot(position.x-actor.x,position.z-actor.z)<=(actor.radius??0)+.15;
}
const jointNames=["root","pelvis","spine","neck","head","upper_arm.L","upper_arm.R","forearm.L","forearm.R","hand.L","hand.R","thigh.L","thigh.R","shin.L","shin.R","foot.L","foot.R","coat_skirt.front","coat_skirt.back","coat_skirt.L","coat_skirt.R"];
const cloneTransform=node=>({position:node.position.clone(),rotation:node.rotation.clone(),quaternion:node.rotationQuaternion?.clone()??null});
function restore(node,t){node.position.copyFrom(t.position);node.rotation.copyFrom(t.rotation);node.rotationQuaternion=t.quaternion?.clone()??null;node.computeWorldMatrix(true);}
const axis=Vector3.Right();
export function createResidencePoseRig({root,player,nodes,groups}){
  const joints=new Map(jointNames.map(name=>[name,nodes.find(n=>n.name===name)]).filter(([,n])=>n));
  const required=["pelvis","spine","head","thigh.L","thigh.R","shin.L","shin.R","foot.L","foot.R"];
  if(required.some(n=>!joints.has(n)))return null;
  const rest=new Map([...joints].map(([n,node])=>[n,cloneTransform(node)]));
  let active=null,original=null;
  function resetJoints(){for(const [n,node] of joints)restore(node,rest.get(n));}
  function bend(name,radians){
    const node=joints.get(name),base=rest.get(name);if(!node||!base)return;
    const rotation=base.quaternion?.clone()??Quaternion.FromEulerVector(base.rotation);
    node.rotationQuaternion=rotation.multiply(Quaternion.RotationAxis(axis,radians));
    node.computeWorldMatrix(true);
  }
  function localDelta(dx,dy,dz){
    const yaw=player.rotation.y,c=Math.cos(yaw),s=Math.sin(yaw);
    return new Vector3(c*dx-s*dz,dy,s*dx+c*dz);
  }
  function updateWorld(){root.computeWorldMatrix(true);for(const node of joints.values())node.computeWorldMatrix(true);}
  function positionPelvis(x,y,z){
    updateWorld();const p=joints.get("pelvis").getAbsolutePosition();
    root.position.addInPlace(localDelta(x-p.x,y-p.y,z-p.z));updateWorld();
  }
  function begin(target){
    if(active||!target||!["sit","lie"].includes(target.kind))return false;
    original=cloneTransform(root);
    // Stop cast first: an end callback may start idle. Idle is stopped last.
    groups.cast?.stop();groups.walk?.stop();groups.idle?.stop();
    resetJoints();
    root.rotationQuaternion=Quaternion.RotationYawPitchRoll(target.yaw-player.rotation.y,target.kind==="lie"?-Math.PI/2:0,0);
    root.position.copyFrom(original.position);
    if(target.kind==="sit"){
      for(const side of ["L","R"]){bend("thigh."+side,-Math.PI/2);bend("shin."+side,Math.PI/2);}
      bend("coat_skirt.front",-Math.PI/2);bend("coat_skirt.back",-.25);
      bend("coat_skirt.L",-.65);bend("coat_skirt.R",-.65);
      // Hips sit above the cushion; the logical collider remains at approach.
      positionPelvis(target.x,target.y+.12,target.z);
    }else{
      // Head points toward the headboard (-Z); face points upward, on mattress.
      positionPelvis(target.x,target.y+.19,target.z+.20);
    }
    active=freeze({...target});return true;
  }
  function end(){
    if(!active)return false;
    resetJoints();restore(root,original);active=null;original=null;
    groups.idle?.start(true);return true;
  }
  const point=name=>{const node=joints.get(name);if(!node)return null;const v=node.getAbsolutePosition();return{x:v.x,y:v.y,z:v.z};};
  return {begin,end,get active(){return active;},status(){return{active:active?{...active}:null,pelvis:point("pelvis"),head:point("head"),thighL:point("thigh.L"),shinL:point("shin.L"),footL:point("foot.L"),root:{x:root.position.x,y:root.position.y,z:root.position.z}};}};
}
