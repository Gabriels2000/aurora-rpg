import {TransformNode} from "@babylonjs/core";
import {mountCastleLife,verifyLifeRoutes} from "./castle-life.js";
import {ambientInFrustum} from "./enchanted-ambient.js";
import {ghostSectorManifestations} from "./lote8-ghost-canon.js";
import {mountOdranPortrait} from "./lote8-ghost-portrait.js";
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const RADIUS=1.70,SPIRIT_RANGE=14,PORTRAIT_RANGE=10;
function lineClear(blocked,a,b){
 const n=Math.max(1,Math.ceil(dist(a,b)/.15));
 for(let i=0;i<=n;i++)if(blocked(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false;
 return true;
}
// One manifestation per eligible sector beyond the existing Aurora guardian.
// Meshes are created only near the player, reused locally, disposed on exit.
export function mountGhostSector(scene,parent,{sector,blocked,getFacts,getPlan=()=>null,reducedMotion=false}){
 const root=new TransformNode("L8 · manifestações espectrais",scene);root.parent=parent;
 let live=null,disposed=false,last=-Infinity,now=0,validated=null;
 function remove(){live?.rig.dispose();live=null;last=-Infinity;}
 const anchor=g=>g.form==="portrait"?{x:g.x,y:1.75,z:g.z}:{x:g.waypoints[0][0],y:1.5,z:g.waypoints[0][1]};
 function allowed(g){return g.form==="portrait"?!blocked(g.x,g.z):verifyLifeRoutes(blocked,[g]);}
 function update(player,time,camera=scene.activeCamera){
  if(disposed||!player||!Number.isFinite(time))return;
  now=time;
  const plan=getPlan(),g=ghostSectorManifestations(sector,getFacts(),plan)[0];
  if(live&&live.g.id!==g?.id)remove();
  if(!g)return;
  if(validated?.id!==g.id||validated.plan!==plan)validated={id:g.id,plan,ok:allowed(g)};
  if(!validated.ok){remove();return;}
  const max=g.form==="portrait"?PORTRAIT_RANGE:SPIRIT_RANGE;
  const center=anchor(g),point=live?.pose??center;
  const close=dist(player,point)<=max;
  if(!live&&close){
   const rig=g.form==="portrait"?mountOdranPortrait(scene,root,g):mountCastleLife(scene,root,{blocked,routes:[{...g,kind:"ghost"}]});
   live={g,rig,pose:center,visible:false};
  }
  if(!live)return;
  // Keep the interaction available at very short range even at camera edges.
  const visible=close&&(dist(player,point)<=2.5||ambientInFrustum(point,camera));
  live.visible=visible;
  if(g.form==="portrait"){live.rig.update(now,visible,reducedMotion);live.pose=center;return;}
  live.rig.root.setEnabled(visible);
  // Route is checked through actual collisions; native rig clamps delta.
  // Avoid invisible updates or a high-frequency solve on distant ghosts.
  if(!visible||now-last<.0625)return;last=now;
  live.rig.update(player,reducedMotion?0:now);
  const p=live.rig.snapshot()[0];live.pose={x:p.x,y:p.y+1,z:p.z};
 }
 function interaction(player){
  if(disposed||!live?.visible||!player||!ghostSectorManifestations(sector,getFacts(),getPlan()).some(x=>x.id===live.g.id))return null;
  const {g,pose}=live;
  if(dist(pose,player)>RADIUS||!lineClear(blocked,player,pose))return null;
  return {id:g.id,identity:g.identity,form:g.form,kind:"lote8-ghost",label:g.name,x:pose.x,z:pose.z,radius:RADIUS};
 }
 function snapshot(){
  if(!live)return {sector,active:[],allocated:0,triangles:0,groups:0};
  const meshes=live.rig.root.getChildMeshes(false),state=live.g.form==="portrait"?live.rig.snapshot():live.rig.snapshot()[0];
  return {sector,active:live.visible?[{...state,id:live.g.id,identity:live.g.identity,form:live.g.form,x:live.pose.x,z:live.pose.z,enabled:true}]:[],allocated:1,
   triangles:meshes.reduce((n,m)=>n+m.getTotalIndices()/3,0),groups:meshes.length};
 }
 return {root,update,interaction,snapshot,dispose(){if(disposed)return;remove();root.dispose(false,false);disposed=true;}};
}
// Compose with current sector disposal and view hooks rather than replacing
// existing controllers, including academic population and garden lazy chunks.
export function attachGhostSector(scene,sector,config){
 const ghost=mountGhostSector(scene,sector.root,config),dispose=sector.dispose.bind(sector);
 sector.ghostManifestations=ghost;
 sector.dispose=()=>{ghost.dispose();return dispose();};
 return sector;
}
