import {magicReviewComposition} from "../lote8-cinematic-framing.js";
// Existing-scene integration of the read-only review. The off-map diorama
// is not a navigable sector; player, collision, clock and save remain intact.
import {ArcRotateCamera,Color4,Scene} from "@babylonjs/core";
import {quickSpellById} from "../quick-spells.js";
import {createLote8MagicReviewCutscene,reviewNarration} from "./lote8-magic-review.js";
const ANCHOR=Object.freeze({x:120,y:0,z:120});
const STYLE_ID="lote8-magic-review-style";
const UI_ID="lote8-magic-review-controls";
function ensureControls(doc,skip){
 if(!doc.getElementById(STYLE_ID)){
  const style=doc.createElement("style");style.id=STYLE_ID;style.textContent=`
  body.lote8-magic-review-active :is(#hud,#touch,#actions,#touchInteract,#miniMapPanel,#todayToggle,#journeyButton,#storyPanel,#todayPanel,#interactHint,#roomNotice,#scheduleChip,#clockChip,#status){visibility:hidden!important;pointer-events:none!important}
  #${UI_ID}[hidden]{display:none} #${UI_ID}{position:fixed;z-index:130;left:50%;transform:translateX(-50%);bottom:calc(14px + env(safe-area-inset-bottom));width:min(420px,calc(100% - 24px - env(safe-area-inset-left) - env(safe-area-inset-right)));box-sizing:border-box;border:1px solid #c6ab76b0;border-radius:15px;background:#102b3bef;color:#f8e8c7;padding:10px 13px;box-shadow:0 8px 28px #0009;font:13px/1.35 system-ui,sans-serif;display:grid;grid-template-columns:1fr auto;gap:7px;align-items:center}
  #${UI_ID} h2{font:700 17px Georgia,serif;color:#f4d79c;margin:0} #${UI_ID} p{font-size:11px;margin:4px 0 0;color:#d5e3e1}
  #${UI_ID} button{min-height:44px;min-width:80px;padding:8px 12px;border:1px solid #d6b878;border-radius:10px;background:#214957;color:#fff0cb;font-weight:800;cursor:pointer;touch-action:manipulation}
  #${UI_ID} button:focus-visible{outline:2px solid #a9e3e3;outline-offset:2px}
  @media(orientation:landscape) and (max-height:480px){#${UI_ID}{bottom:calc(8px + env(safe-area-inset-bottom));padding:6px 11px} #${UI_ID} h2{font-size:15px}}
  `;doc.head.append(style);
 }
 const panel=doc.createElement("section");panel.id=UI_ID;panel.hidden=true;panel.setAttribute("role","dialog");panel.setAttribute("aria-modal","true");panel.setAttribute("aria-labelledby","lote8MagicReviewTitle");
 const text=doc.createElement("div"),title=doc.createElement("h2"),description=doc.createElement("p"),button=doc.createElement("button"),disclaimer=doc.createElement("p");
 title.id="lote8MagicReviewTitle";description.id="lote8MagicReviewBeat";description.setAttribute("aria-live","polite");disclaimer.textContent="Revisão: nenhum progresso ou item é concedido.";text.append(title,description,disclaimer);
 button.id="lote8MagicReviewSkip";button.type="button";button.textContent="Voltar";button.setAttribute("aria-label","Encerrar revisão 3D");button.addEventListener("click",skip);panel.append(text,button);doc.body.append(panel);
 return {beat(spell,step){const next=reviewNarration(spell,step);if(description.textContent!==next)description.textContent=next;},show(spell){title.textContent=(quickSpellById(spell)?.name??"Magia")+" · revisão 3D";description.textContent=reviewNarration(spell,"establish");panel.hidden=false;doc.body.classList.add("lote8-magic-review-active");button.focus({preventScroll:true});},hide(){panel.hidden=true;doc.body.classList.remove("lote8-magic-review-active");},dispose(){panel.remove();doc.body.classList.remove("lote8-magic-review-active");}};
}
export function mountLote8MagicRuntime({scene,engine,camera,doc=document,getState,canStart=()=>true,captureInput=()=>null,freezeInput=()=>{},restoreInput=()=>{},onProjectionRestore=()=>{},onFeedback=()=>{},focusReturn=()=>{},reducedMotion=()=>false}={}){
 let cutscene=null,active=false,blend=0,reactionFocus=0,changedAspect=false,disposed=false,reviewTime=0,lastFrameTime=0;
 const reviewColor=new Color4(.046,.083,.12,1);
 let restoredPose=null;
 const controls=ensureControls(doc,()=>skip());
 const aspect=()=>engine.getRenderWidth()/Math.max(1,engine.getRenderHeight());
 function resize(){if(!active)return false;const a=Math.max(.12,aspect()),half=magicReviewComposition(blend,a,reducedMotion()===true,reactionFocus).halfHeight;
  camera.orthoTop=half;camera.orthoBottom=-half;camera.orthoLeft=-half*a;camera.orthoRight=half*a;return true;}
 function position(frame={blend:0}){
  blend=frame.blend??0;reactionFocus=frame.focus??0;if(frame.spell&&frame.beat)controls.beat(frame.spell,frame.beat);camera.mode=ArcRotateCamera.ORTHOGRAPHIC_CAMERA;camera.inertialAlphaOffset=0;camera.inertialBetaOffset=0;camera.inertialRadiusOffset=0;
  const shot=magicReviewComposition(blend,aspect(),reducedMotion()===true,reactionFocus);
  camera.lowerBetaLimit=.82;camera.upperBetaLimit=1.23;camera.alpha=shot.alpha;camera.beta=shot.beta;camera.radius=shot.radius;
  camera.target.set(ANCHOR.x+shot.targetX,ANCHOR.y+shot.targetY,ANCHOR.z);scene.clearColor.copyFrom(reviewColor);scene.fogMode=Scene.FOGMODE_NONE;resize();
 }
 function restoreCamera(s){if(!s)return;changedAspect=Math.abs(aspect()-s.aspect)>.005;
  camera.mode=s.mode;camera.lowerBetaLimit=s.lowerBetaLimit;camera.upperBetaLimit=s.upperBetaLimit;camera.alpha=s.alpha;camera.beta=s.beta;camera.radius=s.radius;
  camera.fov=s.fov;camera.minZ=s.minZ;camera.maxZ=s.maxZ;camera.target.copyFrom(s.target);
  camera.orthoTop=s.top;camera.orthoBottom=s.bottom;camera.orthoLeft=s.left;camera.orthoRight=s.right;
  camera.inertialAlphaOffset=s.inertialAlphaOffset;camera.inertialBetaOffset=s.inertialBetaOffset;camera.inertialRadiusOffset=s.inertialRadiusOffset;
  scene.clearColor.copyFrom(s.clear);scene.fogMode=s.fog;restoredPose=s;
 }
 function session(){
  const rm=reducedMotion()===true;
  return createLote8MagicReviewCutscene(scene,{anchor:ANCHOR,reducedMotion:rm,
   cameraAdapter:{capture:()=>({mode:camera.mode,alpha:camera.alpha,beta:camera.beta,radius:camera.radius,fov:camera.fov,minZ:camera.minZ,maxZ:camera.maxZ,
    lowerBetaLimit:camera.lowerBetaLimit,upperBetaLimit:camera.upperBetaLimit,target:camera.target.clone(),top:camera.orthoTop,bottom:camera.orthoBottom,left:camera.orthoLeft,right:camera.orthoRight,
    inertialAlphaOffset:camera.inertialAlphaOffset,inertialBetaOffset:camera.inertialBetaOffset,inertialRadiusOffset:camera.inertialRadiusOffset,
    clear:scene.clearColor.clone(),fog:scene.fogMode,aspect:aspect()}),frame:position,restore:restoreCamera},
   inputAdapter:{capture:captureInput,freeze:freezeInput,restore:restoreInput},
   onState:s=>{
    if(s.active){active=true;controls.show(s.spell);position({blend:0});}
    else{active=false;controls.hide();if(changedAspect)onProjectionRestore();changedAspect=false;focusReturn();
     const ended=cutscene;cutscene=null;queueMicrotask(()=>ended?.dispose());}
   }});
 }
 function start(spell,now=performance.now()){
  if(disposed||active||cutscene||!canStart()){onFeedback("Conclua a interação atual antes de iniciar a revisão.");return false;}
  try{reviewTime=lastFrameTime=now;cutscene=session();const result=cutscene.start(spell,getState(),reviewTime);if(!result?.ok){onFeedback(result?.message??"Revisão indisponível.");cutscene?.dispose();cutscene=null;return false;}return true;}
  catch{try{cutscene?.dispose();}finally{cutscene=null;active=false;controls.hide();}onFeedback("A revisão não pôde ser exibida. Seus controles foram restaurados.");return false;}
 }
 function failed(){try{cutscene?.dispose();}catch{}finally{cutscene=null;active=false;controls.hide();}onFeedback("A revisão foi interrompida; sua jornada não mudou.");return false;}
 function update(now){
  if(!active)return false;
  // Do not skip all intermediate poses on a slow mobile renderer. Advance
  // visual time only by a bounded amount per actual rendered frame. The
  // visible Voltar control remains available throughout.
  const delta=Math.max(0,Math.min(150,Number.isFinite(now-lastFrameTime)?now-lastFrameTime:0));
  lastFrameTime=now;reviewTime+=delta;
  try{return cutscene?.update(reviewTime)??false;}catch{return failed();}
 }
 function skip(){if(!active)return false;try{return cutscene?.skip()??false;}catch{return failed();}}
 function dispose(){if(disposed)return;try{cutscene?.dispose();}finally{cutscene=null;active=false;disposed=true;controls.dispose();}}
 return {start,update,skip,resize,dispose,get active(){return active;},status:()=>({active,review:cutscene?.status()??null,restored:!!restoredPose})};
}
