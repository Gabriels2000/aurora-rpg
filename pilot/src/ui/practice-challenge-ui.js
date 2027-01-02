import {createPracticeChallenge} from "../practice-challenge.js";
import "./practice-challenge.css";
// The real 3D station remains visible behind a compact native dialogue. This
// controller only collects wand-control input; the world owns permission,
// collision, persistence, casting presentation and changes to the object.
export function mountPracticeChallenge({clearInput,onComplete,doc=document}){
 const win=doc.defaultView;
 const dialog=doc.createElement("dialog");dialog.id="practiceChallenge";dialog.setAttribute("aria-labelledby","practiceChallengeTitle");
 const make=(tag,id,cls)=>{const e=doc.createElement(tag);if(id)e.id=id;if(cls)e.className=cls;return e;};
 const header=make("header"),label=make("div"),kicker=make("span",null,"practice-kicker"),title=make("h2","practiceChallengeTitle");
 kicker.textContent="Aplicação supervisionada";label.append(kicker,title);
 const close=make("button","practiceChallengeClose","practice-secondary");close.type="button";close.textContent="Cancelar";close.setAttribute("aria-label","Cancelar desafio sem perder progresso");header.append(label,close);
 const object=make("p","practiceChallengeObject","practice-object");
 const steps=make("div",null,"practice-steps");const aimStep=make("span"),chargeStep=make("span");aimStep.textContent="1 · Mira";chargeStep.textContent="2 · Controle";steps.append(aimStep,chargeStep);
 const instruction=make("p","practiceChallengeInstruction");
 const aimPanel=make("section","practiceAimPanel"),aimLabel=make("label");aimLabel.textContent="Mira da varinha";aimLabel.htmlFor="practiceAim";
 const aim=make("input","practiceAim","practice-range");aim.type="range";aim.min="0";aim.max="100";aim.step="1";aim.setAttribute("aria-describedby","practiceChallengeInstruction");
 const aimNote=make("p",null,"practice-detail");aimNote.textContent="Arraste o marcador ou use as setas até a faixa marcada.";
 const align=make("button","practiceAlign","practice-primary");align.type="button";align.textContent="Firmar mira";aimPanel.append(aimLabel,aim,aimNote,align);
 const motionPanel=make("section","practiceMotionPanel");const motionLabel=make("label");motionLabel.textContent="Posição da ficha no trilho";motionLabel.htmlFor="practiceMotion";
 const motion=make("input","practiceMotion","practice-range");motion.type="range";motion.min="0";motion.max="100";motion.step="1";motion.value="0";
 const motionNote=make("p",null,"practice-detail");motionNote.textContent="Arraste continuamente desde o início ou use as setas para mover a ficha. A marca indica o destino.";
 const motionCommit=make("button","practiceMotionCommit","practice-primary");motionCommit.type="button";motionCommit.textContent="Confirmar chegada";const shapePreview=make("div",null,"practice-shape-preview"),shapeRing=make("i"),shapeToken=make("b");shapePreview.setAttribute("aria-hidden","true");shapePreview.append(shapeRing,shapeToken);shapePreview.hidden=true;const heightPreview=make("div",null,"practice-height-preview"),heightRing=make("i"),heightToken=make("b");heightPreview.setAttribute("aria-hidden","true");heightPreview.append(heightRing,heightToken);heightPreview.hidden=true;motionPanel.append(motionLabel,heightPreview,shapePreview,motion,motionNote,motionCommit);
 const nodePanel=make("section","practiceNodesPanel"),reference=make("p","practiceReference","practice-detail"),nodeGrid=make("div","practiceNodeGrid"),slotGrid=make("div","practiceSlotGrid");nodePanel.append(reference,nodeGrid,slotGrid);nodePanel.hidden=true;
 const chargePanel=make("section","practiceChargePanel");const meter=make("div","practiceMeter","practice-meter");meter.setAttribute("role","progressbar");meter.setAttribute("aria-label","Força da conjuração");meter.setAttribute("aria-valuemin","0");meter.setAttribute("aria-valuemax","100");meter.setAttribute("aria-valuenow","0");
 const meterFill=make("span",null,"practice-meter-fill"),meterZone=make("span",null,"practice-meter-zone"),meterNeedle=make("span",null,"practice-meter-needle");meter.append(meterFill,meterZone,meterNeedle);
 const chargeNote=make("p",null,"practice-detail");chargeNote.textContent="Segure e solte o comando na faixa marcada (toque, mouse, Enter ou Espaço).";
 const hold=make("button","practiceHold","practice-primary");hold.type="button";hold.textContent="Segure para conjurar";hold.setAttribute("aria-describedby","practiceChallengeInstruction");
 chargePanel.append(meter,chargeNote,hold);
 const feedback=make("p","practiceChallengeFeedback","practice-feedback");feedback.setAttribute("role","status");feedback.setAttribute("aria-live","polite");
 dialog.append(header,object,steps,instruction,aimPanel,motionPanel,nodePanel,chargePanel,feedback);doc.body.append(dialog);
 let current=null,station=null,raf=0,lastTime=null,owner=null,successPending=false;
 function syncMeter(){
  const s=current?.snapshot();if(!s)return;
  const position=s.charge.toFixed(1);meter.style.setProperty("--energy",position+"%");meter.dataset.energy=position;meter.dataset.coverage=String(s.coverage??0);
  meter.setAttribute("aria-valuenow",String(Math.round(s.charge)));
 }
 function syncHeight(){const s=current?.snapshot();if(s){heightToken.style.bottom=(8+s.motion*.79)+"%";heightPreview.hidden=current.config.mode!=="levitation";shapePreview.hidden=current.config.mode!=="shape";shapeToken.style.width=(23+(s.returning?s.shapeWidth:s.motion)*.60)+"px";shapeToken.style.height=(23+(s.returning?s.motion:24)*.60)+"px";}}
 function show(message="",tone="notice"){
  if(!current)return;
  const c=current.config,s=current.snapshot(),isAim=s.phase==="aim";
  aimStep.classList.toggle("practice-active",isAim);aimStep.classList.toggle("practice-done",!isAim);
  chargeStep.classList.toggle("practice-active",!isAim);
  aimPanel.hidden=!isAim;motionPanel.hidden=s.phase!=="motion";nodePanel.hidden=s.phase!=="nodes";chargePanel.hidden=s.phase!=="charge";
  instruction.textContent=isAim?c.aimTask:c.chargeTask;
  if(s.phase==="nodes"){
   reference.textContent="Fragmentos reunidos · "+s.fitted.length+"/3";
   const complete=r=>{if(!r)return;if(r.ok&&r.receipt)qualify(r);else show(r.message,r.ok?"notice":"blocked");};
   const glyph=(shape)=>{const e=make("span",null,"fragment-shape");e.dataset.shape=shape;return e;};
   nodeGrid.replaceChildren(...s.pieces.map(piece=>{
    const b=make("button",null,"practice-node repair-piece");b.type="button";b.dataset.piece=piece.id;b.dataset.shape=piece.shape;b.append(glyph(piece.shape));b.setAttribute("aria-label","Fragmento de borda "+piece.shape);b.disabled=s.fitted.some(f=>f.piece===piece.id);b.setAttribute("aria-pressed",String(s.selectedPiece===piece.id));let drag=null,handled=false;
    b.addEventListener("pointerdown",ev=>{if(b.disabled||ev.button!==0)return;drag={id:ev.pointerId,x:ev.clientX,y:ev.clientY};handled=false;try{b.setPointerCapture(ev.pointerId);}catch{};});
    b.addEventListener("pointermove",ev=>{if(!drag||drag.id!==ev.pointerId)return;if(Math.hypot(ev.clientX-drag.x,ev.clientY-drag.y)>8){b.classList.add("repair-dragging");b.style.transform="translate("+(ev.clientX-drag.x)+"px,"+(ev.clientY-drag.y)+"px)";}});
    b.addEventListener("pointerup",ev=>{if(!drag||drag.id!==ev.pointerId)return;drag=null;b.style.transform="";b.classList.remove("repair-dragging");const slot=doc.elementFromPoint(ev.clientX,ev.clientY)?.closest("[data-repair-slot]");if(slot){handled=true;ev.preventDefault();complete(current?.fitPiece(piece.id,slot.dataset.repairSlot));}});
    b.addEventListener("pointercancel",()=>{drag=null;b.style.transform="";b.classList.remove("repair-dragging");});
    b.addEventListener("click",()=>{if(!handled)complete(current?.selectPiece(piece.id));});return b;
   }));
   slotGrid.replaceChildren(...s.slots.map(slot=>{const b=make("button",null,"repair-slot");b.type="button";b.dataset.repairSlot=slot.id;b.dataset.shape=slot.shape;b.append(glyph(slot.shape));const occupied=s.fitted.some(f=>f.slot===slot.id);b.setAttribute("aria-label","Encaixe de borda "+slot.shape);b.dataset.occupied=String(occupied);b.disabled=occupied;b.addEventListener("click",()=>complete(current?.fitSelected(slot.id)));return b;}));
  }
  if(c.mode==="shape"){motionLabel.textContent=s.returning?"Altura do modelo":"Largura do modelo";motionNote.textContent="Conduza o contorno colorido até coincidir visualmente com o círculo de referência; confirme o eixo.";motionCommit.textContent=s.returning?"Conferir esfera":"Conferir largura";}
  else if(c.mode==="levitation"){motionLabel.textContent="Altura da ficha · "+(s.returning?"retorno à base":"elevação ao aro");motionNote.textContent=s.returning?"Desça suavemente até a base, sem saltar o percurso.":"Eleve suavemente até o aro visível; não ultrapasse o limite.";motionCommit.textContent=s.returning?"Confirmar retorno":"Confirmar altura";motion.style.setProperty("--band-start",s.returning?"0%":c.travel.min+"%");motion.style.setProperty("--band-end",s.returning?"5%":c.travel.max+"%");}
  else {motionLabel.textContent="Posição da ficha no trilho";motionNote.textContent="Arraste continuamente desde o início ou use as setas para mover a ficha. A marca indica o destino.";motionCommit.textContent="Confirmar chegada";}
  if(c.mode==="shield"){meter.setAttribute("aria-label","Avanço da perturbação fictícia");chargeNote.textContent="Ative antes da faixa azul, mantenha a película durante a passagem e solte logo depois. A perturbação move-se automaticamente.";hold.textContent="Sustentar película";}
  else {meter.setAttribute("aria-label","Força da conjuração");chargeNote.textContent="Segure e solte o comando na faixa marcada (toque, mouse, Enter ou Espaço).";}
  chargeStep.textContent=c.mode==="reconstruction"?"2 · Encaixes":c.mode==="shield"?"2 · Proteção":c.mode==="shape"?"2 · Proporções":c.mode==="levitation"?"2 · Leveza":c.mode==="pulse"?"2 · Pulsos "+s.pulses+"/"+c.pulses:c.mode==="translation"?"2 · Deslocamento":"2 · Dosagem";
  feedback.textContent=message;feedback.dataset.tone=tone;
  aim.value=String(s.aim);motion.value=String(s.motion);
  syncMeter();syncHeight();
 }
 function stopAnimation(){if(raf)win.cancelAnimationFrame(raf);raf=0;lastTime=null;}
 function tick(now){
  if(!dialog.open||!current||(current.config.mode!=="shield"&&!current.snapshot().holding)||current.snapshot().phase!=="charge"){stopAnimation();return;}
  if(lastTime!==null)current.advance(now-lastTime);lastTime=now;syncMeter();
  raf=win.requestAnimationFrame(tick);
 }
 function startHold(id){
  if(!dialog.open||!current?.beginCharge())return false;
  owner=id;hold.dataset.holding="true";hold.textContent=current.config.mode==="shield"?"Película ativa · mantenha até passar":"Solte na faixa marcada";
  feedback.textContent="";if(!raf){lastTime=win.performance.now();raf=win.requestAnimationFrame(tick);}syncMeter();return true;
 }
 function resetHold(){
  current?.abortCharge();owner=null;stopAnimation();hold.dataset.holding="false";hold.textContent="Segure para conjurar";syncMeter();
 }
 function finishHold(id){
  if(owner!==id||!current?.snapshot().holding)return;
  stopAnimation();owner=null;hold.dataset.holding="false";hold.textContent="Segure para conjurar";
  const done=current.releaseCharge();
  if(!done.ok||!done.receipt){show(done.message,done.ok?"notice":"blocked");if(current.config.mode==="shield"){lastTime=win.performance.now();raf=win.requestAnimationFrame(tick);}return;}
  qualify(done);
 }
 function qualify(done){
  // Close before returning to the existing world preflight. Recheck the
  // actor and room there; no achievement/effect is granted here.
  const expected=station,receipt=done.receipt;successPending=true;
  dialog.close("qualified");clearInput();onComplete(expected,receipt);
 }
 function cancel(){if(dialog.open){successPending=false;resetHold();dialog.close("cancelled");}}
 function open(target){
  if(dialog.open||doc.querySelector("dialog[open]"))return false;
  const c=createPracticeChallenge(target?.spell);if(!c)return false;
  clearInput();current=c;station=target;successPending=false;title.textContent=c.config.name+" · desafio de controle";
  object.textContent="Alvo físico: "+c.config.object;dialog.style.setProperty("--spell-color",c.config.color);
  aim.style.setProperty("--band-start",c.config.aim.min+"%");aim.style.setProperty("--band-end",c.config.aim.max+"%");
  dialog.dataset.mode=c.config.mode;dialog.dataset.spell=target.spell;
  if(c.config.charge){meter.style.setProperty("--band-start",c.config.charge.min+"%");meter.style.setProperty("--band-end",c.config.charge.max+"%");}
  if(c.config.travel){motion.style.setProperty("--band-start",c.config.travel.min+"%");motion.style.setProperty("--band-end",c.config.travel.max+"%");}
  resetHold();show();dialog.showModal();aim.focus({preventScroll:true});return true;
 }
 aim.addEventListener("input",()=>current?.aimAt(Number(aim.value)));
 align.addEventListener("click",()=>{
  if(!current||!dialog.open)return;const result=current.confirmAim();show(result.message,result.ok?"notice":"blocked");
  if(result.ok){(current.snapshot().phase==="nodes"?nodeGrid.querySelector("button"):current.snapshot().phase==="motion"?motion:hold).focus({preventScroll:true});if(current.config.mode==="shield"){lastTime=win.performance.now();raf=win.requestAnimationFrame(tick);}}
 });
 motion.addEventListener("input",()=>{const r=current?.moveAlong(Number(motion.value));if(!r?.ok&&current)show(r?.message,"blocked");else syncHeight();});
 motionCommit.addEventListener("click",()=>{const r=current?.confirmMotion();if(!r)return;if(r.ok&&r.receipt)qualify(r);else show(r.message,"blocked");});
 hold.addEventListener("pointerdown",event=>{
  if(event.button!==0||!startHold(event.pointerId))return;
  event.preventDefault();try{hold.setPointerCapture(event.pointerId);}catch{}
 });
 hold.addEventListener("pointerup",event=>{event.preventDefault();finishHold(event.pointerId);});
 hold.addEventListener("pointercancel",event=>{if(owner===event.pointerId){resetHold();if(dialog.open&&current?.config.mode==="shield"){lastTime=win.performance.now();raf=win.requestAnimationFrame(tick);}}});
 hold.addEventListener("lostpointercapture",event=>{if(owner===event.pointerId)resetHold();});
 // Main's game-level keyboard listener also owns Space. Capture before it
 // so the focused challenge button consumes Enter/Space only in this modal.
 win.addEventListener("keydown",event=>{
  if(!dialog.open||doc.activeElement!==hold||![" ","Enter"].includes(event.key))return;
  event.preventDefault();event.stopImmediatePropagation();if(!event.repeat)startHold("key:"+event.key);
 },true);
 win.addEventListener("keyup",event=>{
  if(!dialog.open||owner!=="key:"+event.key)return;
  event.preventDefault();event.stopImmediatePropagation();finishHold("key:"+event.key);
 },true);
 win.addEventListener("blur",()=>{if(dialog.open&&owner!==null)resetHold();});
 doc.addEventListener("visibilitychange",()=>{if(doc.hidden&&dialog.open)cancel();});
 close.addEventListener("click",cancel);
 dialog.addEventListener("cancel",event=>{event.preventDefault();cancel();});
 dialog.addEventListener("close",()=>{
  stopAnimation();owner=null;hold.dataset.holding="false";current=null;station=null;clearInput();
  if(!successPending)doc.getElementById("touchInteract")?.focus({preventScroll:true});
  successPending=false;
 });
 return {dialog,open,cancel};
}
