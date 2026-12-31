// Cinematic epilogue over the real reception/diretoria geometry. No scene
// resources, game state changes, animation assets or external dependencies.
import {ArcRotateCamera,Vector3} from "@babylonjs/core";
import {year1DepartureDone,YEAR1_DEPARTURE_ANCHORS} from "../year1-departure.js";
const actor=YEAR1_DEPARTURE_ANCHORS[1];
export const YEAR1_ENDING_DURATION=6000;
const beats=[
 {time:0,title:"O primeiro ano",text:"Aldren Valemont recebe Gabriel na Diretoria."},
 {time:1800,title:"Registro de conclusão",text:"O boletim e o registro do primeiro ano foram conferidos."},
 {time:3600,title:"Carta de Aldren",text:"Gabriel, leve consigo a coragem de investigar, o cuidado de proteger e a curiosidade de aprender. O próximo ciclo espera por você."}
];
const point=(x,y,z)=>({x,y,z});
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const mix=(a,b,t)=>point(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,a.z+(b.z-a.z)*t);
const smooth=t=>t*t*(3-2*t);
const finite=p=>[p?.x,p?.y,p?.z].every(Number.isFinite);
export function year1EndingPose(ms,player,reducedMotion=false){
 const side=player.x<actor.x?1:-1;
 // The existing director is behind the desk at (7,-20.84). The existing
 // open folio sits on the desk at (7,1.2,-19.81); no invented diploma mesh.
 // Every camera key and interpolated segment stays in the interior clear
 // strip in front of the desk, away from walls and canopy.
 const px=clamp(player.x,5.55,8.45),pz=clamp(player.z,-19.0,-16.9);
 const frames=[
  {eye:point(7+side*1.95,2.65,-16.3),look:point((px+7)/2,1.25,(pz-20.2)/2),fov:.84},
  {eye:point(7+side*.48,2.35,-18.35),look:point(7,1.22,-19.81),fov:.60},
  {eye:point(7+side*1.68,2.38,-17.07),look:point((px+7)/2,1.38,(pz-20.84)/2),fov:.80}
 ];
 const t=clamp(ms,0,YEAR1_ENDING_DURATION),beat=t>=3600?2:t>=1800?1:0;
 if(reducedMotion)return {...frames[0],beat:beats[beat]};
 const i=t<1800?0:1,portion=smooth(clamp((t-i*1800)/1800,0,1));
 return {eye:mix(frames[i].eye,frames[i+1].eye,portion),look:mix(frames[i].look,frames[i+1].look,portion),fov:frames[i].fov+(frames[i+1].fov-frames[i].fov)*portion,beat:beats[beat]};
}
const cameraKeys=["mode","alpha","beta","radius","fov","minZ","maxZ","lowerBetaLimit","upperBetaLimit","lowerAlphaLimit","upperAlphaLimit","lowerRadiusLimit","upperRadiusLimit","orthoTop","orthoBottom","orthoLeft","orthoRight","inertialAlphaOffset","inertialBetaOffset","inertialRadiusOffset"];
function mountControls(doc,skip){
 const style=doc.createElement("style");style.textContent="body.year1-ending-active :is(#aurora-corner-hud,#hud,#touch,#actions,#touchInteract,#miniMapPanel,#todayToggle,#journeyButton,#storyPanel,#todayPanel,#interactHint,#roomNotice,#scheduleChip,#clockChip,#status){visibility:hidden!important;pointer-events:none!important}";doc.head.append(style);
 const panel=doc.createElement("section"),title=doc.createElement("h2"),description=doc.createElement("p"),button=doc.createElement("button");
 panel.id="year1EndingControls";panel.hidden=true;panel.setAttribute("role","dialog");panel.setAttribute("aria-modal","true");title.id="year1EndingTitle";panel.setAttribute("aria-labelledby",title.id);
 panel.style.cssText="position:fixed;z-index:140;left:50%;transform:translateX(-50%);bottom:calc(12px + env(safe-area-inset-bottom));width:min(470px,calc(100% - 30px));box-sizing:border-box;padding:10px 14px;border:1px solid #d4b879;border-radius:12px;background:#172d3bed;color:#f8e8c7;font:14px/1.35 system-ui";
 title.style.cssText="margin:0;color:#ecd29e;font:700 18px Georgia";description.style.margin="5px 0";description.setAttribute("aria-live","polite");
 button.type="button";button.textContent="Pular / voltar";button.style.cssText="min-height:44px;border:1px solid #d4b879;border-radius:8px;background:#244d5a;color:#fff0cc;padding:6px 15px";button.addEventListener("click",skip);
 panel.append(title,description,button);doc.body.append(panel);
 return {show(){doc.body.classList.add("year1-ending-active");panel.hidden=false;button.focus({preventScroll:true});},beat(b){if(title.textContent!==b.title)title.textContent=b.title;if(description.textContent!==b.text)description.textContent=b.text;},hide(){panel.hidden=true;doc.body.classList.remove("year1-ending-active");},dispose(){panel.remove();style.remove();doc.body.classList.remove("year1-ending-active");}};
}
export function mountYear1Ending({scene,camera,doc=globalThis.document,getContext,canStart=()=>true,captureInput=()=>null,freezeInput=()=>{},restoreInput=()=>{},reducedMotion=()=>false,onProjectionRestore=()=>{},focusReturn=()=>{},onFeedback=()=>{},controlsFactory=mountControls}={}){
 let active=false,disposed=false,clock=0,last=0,pose=null,input=null,player=null,rm=false,receipt=null,cameraCaptured=false,inputCaptured=false;
 const controls=controlsFactory(doc,()=>skip()), aspect=()=>scene.getEngine().getRenderWidth()/Math.max(1,scene.getEngine().getRenderHeight());
 function shot(){
  const p=year1EndingPose(clock,player,rm);
  // Director office cutaway has an upper-wall envelope designed around
  // the validated classical view. The previous low perspective ray showed
  // only clear colour on actual browser capture. Use the real elevated
  // diorama camera with a gentle optical push-in and cutaway preserved.
  // Keep the proven exploration projection and height. In the current
  // hall, the actual classic camera uses beta≈1.16; the earlier hard-coded
  // .94 plus a tight crop produced an all-clear frame in Chromium.
  const classic=pose?.mode===ArcRotateCamera.ORTHOGRAPHIC_CAMERA;
  const baseHalf=classic&&Number.isFinite(pose.orthoTop)&&pose.orthoTop>=3?pose.orthoTop:7.2;
  const half=baseHalf*(.84+(p.fov-.84)*.44),ratio=aspect();
  camera.mode=ArcRotateCamera.ORTHOGRAPHIC_CAMERA;camera.minZ=.10;camera.maxZ=Math.max(100,Number(pose?.maxZ)||100);
  camera.lowerBetaLimit=null;camera.upperBetaLimit=null;camera.lowerAlphaLimit=null;camera.upperAlphaLimit=null;camera.lowerRadiusLimit=null;camera.upperRadiusLimit=null;
  camera.inertialAlphaOffset=0;camera.inertialBetaOffset=0;camera.inertialRadiusOffset=0;
  // Use the same target vector mutation as normal camera follow, without
  // setTarget's implicit angle/radius recalculation.
  const blend=.35;
  const aim=point(player.x+(p.look.x-player.x)*blend,classic?pose.target.y:1.84,player.z+(p.look.z-player.z)*blend);
  if(!finite(aim)||![half,ratio].every(Number.isFinite))throw Error("Invalid cinematic camera coordinates");
  camera.target.copyFromFloats(aim.x,aim.y,aim.z);
  camera.alpha=classic?pose.alpha:Math.PI/2-.16;camera.beta=classic?pose.beta:1.16;camera.radius=classic?pose.radius:22;
  camera.orthoTop=half;camera.orthoBottom=-half;camera.orthoRight=half*ratio;camera.orthoLeft=-half*ratio;
  camera.getViewMatrix(true);camera.getProjectionMatrix(true);
  controls.beat(p.beat);
 }
 function finish(){
  if(!active)return false;active=false;
  const old=pose;pose=null;
  try{if(cameraCaptured&&old){for(const k of cameraKeys)camera[k]=old[k];camera.target.copyFrom(old.target);camera.getViewMatrix(true);}}
  finally{cameraCaptured=false;
   try{if(inputCaptured)restoreInput(input);}finally{inputCaptured=false;input=null;
    try{controls.hide();}finally{if(old&&Math.abs(aspect()-old.aspect)>.005)onProjectionRestore();focusReturn();}
   }
  }
  return true;
 }
 function start({completed=false,now=performance.now()}={}){
  if(disposed||active||!completed||!canStart()||scene.activeCamera!==camera)return false;
  const c=getContext?.(), p=c?.position;
  // Canonical receipt and physical presence both mandatory. Call once only
  // after successful save at the final director confirmation.
  if(!c||c.room!==actor.room||c.actor!==actor.actor||!finite(p)||Math.abs(p.y)>.25||Math.hypot(p.x-actor.x,p.z-actor.z)>actor.radius||typeof c.isBlocked!=="function"||c.isBlocked(p.x,p.z)||!year1DepartureDone(c.progress??{},c.facts??{}))return false;
  const id=JSON.stringify(c.progress.year1Departure.records);if(id===receipt)return false;
  // Babylon Vector3 exposes x/y/z through getters, not enumerable fields.
  // A spread copied _x/_y/_z and poisoned the actual cinematic target.
  player=point(p.x,p.y,p.z);rm=reducedMotion()===true;clock=0;last=now;
  try{
   pose=Object.fromEntries(cameraKeys.map(k=>[k,camera[k]]));pose.target=camera.target.clone();pose.aspect=aspect();cameraCaptured=true;
   active=true;input=captureInput();inputCaptured=true;freezeInput();controls.show();shot();receipt=id;return true;
  }catch{try{finish();}catch{}onFeedback("A cena não foi exibida; o registro permanece intacto.");return false;}
 }
 function update(now){
  if(!active)return false;
  if(scene.activeCamera!==camera)return finish();
  // Real elapsed time, independent of frame rate, with no calendar effect.
  // Skip is immediately available; the caller cancels on visibility loss.
  clock+=Math.max(0,Math.min(YEAR1_ENDING_DURATION,Number.isFinite(now-last)?now-last:0));last=now;
  try{if(clock>=YEAR1_ENDING_DURATION)return finish();shot();return true;}catch{try{finish();}catch{}onFeedback("Cena interrompida. Seu encerramento não mudou.");return false;}
 }
 function skip(){return finish();}
 function dispose(){if(disposed)return;try{finish();}finally{disposed=true;controls.dispose();}}
 return {start,update,skip,dispose,get active(){return active;},status:()=>({active,elapsed:clock,beat:active?year1EndingPose(clock,player,rm).beat.title:null})};
}
