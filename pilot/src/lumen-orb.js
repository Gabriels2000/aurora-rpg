// Sustained Lumen borrows the already-budgeted contextual lantern, never
// introduces an extra dynamic light. One shared sphere geometry and two instances.
import {Color3,MeshBuilder,StandardMaterial,Vector3} from "@babylonjs/core";
const darkSectors=new Set(["sanctuary-springs","court","court-artes","court-fundadores","cloister","academic-basement","academic-clock-tower"]);
const darkRooms=new Set(["biblioteca_proibida","galeria_retratos_esquecidos","arquivo_runas_antigas","catacumbas_selos","arquivo_historico","subsolo_autorizado","broken_seals_archive_section"]);
export function lumenDarkArea({sector,area,night=false}={}){return darkSectors.has(sector)||darkRooms.has(area)||night&&(sector==="garden"||sector==="messenger-tower");}
export function createSustainedLumen(scene,lanternPool,{reducedMotion=false}={}){
 const orb=MeshBuilder.CreateSphere("Lumen • orbe sustentado",{diameter:.24,segments:8},scene);orb.isPickable=false;orb.checkCollisions=false;orb.setEnabled(false);
 const mat=new StandardMaterial("Lumen • emissivo dourado",scene);mat.disableLighting=true;mat.diffuseColor=new Color3(.94,.8,.43);mat.emissiveColor=new Color3(1,.87,.45);mat.specularColor=Color3.Black();orb.material=mat;
 const orbs=[orb,orb.createInstance("Lumen • orbe II"),orb.createInstance("Lumen • orbe III")];for(const o of orbs){o.isPickable=false;o.checkCollisions=false;o.setEnabled(false);}
 const visible=value=>orbs.forEach(o=>o.setEnabled(value));
 let active=false,borrowed=null,disposed=false;
 const slot=lanternPool[0];
 function detach(){if(!borrowed)return;for(const [i,l] of lanternPool.entries()){const old=borrowed[i];l.position.copyFrom(old.position);l.diffuse.copyFrom(old.diffuse);l.intensity=old.intensity;l.range=old.range;l.setEnabled(old.enabled);}borrowed=null;}
 function attach(){
  if(borrowed||!slot)return;
  borrowed=lanternPool.map(l=>({position:l.position.clone(),diffuse:l.diffuse.clone(),intensity:l.intensity,range:l.range,enabled:l.isEnabled()}));
  // Two ambient lights + the pre-existing single contextual slot.
  lanternPool.forEach(l=>l.setEnabled(l===slot));
  slot.diffuse.set(1,.86,.55);slot.intensity=1.05;slot.range=6.3;
 }
 function stop(){active=false;detach();visible(false);}
 function toggle(dark,authorized){if(!authorized||!dark||disposed)return false;if(active){stop();return false;}active=true;return true;}
 function update({dark,authorized,player,now=0,blocked=()=>false,suspended=false}={}){
  if(disposed||!active)return;
  if(!dark||!authorized||!player){stop();return;}
  if(suspended){detach();visible(false);return;}
  attach();const angle=reducedMotion?Math.PI*.3:now*.0015;
  for(let i=0;i<orbs.length;i++){
   const phase=angle+i*Math.PI*2/3,r=.72+i*.06;
   let dx=Math.cos(phase)*r,dz=Math.sin(phase)*r;
   if(blocked(player.x+dx,player.z+dz)){dx=0;dz=0;}
   orbs[i].position.set(player.x+dx,player.y+1.70+i*.19+(reducedMotion?0:.07*Math.sin(now*.002+i*2)),player.z+dz);
  }
  visible(true);if(slot)slot.position.set(player.x,player.y+2.05,player.z);
 }
 // Sector swap suspends visuals and restores contextual lighting before the
 // existing engine saves/restores its interior lighting profile.
 function beforeSectorChange(){detach();visible(false);}
 function dispose(){if(disposed)return;stop();disposed=true;for(const o of orbs.slice(1))o.dispose();orb.dispose();mat.dispose();}
 return {toggle,update,stop,beforeSectorChange,dispose,get active(){return active;},get borrowed(){return !!borrowed;},status:()=>({active,visible:orb.isEnabled(),borrowed:!!borrowed,position:orb.position.asArray(),positions:orbs.map(o=>o.position.asArray()),visibleCount:orbs.filter(o=>o.isEnabled()).length,newLights:0,meshes:3,sharedGeometry:1})};
}
