// Optional fictional evasion drill in the existing first-year training ring.
// No duel opponent, combat AI, spell mastery, reward, grade or story state.
import {Color3,Mesh,VertexData,StandardMaterial} from "@babylonjs/core";
import {createGameplayDamageAuthority} from "./lote8-health-recovery.js";
export const PULSE_ACTOR="training-pulse-voluntary",PULSE_DAMAGE=8;
export const PULSE_SECTOR="academic-floor-3",PULSE_ROOM="patio_de_treinamento";
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const inside=(r,p)=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&p.x>=r.minX+.34&&p.x<=r.maxX-.34&&p.z>=r.minZ+.34&&p.z<=r.maxZ-.34;
const lineClear=(a,b,blocked)=>{const n=Math.max(1,Math.ceil(dist(a,b)/.14));for(let i=0;i<=n;i++)if(blocked(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false;return true;};
export function trainingPulseLayout(plan,blocked){
 if(plan?.id!==PULSE_SECTOR||!plan.accessible||typeof blocked!=="function")return null;
 const room=plan.rooms.find(r=>r.id===PULSE_ROOM&&!r.locked),ring=room&&plan.props.find(f=>f.kind==="ring"&&inside(room,f)&&!f.solid);
 if(!ring||ring.w<4||Math.abs(ring.w-ring.d)>.05)return null;
 const radius=ring.w*.5;
 const actor={id:PULSE_ACTOR,kind:"training-pulse",label:"Treino voluntário · esquiva",x:ring.x+radius+.82,z:ring.z,radius:1.15,roomId:room.id};
 if(!inside(room,actor)||blocked(actor.x,actor.z))return null;
 // Real traversable ring and its immediate margin, no path through props.
 for(let i=0;i<16;i++){const a=i*Math.PI/8,p={x:ring.x+Math.cos(a)*(radius+.45),z:ring.z+Math.sin(a)*(radius+.45)};if(!inside(room,p)||!lineClear(ring,p,blocked))return null;}
 return {room,center:{x:ring.x,z:ring.z},radius,actor};
}
export function createTrainingPulse(layout,{blocked,onHit=()=>false,onStatus=()=>{}}={}){
 const authority=createGameplayDamageAuthority("challenge-hazard"),avatarRadius=.38;
 let phase="idle",time=0,radius=0,priorDistance=null,attempt=0,lastOutcome=null;
 const active=()=>["await-entry","warning","pulse"].includes(phase);
 function snapshot(){return {phase,attempt,radius,elapsed:time,lastOutcome,active:active(),damage:PULSE_DAMAGE};}
 function setPhase(next,text){phase=next;time=0;if(text)onStatus(text);}
 function start(player,authorized){
  if(active()||!authorized||!inside(layout.room,player)||dist(player,layout.actor)>layout.actor.radius||!lineClear(player,layout.actor,blocked))return false;
  attempt++;radius=0;priorDistance=null;lastOutcome=null;setPhase("await-entry","Treino voluntário: entre no centro do aro; desloque-se rapidamente para fora quando o pulso for anunciado. Uma colisão custa 8 HP.");return true;
 }
 function cancel(){if(!active())return false;radius=0;setPhase("idle","Treino encerrado sem perda de pontos de vida.");return true;}
 function update(player,dt,authorized=true,paused=false){
  if(!active())return;
  if(!authorized||!inside(layout.room,player)){cancel();return;}
  if(paused||!Number.isFinite(dt)||dt<=0)return;
  const step=Math.min(.05,dt),d=dist(player,layout.center);
  if(phase==="await-entry"){
   if(d<=1.35){radius=layout.radius;setPhase("warning","Atenção: o pulso está prestes a expandir. Esquive-se para a margem do aro!");}return;
  }
  if(phase==="warning"){time+=step;if(time>=.9){radius=.18;priorDistance=d;setPhase("pulse","Pulso em movimento. Evite a frente luminosa.");}return;}
  const prev=radius,oldDistance=priorDistance??d;time+=step;radius=Math.min(layout.radius, .18+(layout.radius-.18)*time/1.25);
  // Swept radial separation between the player collider and visible ring;
  // no extra physics bodies, and no hit through a wall or outside the ring.
  const d0=oldDistance-prev,d1=d-radius;
  const hit=Math.min(d0,d1)<=avatarRadius&&Math.max(d0,d1)>=-avatarRadius&&Math.min(oldDistance,d)<=layout.radius+avatarRadius&&!blocked(player.x,player.z);
  priorDistance=d;
  if(hit){
   const receipt=authority.attestAcceptedHit({accepted:true,amount:PULSE_DAMAGE,hitId:"voluntary-ring-"+attempt});
   const damaged=receipt&&onHit(receipt)===true;lastOutcome=damaged?"hit":"save-failed";
   setPhase("complete",damaged?"O pulso atingiu seu campo de treino: −8 HP. Você pode repetir voluntariamente.":"A colisão foi detectada, mas não houve perda de HP confirmada no salvamento.");return;
  }
  if(radius>=layout.radius){lastOutcome="evaded";setPhase("complete","Você evitou o pulso. Treino concluído sem alteração de HP, recompensa ou missão.");}
 }
 return {start,cancel,update,snapshot};
}
export function mountTrainingPulse(scene,parent,layout,options){
 if(!layout)return null;
 const mesh=new Mesh("Aro · pulso didático voluntário",scene),material=new StandardMaterial("Pulso de treino · indicação",scene),data=new VertexData(),pos=[],idx=[],normals=[];mesh.material=material;
 for(let i=0;i<48;i++){const angle=i*Math.PI/24;for(const r of [.968,1.032]){pos.push(Math.cos(angle)*r,0,Math.sin(angle)*r);normals.push(0,1,0);}const a=i*2,b=((i+1)%48)*2;idx.push(a,b,b+1,a,b+1,a+1);}
 // Babylon left-handed top face; flat ring uses only 96 triangles.
 data.positions=pos;data.indices=idx;data.normals=normals;data.applyToMesh(mesh);mesh.parent=parent;mesh.position.set(layout.center.x,.12,layout.center.z);mesh.isPickable=false;mesh.checkCollisions=false;
 material.diffuseColor=new Color3(.80,.49,.15);material.emissiveColor=new Color3(.44,.19,.035);material.specularColor=Color3.Black();material.backFaceCulling=false;mesh.material=material;mesh.setEnabled(false);
 const controller=createTrainingPulse(layout,options);let disposed=false,lastPhase=null;
 function render(){const s=controller.snapshot(),visible=s.phase==="warning"||s.phase==="pulse";
  if(s.phase!==lastPhase){mesh.setEnabled(visible);lastPhase=s.phase;if(s.phase==="pulse"){material.diffuseColor.set(.94,.59,.18);material.emissiveColor.set(.72,.31,.045);}else if(s.phase==="warning"){material.diffuseColor.set(.75,.44,.13);material.emissiveColor.set(.36,.15,.03);}}
  if(visible)mesh.scaling.set(s.radius,1,s.radius);
 }
 return {actors:[layout.actor],isActive:()=>!disposed&&controller.snapshot().active,start(player,authorized){if(disposed)return false;const ok=controller.start(player,authorized);render();return ok;},cancel(){if(disposed)return false;const ok=controller.cancel();render();return ok;},update(player,dt,authorized,paused){if(disposed)return;controller.update(player,dt,authorized,paused);render();},snapshot(){return {...controller.snapshot(),visible:mesh.isEnabled(),triangles:mesh.getTotalIndices()/3};},dispose(){if(disposed)return;disposed=true;mesh.dispose(false,false);material.dispose();}};
}
