// Projection-only zoom. It never changes alpha, beta, radius, target, input basis
// or hardware render scale; the existing ArcRotateCamera follow stays authoritative.
export const CAMERA_ZOOM_MIN = .72;
export const CAMERA_ZOOM_MAX = 1.45;
const clampZoom = value => Math.max(CAMERA_ZOOM_MIN, Math.min(CAMERA_ZOOM_MAX, value));

export function cameraHalfHeight(aspect, interior, zoom=1) {
  const base = interior ? (aspect < .75 ? 10.0 : 8.7) : (aspect < .75 ? 10.4 : 9.2);
  return base / clampZoom(Number.isFinite(zoom) ? zoom : 1);
}

export function mountCameraControls({canvas, button, onZoom, allow=()=>true}) {
  let scale=1;
  const touches=new Map();
  let lastDistance=0;
  const resetTouches=()=>{touches.clear();lastDistance=0;};
  function update(value) {
    if (!Number.isFinite(value)) return;
    const next=clampZoom(value);
    if (next===scale) return;
    scale=next;
    renderLabel();
    onZoom(scale);
  }
  function renderLabel() {
    if (!button) return;
    const percent=Math.round(scale*100)+"%";
    button.textContent=percent;
    button.setAttribute("aria-label","Zoom da câmera, "+percent+". Alternar aproximação.");
  }
  function distance() {
    const [a,b]=touches.values();
    return a&&b&&touches.size===2?Math.hypot(a.x-b.x,a.y-b.y):0;
  }
  function down(event) {
    if (event.pointerType!=="touch"||!allow()) return;
    touches.set(event.pointerId,{x:event.clientX,y:event.clientY});
    try { canvas.setPointerCapture(event.pointerId); } catch {}
    lastDistance=distance();
  }
  function move(event) {
    if (!touches.has(event.pointerId)) return;
    if (!allow()) {resetTouches();return;}
    touches.set(event.pointerId,{x:event.clientX,y:event.clientY});
    const nextDistance=distance();
    if (nextDistance>1&&lastDistance>1) {
      if (event.cancelable) event.preventDefault();
      update(scale*nextDistance/lastDistance);
    }
    lastDistance=nextDistance;
  }
  function release(event) {
    if (touches.delete(event.pointerId)) lastDistance=distance();
  }
  function wheel(event) {
    if (!allow()||event.ctrlKey||event.metaKey||!Number.isFinite(event.deltaY)) return;
    if (event.cancelable) event.preventDefault();
    const px=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?120:1);
    update(scale*Math.exp(-Math.max(-240,Math.min(240,px))*.0016));
  }
  function keyboard(event) {
    if (!allow()||event.ctrlKey||event.metaKey||event.altKey) return;
    const target=event.target;
    if (target && (target.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
    const factor=event.key==="+"||event.key==="="?1.12:event.key==="-"||event.key==="_"?1/1.12:null;
    if (factor===null&&event.key!=="0") return;
    if (event.cancelable) event.preventDefault();
    update(factor===null?1:scale*factor);
  }
  function cycle() {
    if (!allow()) return;
    update(scale>1.10?.80:scale<.90?1:1.25);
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
    get scale(){return scale;},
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
