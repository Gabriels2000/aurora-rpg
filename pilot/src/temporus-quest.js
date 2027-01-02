import {Color3,MeshBuilder,StandardMaterial,TransformNode} from "@babylonjs/core";
import {gardenAuthorized} from "./greenhouse-garden.js";
import {TEMPORUS_ID,TEMPORUS_NAME} from "./temporus-follower.js";
export const TEMPORUS_ENCOUNTER=Object.freeze({id:"temporus-encounter",label:TEMPORUS_NAME,x:-3.4,y:0,z:5.05,radius:1.55});
export const TEMPORUS_BOND_FIELD="temporusBonded";
export const TEMPORUS_MAX_SNIFF_DISTANCE=8;
const people=new Set(["elowen","veyr","director","monitor","student"]);
export function temporusEligible(story,wallet){return gardenAuthorized(story,wallet);}
export function isValidTemporusBond(story,wallet){
  const flag=story?.[TEMPORUS_BOND_FIELD];
  return flag===undefined||typeof flag==="boolean"&&(!flag||temporusEligible(story,wallet));
}
export function restoreTemporusBond(story,wallet){return story?.[TEMPORUS_BOND_FIELD]===true&&isValidTemporusBond(story,wallet);}
export function encounterAvailable({room,bonded,story,wallet}){return room==="garden"&&!bonded&&temporusEligible(story,wallet);}
export function canBondTemporus({room,bonded,story,wallet,playerPosition}){
  return encounterAvailable({room,bonded,story,wallet})&&playerPosition&&Number.isFinite(playerPosition.x)&&Number.isFinite(playerPosition.z)&&Math.hypot(playerPosition.x-TEMPORUS_ENCOUNTER.x,playerPosition.z-TEMPORUS_ENCOUNTER.z)<=TEMPORUS_ENCOUNTER.radius;
}
export function findNearbyCharacter({playerPosition,actors,isBlocked,bonded,petVisible}){
  if(!bonded||!petVisible||!playerPosition||!Number.isFinite(playerPosition.x)||!Number.isFinite(playerPosition.z)||typeof isBlocked!=="function")return null;
  let nearest=null;
  for(const actor of actors||[]){
    // Only actual in-sector, already available people. Never reveal hidden rooms,
    // locked doors, unimplemented NPCs, a quest item or the rabbit itself.
    if(!actor||/^(ghost[_-]|temporus)/i.test(actor.id||"")||!(people.has(actor.id)||actor.kind==="teacher"||actor.kind==="student"||actor.kind==="npc")||actor.locked||actor.available===false||typeof actor.label!=="string"||!Number.isFinite(actor.x)||!Number.isFinite(actor.z))continue;
    const dx=actor.x-playerPosition.x,dz=actor.z-playerPosition.z,distance=Math.hypot(dx,dz);
    if(distance>TEMPORUS_MAX_SNIFF_DISTANCE||nearest&&distance>=nearest.distance)continue;
    // The last metre may include the person's own static collision; any wall or
    // locked threshold earlier in the segment prevents revealing the person.
    const end=Math.max(0,distance-1.25),steps=Math.max(1,Math.ceil(end/.20));let visible=true;
    for(let j=1;j<=steps;j++){const f=distance?end/distance*j/steps:0;if(isBlocked(playerPosition.x+dx*f,playerPosition.z+dz*f)){visible=false;break;}}
    if(visible)nearest={id:actor.id,label:actor.label,x:actor.x,z:actor.z,distance};
  }
  return nearest;
}
// A small visual clue only. It does not change time, teleport, unlock a route,
// open a map or modify inventory. No extra light, audio, particles or texture.
export function createTemporusSniffHint(scene){
  const root=new TransformNode(TEMPORUS_ID+"-pista-visual",scene);
  const material=new StandardMaterial(TEMPORUS_ID+"-fenda-sutil",scene);material.diffuseColor=Color3.FromHexString("#81b2bb");material.emissiveColor=Color3.FromHexString("#395f67");material.specularColor=Color3.Black();material.alpha=.74;
  const ring=MeshBuilder.CreateTorus("temporus-indicio",{diameter:.85,thickness:.043,tessellation:20},scene);ring.parent=root;ring.material=material;ring.isPickable=false;ring.checkCollisions=false;
  root.setEnabled(false);let until=-Infinity,sector=null,disposed=false;
  return {root,show(target,now,room){if(disposed)return;root.position.set(target.x,.06,target.z);sector=room;until=now+5200;root.setEnabled(true);},update(now,room){if(disposed)return;if(room!==sector||now>=until)root.setEnabled(false);else if(root.isEnabled()){const scale=1+.08*Math.sin(now*.004);root.scaling.set(scale,1,scale);}},hide(){if(!disposed)root.setEnabled(false);until=-Infinity;},getStatus:()=>({visible:!disposed&&root.isEnabled(),room:sector}),dispose(){if(disposed)return;disposed=true;root.dispose(false,false);material.dispose();}};
}
