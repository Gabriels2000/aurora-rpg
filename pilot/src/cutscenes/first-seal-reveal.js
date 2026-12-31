// The original seal reveal uses the real, already unlocked basement corridor.
// Narrative and permissions are committed by the caller before this read-only shot.
import {ArcRotateCamera,Vector3} from "@babylonjs/core";
import {RESEARCH_ACTORS} from "../research-data.js";
import {researchAction,researchCoherent} from "../research-engine.js";
const seal=RESEARCH_ACTORS.find(a=>a.id==="research-seal");
const ROOM=seal.room;
export const FIRST_SEAL_REVEAL_MS=5600;
const frames=[
 {at:0,title:"Os dez sinais",text:"A inscrição física da Primeira Luz responde a Clarus."},
 {at:1800,title:"O primeiro selo",text:"Na ala Oeste, a Câmara da Primeira Luz está liberada."},
 {at:3650,title:"O Altar dos Oito Selos",text:"Na ala Leste, o Altar está acessível. Os outros sete selos continuam fechados."}
];
const p=(x,y,z)=>({x,y,z});
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const mix=(a,b,t)=>p(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,a.z+(b.z-a.z)*t);
const smooth=t=>t*t*(3-2*t);
export function firstSealPose(ms,player,reducedMotion=false){
 const side=player.x<=0?1:-1;
 // Entire movement stays in the central 7.8 m corridor; no camera or
 // character relocation into either room. The inscription is at (0,.07,-35).
 const shots=[
 {eye:p(side*1.75,2.5,-32.5),look:p(0,.2,-35),fov:.74},
 {eye:p(1.6,2.1,-32.8),look:p(-3.7,1.4,-35),fov:.94},
 {eye:p(-1.6,2.1,-32.8),look:p(3.7,1.4,-35),fov:.94}
 ];
 const t=clamp(ms,0,FIRST_SEAL_REVEAL_MS),i=t>=3650?2:t>=1800?1:0;
 if(reducedMotion)return {...shots[i],beat:frames[i]}; // three static cuts, no animated camera.
 const next=t<1800?1:2,from=next-1,start=frames[from].at,end=frames[next].at;
 const portion=smooth(clamp((t-start-650)/(end-start-650),0,1));
 return {eye:mix(shots[from].eye,shots[next].eye,portion),look:mix(shots[from].look,shots[next].look,portion),fov:shots[from].fov+(shots[next].fov-shots[from].fov)*portion,beat:frames[i]};
}
const keys=["mode","alpha","beta","radius","fov","minZ","maxZ","lowerAlphaLimit","upperAlphaLimit","lowerBetaLimit","upperBetaLimit","lowerRadiusLimit","upperRadiusLimit","orthoTop","orthoBottom","orthoLeft","orthoRight","inertialAlphaOffset","inertialBetaOffset","inertialRadiusOffset"];
export function firstSealRevealEligible(previous,context){
 const r=context?.progress?.research,f=context?.facts,old=previous?.research,where=context?.position,plan=context?.plan;
 if(!r?.seal||old?.seal||!f||previous?.guardian?.reported!==true||context.progress.guardian?.reported!==true||context.room!==ROOM||context.actor!==seal.id||
 ![where?.x,where?.y,where?.z].every(Number.isFinite)||Math.abs(where.y)>.25||Math.hypot(where.x-seal.x,where.z-seal.z)>seal.radius||typeof context.isBlocked!=="function"||context.isBlocked(where.x,where.z))return false;
 if(!researchCoherent(old,true,f)||!researchCoherent(r,true,f))return false;
 const replay=researchAction(old,true,f,{actor:seal.id,type:"cast",spell:"clarus"});
 if(!replay.sealOpened||!replay.changed||JSON.stringify(replay.research)!==JSON.stringify(r))return false;
 return plan?.id===ROOM&&plan.accessible===true&&["camara_da_primeira_luz","altar_dos_oito_selos"].every(id=>plan.rooms?.some(r=>r.id===id&&!r.locked)&&plan.doors?.some(d=>d.roomId===id&&!d.locked));
}
function mountControls(doc,skip){
 const style=doc.createElement("style");style.textContent="body.first-seal-cinematic :is(#aurora-corner-hud,#hud,#touch,#actions,#touchInteract,#miniMapPanel,#todayToggle,#journeyButton,#storyPanel,#todayPanel,#interactHint,#roomNotice,#scheduleChip,#clockChip,#status){visibility:hidden!important;pointer-events:none!important}";doc.head.append(style);
 const panel=doc.createElement("section"),title=doc.createElement("h2"),text=doc.createElement("p"),button=doc.createElement("button");
 panel.id="firstSealReveal";panel.hidden=true;panel.setAttribute("role","dialog");panel.setAttribute("aria-modal","true");title.id="firstSealTitle";panel.setAttribute("aria-labelledby",title.id);
 panel.style.cssText="position:fixed;z-index:140;left:50%;transform:translateX(-50%);bottom:calc(12px + env(safe-area-inset-bottom));width:min(460px,calc(100% - 28px));box-sizing:border-box;padding:8px 14px;border:1px solid #d2b77d;border-radius:12px;background:#123645ef;color:#f9edd2;font:14px/1.3 system-ui";
 title.style.cssText="margin:0;font:700 18px Georgia;color:#ecd39c";text.style.margin="6px 0";text.setAttribute("aria-live","polite");button.type="button";button.textContent="Pular / voltar";button.style.cssText="min-height:44px;border:1px solid #ddc18a;border-radius:8px;background:#204f60;color:#fff1cc;padding:6px 15px";button.addEventListener("click",skip);panel.append(title,text,button);doc.body.append(panel);
 return {show(){panel.hidden=false;doc.body.classList.add("first-seal-cinematic");button.focus({preventScroll:true});},beat(b){if(title.textContent!==b.title)title.textContent=b.title;if(text.textContent!==b.text)text.textContent=b.text;},hide(){panel.hidden=true;doc.body.classList.remove("first-seal-cinematic");},dispose(){panel.remove();style.remove();doc.body.classList.remove("first-seal-cinematic");}};
}
export function mountFirstSealReveal({scene,camera,doc=globalThis.document,getContext,canStart=()=>true,captureInput=()=>null,freezeInput=()=>{},restoreInput=()=>{},reducedMotion=()=>false,onProjectionRestore=()=>{},focusReturn=()=>{},onFeedback=()=>{},controlsFactory=mountControls}={}){
 let active=false,disposed=false,used=false,saved=null,input=null,captured=false,elapsed=0,began=0,player=null,rm=false;
 const controls=controlsFactory(doc,()=>skip()),aspect=()=>scene.getEngine().getRenderWidth()/Math.max(1,scene.getEngine().getRenderHeight());
 function view(){
  const q=firstSealPose(elapsed,player,rm);
  camera.mode=ArcRotateCamera.PERSPECTIVE_CAMERA;camera.minZ=.1;camera.fov=q.fov;
  for(const k of ["Alpha","Beta","Radius"]){camera["lower"+k+"Limit"]=null;camera["upper"+k+"Limit"]=null;}
  for(const k of ["Alpha","Beta","Radius"])camera["inertial"+k+"Offset"]=0;
  camera.setTarget(new Vector3(q.look.x,q.look.y,q.look.z));camera.setPosition(new Vector3(q.eye.x,q.eye.y,q.eye.z));controls.beat(q.beat);
 }
 function finish(){
  if(!active)return false;active=false;const old=saved;saved=null;
  try{if(old){for(const k of keys)camera[k]=old[k];camera.target.copyFrom(old.target);camera.getViewMatrix(true);}}
  finally{try{if(captured)restoreInput(input);}finally{captured=false;input=null;try{controls.hide();}finally{if(old&&Math.abs(aspect()-old.aspect)>.005)onProjectionRestore();focusReturn();}}}
  return true;
 }
 function fail(){try{finish();}catch{}onFeedback("A cena não pôde ser exibida. A conquista e os controles permanecem intactos.");return false;}
 function start({previousProgress,sealOpened=false,now=performance.now()}={}){
  if(disposed||used||active||!sealOpened||!canStart()||scene.activeCamera!==camera)return false;
  const ctx=getContext?.();if(!firstSealRevealEligible(previousProgress,ctx))return false;
  player={...ctx.position};rm=reducedMotion()===true;elapsed=0;began=now;
  try{saved=Object.fromEntries(keys.map(k=>[k,camera[k]]));saved.target=camera.target.clone();saved.aspect=aspect();active=true;input=captureInput();captured=true;freezeInput();controls.show();view();used=true;return true;}catch{return fail();}
 }
 function update(now){
  if(!active)return false;if(scene.activeCamera!==camera)return finish();
  elapsed=clamp(Number.isFinite(now-began)?now-began:elapsed,0,FIRST_SEAL_REVEAL_MS);
  try{if(elapsed>=FIRST_SEAL_REVEAL_MS)return finish();view();return true;}catch{return fail();}
 }
 function skip(){return finish();}
 function dispose(){if(disposed)return;try{finish();}finally{disposed=true;controls.dispose();}}
 return {start,update,skip,dispose,get active(){return active;},status:()=>({active,elapsed,beat:active?firstSealPose(elapsed,player,rm).beat.title:null})};
}
