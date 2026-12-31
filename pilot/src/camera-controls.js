// Projection-only zoom. It never changes alpha, beta, radius, target, input basis
// or hardware render scale; the existing ArcRotateCamera follow stays authoritative.
export const CAMERA_ZOOM_MIN = .72;
export const CAMERA_ZOOM_MAX = 1.45;
const clampZoom = value => Math.max(CAMERA_ZOOM_MIN, Math.min(CAMERA_ZOOM_MAX, value));

export function cameraHalfHeight(aspect, interior, zoom=1) {
  const base = interior ? (aspect < .75 ? 10.0 : 8.7) : (aspect < .75 ? 10.4 : 9.2);
  return base / clampZoom(Number.isFinite(zoom) ? zoom : 1);
}

export function mountCameraControls({canvas, button, onZoom, allow=()=>true, allowGesture=()=>true, nearActive=()=>false, onNearZoom=()=>{}, onLook=()=>{}, zeroReserved=()=>false}) {
  let classicScale=1,nearScale=1;
  const currentScale=()=>nearActive()?nearScale:classicScale;
  const touches=new Map();
  let lastDistance=0,pinchLatched=false;
  const resetTouches=()=>{for(const id of touches.keys())try{if(canvas.hasPointerCapture?.(id))canvas.releasePointerCapture(id);}catch{}touches.clear();lastDistance=0;pinchLatched=false;};
  function update(value) {
    if (!Number.isFinite(value)) return;
    const next=clampZoom(value);
    if (next===currentScale()) return;
    if(nearActive()){nearScale=next;onNearZoom(next);}else{classicScale=next;onZoom(next);}
    renderLabel();
  }
  function renderLabel() {
    if (!button) return;
    const percent=Math.round(currentScale()*100)+"%";
    button.textContent=percent;
    button.setAttribute("aria-label","Zoom da câmera, "+percent+". Alternar aproximação.");
    button.setAttribute("title","Alternar zoom · roda do mouse / + e − / pinça · Home recentraliza o zoom; 0 antes de concluir a matrícula; depois, Refectio Minor.");
  }
  function distance() {
    const [a,b]=touches.values();
    return a&&b&&touches.size===2?Math.hypot(a.x-b.x,a.y-b.y):0;
  }
  function down(event) {
    if (!allow()||!allowGesture()||(event.pointerType!=="touch"&&!(nearActive()&&event.pointerType==="mouse"&&event.button===0))) return;
    touches.set(event.pointerId,{x:event.clientX,y:event.clientY});
    if(touches.size>1)pinchLatched=true;
    try { canvas.setPointerCapture(event.pointerId); } catch {}
    lastDistance=distance();
  }
  function move(event) {
    if (!touches.has(event.pointerId)) return;
    if (!allow()||!allowGesture()) {resetTouches();return;}
    const before=touches.get(event.pointerId);
    touches.set(event.pointerId,{x:event.clientX,y:event.clientY});
    const nextDistance=distance();
    if(nearActive()&&touches.size===1&&!pinchLatched){if(event.cancelable)event.preventDefault();onLook(event.clientX-before.x,event.clientY-before.y);}
    if (nextDistance>1&&lastDistance>1) {
      if (event.cancelable) event.preventDefault();
      update(currentScale()*nextDistance/lastDistance);
    }
    lastDistance=nextDistance;
  }
  function release(event) {
    if (touches.delete(event.pointerId)){lastDistance=distance();try{if(canvas.hasPointerCapture?.(event.pointerId))canvas.releasePointerCapture(event.pointerId);}catch{}}
    if(!touches.size)pinchLatched=false;
  }
  function wheel(event) {
    if (!allow()||!allowGesture()||event.ctrlKey||event.metaKey||!Number.isFinite(event.deltaY)) return;
    if (event.cancelable) event.preventDefault();
    const px=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?120:1);
    update(currentScale()*Math.exp(-Math.max(-240,Math.min(240,px))*.0016));
  }
  function keyboard(event) {
    if (!allow()||event.defaultPrevented||event.ctrlKey||event.metaKey||event.altKey) return;
    const target=event.target;
    if (target && (target.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
    const factor=event.key==="+"||event.key==="="?1.12:event.key==="-"||event.key==="_"?1/1.12:null;
    // Zero is also the tenth spell shortcut. After matriculation,
    // preserve it for Refectio Minor (including locked feedback); Home always resets the camera zoom.
    if(event.key==="0"&&zeroReserved())return;
    if (factor===null&&event.key!=="0"&&event.key!=="Home") return;
    if (event.cancelable) event.preventDefault();
    update(factor===null?1:currentScale()*factor);
  }
  function cycle() {
    if (!allow()) return;
    update(currentScale()>1.10?.80:currentScale()<.90?1:1.25);
  }
  function visibility() { if (document.hidden) resetTouches(); }
  // Listen only on the game canvas for gestures: the sibling virtual joystick
  // and HUD never contribute a pointer to this pinch recognizer.
  canvas.addEventListener("pointerdown",down,{passive:true});
  canvas.addEventListener("pointermove",move,{passive:false});
  for(const type of ["pointerup","pointercancel","lostpointercapture"]) canvas.addEventListener(type,release);
  canvas.addEventListener("wheel",wheel,{passive:false});
  window.addEventListener("keydown",keyboard);
  window.addEventListener("blur",resetTouches);
  document.addEventListener("visibilitychange",visibility);
  button?.addEventListener("click",cycle);
  renderLabel();
  return {
    get scale(){return currentScale();},
    cancelGesture:resetTouches,
    refresh({resetNear=false}={}){resetTouches();if(resetNear)nearScale=1;renderLabel();},
    dispose(){
      for(const [type,listener] of [["pointerdown",down],["pointermove",move],["pointerup",release],["pointercancel",release],["lostpointercapture",release],["wheel",wheel]]) canvas.removeEventListener(type,listener);
      window.removeEventListener("keydown",keyboard);
      window.removeEventListener("blur",resetTouches);
      document.removeEventListener("visibilitychange",visibility);
      button?.removeEventListener("click",cycle);
      resetTouches();
    }
  };
}

// Mode lives in the existing settings disclosure. No duplicate HUD, canvas,
// or gameplay input elements. Keyboard alternative deliberately avoids WASD,
// interaction, grimório, spell and panorama bindings.
export function mountLote8CameraMenu({controller,canvas,doc=document,win=window,allow=()=>true,refreshZoom=()=>{}}){
 const host=doc.getElementById("technicalHudControls"),panel=doc.getElementById("technicalHud");
 if(!host)return {refresh(){},dispose(){}};
 const button=doc.createElement("button");button.id="cameraNearMode";button.type="button";button.className="chip";
 const reset=doc.createElement("button");reset.id="cameraNearReset";reset.type="button";reset.className="chip";reset.textContent="Recentralizar";
 const up=doc.createElement("button");up.id="cameraLookUp";up.type="button";up.className="chip";up.textContent="Olhar para cima (U)";
 const label=doc.createElement("label");label.id="cameraSensitivityLabel";label.textContent="Sensibilidade";
 const select=doc.createElement("select");select.id="cameraLookSensitivity";select.setAttribute("aria-label","Sensibilidade de orientação");
 for(const [value,name] of [[.65,"Suave"],[1,"Normal"],[1.7,"Rápida"]]){const o=doc.createElement("option");o.value=String(value);o.textContent=name;select.append(o);}
 label.append(select);
 const note=doc.createElement("p");note.id="cameraNearNote";note.setAttribute("aria-live","polite");
 const anchor=doc.getElementById("cameraZoom");
 if(anchor){anchor.after(reset,up,label,note);}else host.append(reset,up,label,note);
 // Terceira pessoa visível no HUD (não enterrada em Opções) + paisagem.
 const rotate=doc.getElementById("cameraRotate");
 if(rotate?.parentElement)rotate.after(button);else host.append(button);
 const landscape=doc.createElement("button");landscape.id="landscapeMode";landscape.type="button";landscape.className="chip";landscape.textContent="Paisagem";
 landscape.setAttribute("aria-label","Tela cheia em paisagem");
 landscape.addEventListener("click",async()=>{
  try{await doc.documentElement.requestFullscreen?.();}catch{}
  try{await win.screen?.orientation?.lock?.("landscape");}catch{}
  note.textContent="Paisagem: se não girar, desative o bloqueio de rotação e gire o aparelho.";
 });
 button.after(landscape);
 let lastSignature="";
 function refresh(){
  const s=controller.snapshot(),near=s.mode==="near",signature=[near,s.available,s.reason,s.owner,s.transition,s.sensitivity,s.lookUpAvailable].join("|");
  if(signature===lastSignature)return;lastSignature=signature;
  button.textContent=near?"Voltar à câmera clássica":"Terceira pessoa";
  button.disabled=!near&&!s.available;button.setAttribute("aria-pressed",String(near));button.setAttribute("title",near?"Voltar à câmera clássica (C)":"Terceira pessoa (C)");
  reset.hidden=!near;up.hidden=!near||!s.lookUpAvailable;label.hidden=!near;
  select.value=String(s.sensitivity);
  note.textContent=near?"Analógico para andar · arraste o cenário para olhar · pinça ajusta zoom · R recentraliza":s.available?(s.reason==="blocked-no-safe-near-pose"?"Sem espaço seguro para aproximar. Afaste-se da parede.":"Toque para explorar atrás do personagem; arraste para olhar."):"Terceira pessoa indisponível neste ponto. Avance até uma área livre.";
  doc.body.classList.toggle("camera-near-mode",near);
  refreshZoom();
 }
 function toggle(){
  if(panel?.open)panel.open=false;
  if(!allow())return;
  controller.toggle();refresh();
  canvas.focus?.({preventScroll:true});
 }
 function center(){
  if(panel?.open)panel.open=false;
  if(!allow())return;
  controller.recenter();refreshZoom({resetNear:true});refresh();
  canvas.focus?.({preventScroll:true});
 }
 function lookUp(){if(panel?.open)panel.open=false;if(!allow())return;controller.lookUp?.();refresh();canvas.focus?.({preventScroll:true});}
 function change(){controller.setSensitivity(Number(select.value));refresh();}
 function keyboard(e){const t=e.target;if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||t?.isContentEditable||/^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(t?.tagName??"")||!allow())return;
  if(e.key.toLowerCase()==="c"){e.preventDefault();toggle();}
  else if(e.key.toLowerCase()==="r"&&controller.near){e.preventDefault();center();}
  else if(e.key.toLowerCase()==="u"&&controller.near&&controller.snapshot().lookUpAvailable){e.preventDefault();lookUp();}
 }
 const onPanel=()=>refresh();
 button.addEventListener("click",toggle);reset.addEventListener("click",center);up.addEventListener("click",lookUp);select.addEventListener("change",change);
 win.addEventListener("keydown",keyboard);panel?.addEventListener("toggle",onPanel);
 refresh();
 return {refresh,dispose(){win.removeEventListener("keydown",keyboard);panel?.removeEventListener("toggle",onPanel);button.remove();landscape.remove();reset.remove();up.remove();label.remove();note.remove();doc.body.classList.remove("camera-near-mode");}};
}
