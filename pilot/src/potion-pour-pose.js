// Short original manual pouring pose for the existing student rig.
// Rotates real shoulder/elbow/spine joints; wrist stays part of that rig.
// No translation of the player, teleport, IK physics or fake levitation.
import {Quaternion,Vector3} from "@babylonjs/core";
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const copyRotation=n=>n.rotationQuaternion?.clone()??Quaternion.FromEulerVector(n.rotation);
const worldPosition=n=>{n.computeWorldMatrix(true);return n.getAbsolutePosition().clone();};
export function quaternionFromTo(from,to){
 const a=from.normalizeToNew(),b=to.normalizeToNew(),dot=clamp(Vector3.Dot(a,b),-1,1);
 if(dot>.999999)return Quaternion.Identity();
 let axis=Vector3.Cross(a,b);if(axis.lengthSquared()<.000001)axis=Vector3.Cross(a,Math.abs(a.x)<.8?Vector3.Right():Vector3.Forward());
 axis.normalize();return Quaternion.RotationAxis(axis,Math.acos(dot));
}
function alignChildAxis(node,worldDirection,base){
 const parentMatrix=node.parent?.computeWorldMatrix(true);if(!parentMatrix)return;
 const wanted=Vector3.TransformNormal(worldDirection,parentMatrix.clone().invert()).normalize();
 const current=Vector3.Up();current.rotateByQuaternionToRef(base,current);
 node.rotationQuaternion=quaternionFromTo(current,wanted).multiply(base);
 node.computeWorldMatrix(true);
}
export function createPotionPourPose(handNode,groups={}){
 const fore=handNode?.parent,upper=fore?.parent,spine=upper?.parent;
 if(handNode?.name!=="hand.R"||fore?.name!=="forearm.R"||upper?.name!=="upper_arm.R"||spine?.name!=="spine")return null;
 let originals=null,handStart=null,valid=false;
 const restore=()=>{if(!originals)return;for(const [n,q] of originals){n.rotationQuaternion=q.clone();n.computeWorldMatrix(true);}originals=null;valid=false;groups.idle?.start(true);};
 function begin(){
  if(originals)return false;
  groups.cast?.stop();groups.walk?.stop();groups.idle?.stop();
  originals=new Map([spine,upper,fore,handNode].map(n=>[n,copyRotation(n)]));handStart=worldPosition(handNode);valid=true;return true;
 }
 function update(desired,progress){
  if(!valid||!originals)return null;const k=clamp(progress,0,1);
  // Small torso lean extends the actual wrist toward the bench; feet and
  // collider remain exactly where the player stopped.
  spine.rotationQuaternion=originals.get(spine).multiply(Quaternion.RotationAxis(Vector3.Right(),.26*k));
  spine.computeWorldMatrix(true);
  const shoulder=worldPosition(upper),elbow0=worldPosition(fore),wrist0=worldPosition(handNode),l1=Vector3.Distance(shoulder,elbow0),l2=Vector3.Distance(elbow0,wrist0);
  if(l1<.05||l2<.05)return wrist0;
  const goal=Vector3.Lerp(handStart,desired,k),delta=goal.subtract(shoulder),range=delta.length();if(range<.01)return wrist0;
  const d=delta.scale(1/range),distance=clamp(range,Math.abs(l1-l2)+.018,l1+l2-.012),wrist=shoulder.add(d.scale(distance));
  const a=(l1*l1-l2*l2+distance*distance)/(2*distance),bend=Math.sqrt(Math.max(0,l1*l1-a*a));
  // Elbow naturally points slightly downward/outward instead of bending
  // backward or allowing the wrist to detach from its forearm.
  const down=new Vector3(0,-1,0),perp=down.subtract(d.scale(Vector3.Dot(down,d)));
  if(perp.lengthSquared()<.001)perp.copyFrom(Vector3.Right().subtract(d.scale(Vector3.Dot(Vector3.Right(),d))));
  perp.normalize();const elbow=shoulder.add(d.scale(a)).add(perp.scale(bend));
  alignChildAxis(upper,elbow.subtract(shoulder),originals.get(upper));
  const elbowActual=worldPosition(fore);alignChildAxis(fore,wrist.subtract(elbowActual),originals.get(fore));
  // Restore the wrist's own joint orientation; the visible vial separately
  // rotates around its grip rather than forcing a detached prop.
  handNode.rotationQuaternion=originals.get(handNode).clone();const hand=worldPosition(handNode);
  return hand;
 }
 return {begin,update,end:restore,get active(){return valid;},status:()=>({active:valid,hand:worldPosition(handNode).asArray()})};
}
