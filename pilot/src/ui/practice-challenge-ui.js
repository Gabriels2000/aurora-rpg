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
 const motionCommit=make("button","practiceMotionCommit","practice-primary");motionCommit.type="button";motionCommit.textContent="Confirmar chegada";motionPanel.append(motionLabel,motion,motionNote,motionCommit);
 const chargePanel=make("section","practiceChargePanel");const meter=make("div","practiceMeter","practice-meter");meter.setAttribute("role","progressbar");meter.setAttribute("aria-label","Força da conjuração");meter.setAttribute("aria-valuemin","0");meter.setAttribute("aria-valuemax","100");meter.setAttribute("aria-valuenow","0");
 const meterFill=make("span",null,"practice-meter-fill"),meterZone=make("span",null,"practice-meter-zone"),meterNeedle=make("span",null,"practice-meter-needle");meter.append(meterFill,meterZone,meterNeedle);
 const chargeNote=make("p",null,"practice-detail");chargeNote.textContent="Segure e solte o comando na faixa marcada (toque, mouse, Enter ou Espaço).";
 const hold=make("button","practiceHold","practice-primary");hold.type="button";hold.textContent="Segure para conjurar";hold.setAttribute("aria-describedby","practiceChallengeInstruction");
 chargePanel.append(meter,chargeNote,hold);
 const feedback=make("p","practiceChallengeFeedback","practice-feedback");feedback.setAttribute("role","status");feedback.setAttribute("aria-live","polite");
 dialog.append(header,object,steps,instruction,aimPanel,motionPanel,chargePanel,feedback);doc.body.append(dialog);
 let current=null,station=null,raf=0,lastTime=null,owner=null,successPending=false;
 function syncMeter(){
  const s=current?.snapshot();if(!s)return;
  const position=s.charge.toFixed(1);meter.style.setProperty("--energy",position+"%");meter.dataset.energy=position;
  meter.setAttribute("aria-valuenow",String(Math.round(s.charge)));
 }
 function show(message="",tone="notice"){
  if(!current)return;
  const c=current.config,s=current.snapshot(),isAim=s.phase==="aim";
  aimStep.classList.toggle("practice-active",isAim);aimStep.classList.toggle("practice-done",!isAim);
  chargeStep.classList.toggle("practice-active",!isAim);
  aimPanel.hidden=!isAim;motionPanel.hidden=s.phase!=="motion";chargePanel.hidden=s.phase!=="charge";
  instruction.textContent=isAim?c.aimTask:c.chargeTask;
  chargeStep.textContent=c.mode==="pulse"?"2 · Pulsos "+s.pulses+"/"+c.pulses:c.mode==="translation"?"2 · Deslocamento":"2 · Dosagem";
  feedback.textContent=message;feedback.dataset.tone=tone;
  aim.value=String(s.aim);motion.value=String(s.motion);
  syncMeter();
 }
 function stopAnimation(){if(raf)win.cancelAnimationFrame(raf);raf=0;lastTime=null;}
 function tick(now){
  if(!dialog.open||!current?.snapshot().holding){stopAnimation();return;}
  if(lastTime!==null)current.advance(now-lastTime);lastTime=now;syncMeter();
  raf=win.requestAnimationFrame(tick);
 }
 function startHold(id){
  if(!dialog.open||!current?.beginCharge())return false;
  owner=id;hold.dataset.holding="true";hold.textContent="Solte na faixa marcada";
  feedback.textContent="";lastTime=win.performance.now();raf=win.requestAnimationFrame(tick);syncMeter();return true;
 }
 function resetHold(){
  current?.abortCharge();owner=null;stopAnimation();hold.dataset.holding="false";hold.textContent="Segure para conjurar";syncMeter();
 }
 function finishHold(id){
  if(owner!==id||!current?.snapshot().holding)return;
  stopAnimation();owner=null;hold.dataset.holding="false";hold.textContent="Segure para conjurar";
  const done=current.releaseCharge();
  if(!done.ok||!done.receipt){show(done.message,done.ok?"notice":"blocked");return;}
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
  if(result.ok)(current.snapshot().phase==="motion"?motion:hold).focus({preventScroll:true});
 });
 motion.addEventListener("input",()=>{const r=current?.moveAlong(Number(motion.value));if(!r?.ok&&current)show(r?.message,"blocked");});
 motionCommit.addEventListener("click",()=>{const r=current?.confirmMotion();if(!r)return;if(r.ok&&r.receipt)qualify(r);else show(r.message,"blocked");});
 hold.addEventListener("pointerdown",event=>{
  if(event.button!==0||!startHold(event.pointerId))return;
  event.preventDefault();try{hold.setPointerCapture(event.pointerId);}catch{}
 });
 hold.addEventListener("pointerup",event=>{event.preventDefault();finishHold(event.pointerId);});
 hold.addEventListener("pointercancel",event=>{if(owner===event.pointerId)resetHold();});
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
