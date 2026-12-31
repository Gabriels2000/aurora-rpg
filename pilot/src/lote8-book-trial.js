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
 // Baked vertex pigment and low-cost, original inlaid page art. Geometry
 // lives on the existing two hinged leaves; no extra render batch or image.
 function paint(m,hex,variation=.07){const c=Color3.FromHexString(hex),pos=m.getVerticesData(VertexBuffer.PositionKind),v=new Float32Array(m.getTotalVertices()*4);for(let i=0;i<v.length;i+=4){const k=i/4,x=pos[k*3],y=pos[k*3+1],z=pos[k*3+2],shade=1+variation*(.45*Math.sin(x*23+z*16)+.55*Math.sign(y));v[i]=Math.min(1,c.r*shade);v[i+1]=Math.min(1,c.g*shade);v[i+2]=Math.min(1,c.b*shade);v[i+3]=1;}m.setVerticesData(VertexBuffer.ColorKind,v);return m;}
 function part(x,y,z,w,h,d,hex){const m=MeshBuilder.CreateBox("Livro · peça", {width:w,height:h,depth:d},scene);m.position.set(x,y,z);return paint(m,hex);}
 function meshData(name,positions,indices,hex,uvs=null){const m=new Mesh(name,scene),data=new VertexData(),normals=[];VertexData.ComputeNormals(positions,indices,normals);data.positions=positions;data.indices=indices;data.normals=normals;data.uvs=uvs??Array(positions.length/3*2).fill(0);data.applyToMesh(m);return paint(m,hex,.035);}
 // Two stacked octagonal outlines visibly soften the cover corners.
 function leatherCover(x){const positions=[],indices=[],w=.235,d=.34,cut=.035,ring=[[-w+cut,-d],[w-cut,-d],[w,-d+cut],[w,d-cut],[w-cut,d],[-w+cut,d],[-w,d-cut],[-w,-d+cut]];
  for(const [y,f] of [[-.035,.955],[.023,1]])for(const [u,v] of ring)positions.push(x+u*f,y,v*f);
  for(let i=0;i<8;i++){const j=(i+1)%8;indices.push(i,8+j,j,i,8+i,8+j);}
  for(let i=1;i<7;i++)indices.push(0,i,i+1,8,8+i+1,8+i);
  return meshData("Livro · capa de couro facetada",positions,indices,"#4a2943");
 }
 // Horizontal pigment strokes on the page: not copyrighted text or runes
 // that grant progress. Each line has a thickness and length, no texture.
 function ink(x1,z1,x2,z2,width,hex,y=.132){const dx=x2-x1,dz=z2-z1,r=Math.hypot(dx,dz)||1,ux=-dz/r*width*.5,uz=dx/r*width*.5;return meshData("Livro · traço iluminado",[x1-ux,y,z1-uz,x1+ux,y,z1+uz,x2+ux,y,z2+uz,x2-ux,y,z2-uz],[0,1,2,0,2,3],hex);}
 function gemInk(x,z,r,hex){return meshData("Livro · marca de cantaria",[x-r,.136,z,x,.136,z+r,x+r,.136,z,x,.136,z-r],[0,1,2,0,2,3],hex);}
 function leaf(side){const pivot=new TransformNode("Livro · folha "+side,scene);pivot.parent=body;const x=side*.235,parts=[leatherCover(x),part(x,.065,0,.425,.083,.61,"#dccba0"),part(x,.115,0,.41,.025,.60,"#f1dfb8")];
  // Painted page frame, discrete leading lines and illuminated initial.
  for(const z of [-.273,.273])parts.push(ink(x-.177,z,x+.177,z,.012,"#a68b51"));
  for(const u of [-.177,.177])parts.push(ink(x+u,-.273,x+u,.273,.010,"#b49b69"));
  for(let i=0;i<6;i++){const z=-.12+i*.059;parts.push(ink(x-.135,z,x+.135-(i%3)*.035,z,.009,i%2?"#6e5a4d":"#8a6f58"));}
  const cx=x-side*.068;
  for(let i=0;i<4;i++){const a=i*Math.PI/2;parts.push(ink(cx+Math.cos(a)*.047,-.205+Math.sin(a)*.047,cx+Math.cos(a+.82)*.047,-.205+Math.sin(a+.82)*.047,.012,"#a47d46"));}
  parts.push(gemInk(cx,-.205,.024,"#994539"),ink(x+.008,-.222,x+.128,-.222,.011,"#6b5a4c"),ink(x+.008,-.183,x+.105,-.183,.010,"#6b5a4c"));
  // Individual page-block strata and corner clasps.
  for(const z of [-.305,.305])for(let n=0;n<3;n++)parts.push(part(x,.045+n*.024,z,.414,.003,.003,n%2?"#c1ae86":"#e6d6b3"));
  for(const sign of [-1,1]){
    parts.push(part(side*.426,.033,sign*.308,.078,.016,.055,"#cf944b"));
    parts.push(gemInk(side*.365,sign*.235,.023,"#b28b51"));
  }
  // Hinged spine and decorative bookmark remain connected to each leaf.
  parts.push(part(side*.026,.032,0,.037,.066,.57,"#6c3c48"));
  for(const z of [-.235,.235])parts.push(part(side*.027,.038,z,.043,.074,.035,"#c69a59"));
  if(side>0)parts.push(part(.116,.081,.332,.036,.010,.155,"#aa4047"));
  const mesh=Mesh.MergeMeshes(parts,true,true);mesh.parent=pivot;mesh.material=mat;mesh.isPickable=false;pivot.rotation.z=side*.35;return {pivot,mesh,side};}
 const leaves=[leaf(-1),leaf(1)],hoop=new Mesh("Livro · ponto de avanço anunciado",scene);const ring=new VertexData(),p=[],n=[],idx=[];for(let i=0;i<32;i++){const a=i*Math.PI/16;for(const r of [.54,.59]){p.push(Math.cos(a)*r,0,Math.sin(a)*r);n.push(0,1,0);}const j=i*2,k=((i+1)%32)*2;idx.push(j,k,k+1,j,k+1,j+1);}ring.positions=p;ring.normals=n;ring.indices=idx;ring.applyToMesh(hoop);hoop.parent=root;hoop.material=warnMat;hoop.isPickable=false;hoop.setEnabled(false);body.setEnabled(false);
 const control=createBookTrial(layout,options);let disposed=false,lastVisualRemaining=control.snapshot().visualRemaining,impact=false;
 function render(){const s=control.snapshot();if(s.visualRemaining<lastVisualRemaining)impact=true;if(s.phase!=="recover"&&s.phase!=="complete"&&s.phase!=="stagger")impact=false;lastVisualRemaining=s.visualRemaining;body.setEnabled(true);hoop.setEnabled(s.phase==="warning"||s.phase==="lunge");if(hoop.isEnabled()&&s.destination)hoop.position.set(s.destination.x,.10,s.destination.z);
  const parked=s.phase==="idle"||s.phase==="complete",p=parked?layout.actor:s.position;body.position.set(p.x,parked?1.18:1.25+(options.reducedMotion?0:Math.sin(s.clock*5)*.075),p.z);body.rotation.y=s.heading;
  // Readable attack anticipation and reaction are visual only; no shift of
  // actor x/z, target anchor, timing, contact radius or damage authority.
  const recoil=impact&&s.phase==="recover"&&!options.reducedMotion?Math.sin(Math.PI*Math.min(1,s.time/.95))*.22:0;
  body.rotation.x=parked?0:s.phase==="warning"?-.14:s.phase==="lunge"?.20:-recoil;
  body.rotation.z=options.reducedMotion?0:recoil*.32;
  const flap=parked?(s.phase==="complete"?.10:0):s.phase==="warning"?.22:s.phase==="lunge"?.9:.47+recoil*.45;
  if(hoop.isEnabled()){const pulse=options.reducedMotion?0:.07*Math.sin(s.time*11);warnMat.emissiveColor.set(.55+pulse,.21+pulse*.45,.025);}

  for(const {pivot,side} of leaves)pivot.rotation.z=side*(flap+(options.reducedMotion?0:Math.sin(s.clock*6)*.20));
 }
 render();
 return {actors:[layout.actor],isActive:control.active,isAnimating:control.isAnimating,start(...args){const ok=control.start(...args);render();return ok;},cancel(){const ok=control.cancel();render();return ok;},update(...args){control.update(...args);render();},targetActor:control.targetActor,prepareCast:control.prepareCast,commitCast(r){const ok=control.commitCast(r);render();return ok;},syncImpact(fx){control.syncImpact(fx);render();},snapshot(){return {...control.snapshot(),visible:body.isEnabled(),warning:hoop.isEnabled(),triangles:leaves.reduce((n,l)=>n+l.mesh.getTotalIndices()/3,0)+hoop.getTotalIndices()/3,batches:3};},dispose(){if(disposed)return;disposed=true;root.dispose();mat.dispose();warnMat.dispose();}};
}
