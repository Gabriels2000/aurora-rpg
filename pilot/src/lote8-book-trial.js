// Original voluntary magical-object drill. The book is an inanimate training
// prop, not a creature, and Ventus disperses only its training instability.
import {Color3,Mesh,MeshBuilder,StandardMaterial,TransformNode,VertexBuffer,VertexData} from "@babylonjs/core";
import {trainingPulseLayout} from "./lote8-training-pulse.js";
import {createGameplayDamageAuthority} from "./lote8-health-recovery.js";
import {practiceCoherent} from "./practice-progress.js";
export const BOOK_TRIAL_ACTOR="training-book-voluntary",BOOK_TARGET="training-book-enchanted",BOOK_DAMAGE=6,BOOK_RESISTANCE=3,BOOK_SECTOR="academic-floor-3";
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),finite=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z),clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const F=Object.freeze;
export const validBookTrial=r=>r===undefined||!!r&&typeof r==="object"&&!Array.isArray(r)&&Object.keys(r).length===2&&r.version===1&&Number.isInteger(r.remaining)&&r.remaining>=0&&r.remaining<BOOK_RESISTANCE;
export const bookTrialEligible=(practice,facts)=>facts?.registered===true&&facts.light===true&&facts.accessEvents?.includes("defense-orientation")===true&&facts.practiceLessons?.includes("ventus")===true&&practiceCoherent(practice,facts)&&practice?.completed?.includes("ventus")===true;
export const bookTrialCoherent=(record,practice,facts)=>validBookTrial(record)&&(record===undefined||bookTrialEligible(practice,facts));
export function bookTrialLayout(plan,blocked){
 const pulse=trainingPulseLayout(plan,blocked);if(!pulse)return null;
 const {room,center,radius}=pulse,actor=F({id:BOOK_TRIAL_ACTOR,kind:"training-book-control",label:"Livro encantado · treino voluntário",x:center.x-radius-.82,z:center.z,radius:1.15,roomId:room.id});
 if(blocked(actor.x,actor.z)||actor.x<room.minX+.34)return null;
 return F({room,center:F(center),radius,actor});
}
const line=(a,b,blocked)=>{if(!finite(a)||!finite(b)||typeof blocked!=="function")return false;const n=Math.max(1,Math.ceil(dist(a,b)/.10));for(let i=0;i<=n;i++)if(blocked(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false;return true;};
const segmentDistance=(a,b,p)=>{const dx=b.x-a.x,dz=b.z-a.z,len=dx*dx+dz*dz,t=len?clamp(((p.x-a.x)*dx+(p.z-a.z)*dz)/len,0,1):0;return Math.hypot(p.x-(a.x+t*dx),p.z-(a.z+t*dz));};
export function createBookTrial(layout,{blocked,onHit=()=>false,onStatus=()=>{},initialRecord,profile=null}={}){
 const damage=createGameplayDamageAuthority("challenge-hazard");
 // Optional authored training profile. Default preserves the already tested
 // book behavior, timings, text, spell, target and save record exactly.
 const wing=profile?.flight===true,maxHp=profile?.resistance??BOOK_RESISTANCE,hitDamage=profile?.damage??BOOK_DAMAGE,spellId=profile?.spell??"ventus",spellName=profile?.spellName??"Ventus",name=profile?.name??"livro",targetId=profile?.targetId??BOOK_TARGET,targetKind=profile?.targetKind??"training-book-target",validRecord=profile?.validRecord??validBookTrial;
 const flightHeight=()=>wing?(phase==="lunge"?1.65-.44*Math.min(1,time/.24):1.65+Math.sin(clock*4.4)*.16):1.25;
 let phase=initialRecord?.remaining===0?"complete":"idle",time=0,remaining=validRecord(initialRecord)?initialRecord?.remaining??maxHp:maxHp,visualRemaining=remaining,position={x:layout.actor.x,z:layout.actor.z},destination=null,attempt=0,attack=0,hitResult=null,nonce=0,animating=false,clock=0,heading=0;
 const inRoom=p=>finite(p)&&p.x>=layout.room.minX+.34&&p.x<=layout.room.maxX-.34&&p.z>=layout.room.minZ+.34&&p.z<=layout.room.maxZ-.34&&!blocked(p.x,p.z);
 const active=()=>!["idle","complete"].includes(phase);
 const set=(next,message)=>{phase=next;time=0;nonce++;if(message)onStatus(message);};
 const bound=p=>{const d=dist(p,layout.center),r=layout.radius-.45;return d>r?{x:layout.center.x+(p.x-layout.center.x)*r/d,z:layout.center.z+(p.z-layout.center.z)*r/d}:p;};
 const stepToward=(p,speed,dt)=>{const n=dist(position,p);if(n<.001)return;heading=Math.atan2(p.x-position.x,p.z-position.z);const q=bound({x:position.x+(p.x-position.x)*Math.min(1,speed*dt/n),z:position.z+(p.z-position.z)*Math.min(1,speed*dt/n)});if(line(position,q,blocked))position=q;};
 function snapshot(){return {active:active(),phase,time,remaining,visualRemaining,enemyHp:remaining,enemyMaxHp:maxHp,height:flightHeight(),position:{...position},destination:destination?{...destination}:null,attack,hitResult,attempt,clock,heading,animating};}
 function start(player,authorized,record){
  if(active()||!authorized||!validRecord(record)||record?.remaining===0||!inRoom(player)||dist(player,layout.actor)>layout.actor.radius||!line(player,layout.actor,blocked))return false;
  remaining=visualRemaining=record?.remaining??maxHp;position={x:layout.center.x,z:layout.center.z-1.2};destination=null;attempt++;attack=0;hitResult=null;animating=false;clock=0;
  set("await-entry",wing?"Simulacro alado: entre no aro, observe a órbita e use Motus. O mergulho anunciado custa 7 HP se atingir. Saia do aro para encerrar.":"Livro encantado de treino: entre no aro e use Ventus para neutralizar a resistência. O avanço anunciado pode custar 6 HP. Saia do aro para encerrar.");return true;
 }
 function cancel(){if(!active())return false;animating=false;visualRemaining=remaining;destination=null;set("idle","Treino interrompido. Resistência registrada preservada; nenhum novo dano.");return true;}
 function targetActor(){return F({id:targetId,kind:targetKind,x:position.x,z:position.z,radius:3.2,target:F({x:position.x,y:flightHeight(),z:position.z})});}
 function prepareCast(player,spell,authorized){
  const fail=message=>({handled:true,changed:false,message});
  if(!active()||!authorized||!inRoom(player)||dist(player,layout.center)>layout.radius+.38)return fail("Entre no aro autorizado e mantenha a distância.");
  if(spell!==spellId)return fail(wing?"Use somente Motus demonstrado; outros feitiços não alteram o simulacro.":"Use somente Ventus já demonstrado; outros feitiços não alteram o livro.");
  if(!["approach","warning","recover","orbit"].includes(phase)||animating)return fail(wing?"Aguarde a próxima abertura do simulacro.":"Aguarde a próxima abertura do livro.");
  if(dist(player,position)>3.2||!line(player,position,blocked))return fail("Aproxime-se do "+name+" pelo espaço livre.");
  const actor=targetActor();return {handled:true,changed:true,cast:spellId,target:actor,record:{version:1,remaining:remaining-1},nonce,message:spellName+" causou −1 HP arcano ao "+name+". HP arcano "+(remaining-1)+"/"+maxHp+"."};
 }
 function commitCast(result){
  if(!result?.changed||result.nonce!==nonce||result.record?.remaining!==remaining-1)return false;
  visualRemaining=remaining;remaining=result.record.remaining;animating=true;destination=null;set("stagger",result.message);return true;
 }
 function syncImpact(fx){if(!animating)return;if(fx?.active&&fx.variant===spellId&&!["response","dissipate"].includes(fx.phase))return;
  animating=false;visualRemaining=remaining;
  if(remaining===0)set("complete",wing?"Simulacro neutralizado. Treino concluído, sem recompensa duplicada nem alteração das missões.":"Livro neutralizado. Treino concluído, sem recompensa duplicada nem alteração das missões.");
  else set("recover",wing?"O simulacro perdeu estabilidade. HP arcano "+remaining+"/"+maxHp+".":"O livro recuou. HP arcano "+remaining+"/3. Prepare a próxima ação.");
 }
 function update(player,dt,authorized=true,paused=false){
  if(!active())return;
  if(!authorized||!inRoom(player)){cancel();return;}
  if(paused||!Number.isFinite(dt)||dt<=0)return;
  const step=Math.min(.05,dt);if(phase!=="stagger")clock+=step;time+=step;
  const d=dist(player,layout.center);
  if(phase==="await-entry"){if(d<layout.radius-.45)set(wing?"orbit":"approach",wing?"O simulacro descreve uma órbita. Antecipe a janela de Motus e o aviso âmbar.":"O livro se aproxima. Mantenha distância e observe o aviso âmbar.");return;}
  if(d>layout.radius+.45){cancel();return;}
  if(phase==="stagger")return;
  if(phase==="recover"){if(time>=.95)set(wing?"orbit":"approach",wing?"O simulacro reinicia a órbita; prepare Motus.":"O livro volta a flutuar; prepare Ventus.");return;}
  if(phase==="orbit"){
   // Continuous lateral flight on the same cleared disc, then a fixed
   // announced landing point. No pursuit across walls, no animal simulation.
   const angle=clock*1.8+attempt*.6,orbit={x:layout.center.x+Math.cos(angle)*1.65,z:layout.center.z+Math.sin(angle)*1.65};
   stepToward(orbit,2.8,step);
   if(time>=1.85){destination=bound({x:player.x,z:player.z});set("warning","Atenção: o simulacro prepara um mergulho! Desloque-se para fora da marca ou use Motus.");}
   return;
  }
  if(phase==="approach"){
   if(dist(position,player)>1.8)stepToward(bound(player),1.25,step);
   else{destination=bound({x:player.x,z:player.z});set("warning","Atenção: o livro prepara um avanço! Desloque-se para o lado ou use Ventus antes do avanço.");}
   return;
  }
  if(phase==="warning"){if(time>=(wing?1.35:1.15)){attack++;hitResult=null;set("lunge",wing?"Mergulho anunciado do simulacro: desvie da marca.":"Avanço do livro: desvie do ponto marcado.");}return;}
  if(phase==="lunge"){
   const prev={...position};stepToward(destination,wing?4.5:4.0,step);
   if(hitResult===null&&segmentDistance(prev,position,player)<=.62){
    const receipt=damage.attestAcceptedHit({accepted:true,amount:hitDamage,hitId:(wing?"wing-":"book-")+attempt+"-"+attack});
    const ok=receipt&&onHit(receipt)===true;hitResult=ok?"hit":"save-failed";onStatus(ok?"Contato da manifestação: −"+hitDamage+" HP. Você pode sair do aro.":"Contato sem perda de HP confirmada.");
   }
   if(dist(position,destination)<.08||time>(wing?.95:.75)){if(hitResult===null){hitResult="evaded";onStatus(wing?"Você desviou do mergulho anunciado.":"Você desviou do avanço anunciado.");}set("recover");}
  }
 }
 return {start,cancel,active,isAnimating:()=>animating,snapshot,targetActor,prepareCast,commitCast,syncImpact,update};
}
export function mountBookTrial(scene,parent,layout,options={}){
 if(!layout)return null;
 const root=new TransformNode("Livro encantado · treino original",scene);root.parent=parent;
 const body=new TransformNode("Livro · eixo articulado",scene);body.parent=root;
 const mat=new StandardMaterial("Livro · cores locais",scene);mat.diffuseColor=Color3.White();mat.specularColor=new Color3(.07,.06,.04);
 const warnMat=new StandardMaterial("Livro · marca de avanço",scene);warnMat.diffuseColor=new Color3(.79,.39,.06);warnMat.emissiveColor=new Color3(.55,.21,.025);warnMat.backFaceCulling=false;
 function part(x,y,z,w,h,d,hex){const m=MeshBuilder.CreateBox("Livro · peça", {width:w,height:h,depth:d},scene);m.position.set(x,y,z);const c=Color3.FromHexString(hex),v=new Float32Array(m.getTotalVertices()*4);for(let i=0;i<v.length;i+=4){v[i]=c.r;v[i+1]=c.g;v[i+2]=c.b;v[i+3]=1;}m.setVerticesData(VertexBuffer.ColorKind,v);return m;}
 function leaf(side){const pivot=new TransformNode("Livro · folha "+side,scene);pivot.parent=body;const x=side*.235,parts=[part(x,0,0,.47,.07,.68,"#4a2943"),part(x,.07,0,.425,.08,.61,"#dccba0"),part(x,.115,0,.41,.025,.60,"#f1dfb8")];
  for(let i=0;i<4;i++)parts.push(part(x,.13,-.20+i*.12,.31,.008,.016,"#695649"));
  parts.push(part(x,.13,.265,.23,.012,.035,"#b89049"));
  // Stitched binding, gilded corners, bookmark and a broken-line seal.
  for(const sign of [-1,1]){
    parts.push(part(side*.426,.04,sign*.31,.078,.018,.055,"#cf944b"));
    parts.push(part(side*.058,.133,sign*.23,.012,.012,.066,"#b28b51"));
    const glyph=part(side*.345,.142,sign*.046,.018,.012,.107,"#994539");
    glyph.rotation.y=side*sign*.49;parts.push(glyph);
  }
  if(side>0)parts.push(part(.116,.081,.332,.043,.012,.186,"#aa4047"));
  const mesh=Mesh.MergeMeshes(parts,true,true);mesh.parent=pivot;mesh.material=mat;mesh.isPickable=false;pivot.rotation.z=side*.35;return {pivot,mesh,side};}
 const leaves=[leaf(-1),leaf(1)],hoop=new Mesh("Livro · ponto de avanço anunciado",scene);const ring=new VertexData(),p=[],n=[],idx=[];for(let i=0;i<32;i++){const a=i*Math.PI/16;for(const r of [.54,.59]){p.push(Math.cos(a)*r,0,Math.sin(a)*r);n.push(0,1,0);}const j=i*2,k=((i+1)%32)*2;idx.push(j,k,k+1,j,k+1,j+1);}ring.positions=p;ring.normals=n;ring.indices=idx;ring.applyToMesh(hoop);hoop.parent=root;hoop.material=warnMat;hoop.isPickable=false;hoop.setEnabled(false);body.setEnabled(false);
 const control=createBookTrial(layout,options);let disposed=false;
 function render(){const s=control.snapshot();body.setEnabled(true);hoop.setEnabled(s.phase==="warning"||s.phase==="lunge");if(hoop.isEnabled()&&s.destination)hoop.position.set(s.destination.x,.10,s.destination.z);
  const parked=s.phase==="idle"||s.phase==="complete",p=parked?layout.actor:s.position;body.position.set(p.x,parked?1.18:1.25+(options.reducedMotion?0:Math.sin(s.clock*5)*.075),p.z);body.rotation.y=s.heading;
  const flap=parked?0:s.phase==="warning"?.22:s.phase==="lunge"?.9:.47;
  for(const {pivot,side} of leaves)pivot.rotation.z=side*(flap+(options.reducedMotion?0:Math.sin(s.clock*6)*.20));
 }
 render();
 return {actors:[layout.actor],isActive:control.active,isAnimating:control.isAnimating,start(...args){const ok=control.start(...args);render();return ok;},cancel(){const ok=control.cancel();render();return ok;},update(...args){control.update(...args);render();},targetActor:control.targetActor,prepareCast:control.prepareCast,commitCast(r){const ok=control.commitCast(r);render();return ok;},syncImpact(fx){control.syncImpact(fx);render();},snapshot(){return {...control.snapshot(),visible:body.isEnabled(),warning:hoop.isEnabled(),triangles:leaves.reduce((n,l)=>n+l.mesh.getTotalIndices()/3,0)+hoop.getTotalIndices()/3,batches:3};},dispose(){if(disposed)return;disposed=true;root.dispose();mat.dispose();warnMat.dispose();}};
}
