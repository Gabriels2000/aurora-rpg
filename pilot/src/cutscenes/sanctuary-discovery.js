// First legitimate doorway entrance, a visual-only tour of the existing
// sanctuary. Camera cuts never change Gabriel's position or unlock content.
import {ArcRotateCamera,Vector3} from "@babylonjs/core";
import {SANCTUARY_ID,SANCTUARY_PORTAL,SANCTUARY_SPAWN,sanctuaryPlan,sanctuaryHeight,sanctuaryBlocked} from "../sanctuary-plan.js";
import {districtAuthorized} from "../outdoor-districts.js";
import {expeditionCount} from "../sanctuary-expedition.js";
export const SANCTUARY_DISCOVERY_MS=6400;
export const SANCTUARY_PRESENTATION_KEY="aurora-presentation-sanctuary-seen-v1";
const F=Object.freeze, p=(x,y,z)=>({x,y,z}),clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),ss=t=>t*t*(3-2*t);
const mix=(a,b,t)=>p(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,a.z+(b.z-a.z)*t);
const tree=sanctuaryPlan.anchors["sanctuary-tree-observe"],founders=sanctuaryPlan.anchors["sanctuary-three-founders"];
const beats=F([
 F({at:0,title:"Santuário das Nascentes",text:"Sob o Átrio, antigas abóbadas guardam o curso das águas."}),
 F({at:1600,title:"Árvore das Nascentes",text:"Folhas luminosas e correntes envolvem a árvore protegida."}),
 F({at:3900,title:"Galeria dos Três Fundadores",text:"Três monumentos de pedra guardam os emblemas das casas. Sua história ainda precisa ser investigada."})
]);
export function sanctuaryDiscoveryPose(ms,reducedMotion=false){
 const t=clamp(ms,0,SANCTUARY_DISCOVERY_MS);
 // Three interior shots. Cut across the large distance between the tree and
 // founders rather than fly through canopy/columns or disguise fast travel.
 const shots=[
 {eye:p(0,1.8,-8.8),look:p(0,.5,-23),fov:1.20},
 {eye:p(3.2,1.6,-21.8),look:p(0,1.0,tree.z-3),fov:1.27},
 {eye:p(0,1.5,-49.0),look:p(0,.2,founders.z-4.35),fov:1.44}
 ];
 const i=t>=3900?2:t>=1600?1:0;
 if(reducedMotion)return {...shots[i],beat:beats[i]};
 const q=i===0?ss(t/1600):i===1?ss((t-1600)/2300):ss((t-3900)/2500);
 const ends=[{eye:p(0,1.45,-10.8),look:p(0,1.0,-26),fov:1.18},{eye:p(2.35,2.05,-23.4),look:p(0,1.5,tree.z-3),fov:1.29},{eye:p(0,1.8,-52.0),look:p(0,.5,founders.z-4.35),fov:1.57}];
 return {eye:mix(shots[i].eye,ends[i].eye,q),look:mix(shots[i].look,ends[i].look,q),fov:shots[i].fov+(ends[i].fov-shots[i].fov)*q,beat:beats[i]};
}
const finite=p=>[p?.x,p?.y,p?.z].every(Number.isFinite);
const physicallyNear=(a,b,dist)=>finite(a)&&Math.abs(a.y)<.18&&Math.hypot(a.x-b.x,a.z-b.z)<=dist;
const keys=["mode","alpha","beta","radius","fov","fovMode","minZ","maxZ","lowerAlphaLimit","upperAlphaLimit","lowerBetaLimit","upperBetaLimit","lowerRadiusLimit","upperRadiusLimit","orthoTop","orthoBottom","orthoLeft","orthoRight","inertialAlphaOffset","inertialBetaOffset","inertialRadiusOffset"];
function mountControls(doc,skip){
 const style=doc.createElement("style");style.textContent="body.sanctuary-discovery :is(#aurora-corner-hud,#hud,#touch,#actions,#touchInteract,#miniMapPanel,#todayToggle,#journeyButton,#storyPanel,#todayPanel,#interactHint,#roomNotice,#scheduleChip,#clockChip,#status){visibility:hidden!important;pointer-events:none!important}";doc.head.append(style);
 const panel=doc.createElement("section"),title=doc.createElement("h2"),description=doc.createElement("p"),button=doc.createElement("button");panel.id="sanctuaryDiscovery";panel.hidden=true;panel.setAttribute("role","dialog");panel.setAttribute("aria-modal","true");title.id="sanctuaryDiscoveryTitle";panel.setAttribute("aria-labelledby",title.id);
 panel.style.cssText="position:fixed;z-index:140;left:50%;transform:translateX(-50%);bottom:calc(12px + env(safe-area-inset-bottom));width:min(480px,calc(100% - 28px));box-sizing:border-box;padding:8px 14px;border:1px solid #b8d2be;border-radius:12px;background:#172e32ef;color:#f7edce;font:14px/1.3 system-ui";
 title.style.cssText="margin:0;font:700 18px Georgia;color:#d8eccb";description.style.margin="5px 0";description.setAttribute("aria-live","polite");button.type="button";button.textContent="Pular / voltar";button.style.cssText="min-height:44px;border:1px solid #c4d9be;border-radius:8px;background:#284e46;color:#fff3cc;padding:6px 15px";button.addEventListener("click",skip);panel.append(title,description,button);doc.body.append(panel);
 return {show(){panel.hidden=false;doc.body.classList.add("sanctuary-discovery");button.focus({preventScroll:true});},beat(b){if(title.textContent!==b.title)title.textContent=b.title;if(description.textContent!==b.text)description.textContent=b.text;},hide(){panel.hidden=true;doc.body.classList.remove("sanctuary-discovery");},dispose(){panel.remove();style.remove();doc.body.classList.remove("sanctuary-discovery");}};
}
export function mountSanctuaryDiscovery({scene,camera,doc=globalThis.document,getContext,canStart=()=>true,captureInput=()=>null,freezeInput=()=>{},restoreInput=()=>{},reducedMotion=()=>false,onProjectionRestore=()=>{},focusReturn=()=>{},onFeedback=()=>{},seen=()=>false,markSeen=()=>{},controlsFactory=mountControls}={}){
 let active=false,disposed=false,shown=false,ticket=null,saved=null,input=null,captured=false,elapsed=0,began=0,rm=false;
 const controls=controlsFactory(doc,()=>skip()),aspect=()=>scene.getEngine().getRenderWidth()/Math.max(1,scene.getEngine().getRenderHeight());
 function seenAlready(){try{return seen()===true;}catch{return false;}}
 function prepareEntry({room,actor,position,story,wallet,doorStatus,isBlocked}={}){
  ticket=null;
  if(disposed||active||shown||seenAlready()||room!=="hall"||actor!==SANCTUARY_PORTAL.id||!physicallyNear(position,SANCTUARY_PORTAL,SANCTUARY_PORTAL.radius)||typeof isBlocked!=="function"||isBlocked(position.x,position.z)||!districtAuthorized(SANCTUARY_ID,story,wallet)||expeditionCount(story?.narrativeProgress?.sanctuaryExpedition)>0)return null;
  // The articulated door calls its completion callback once at t=1.
  const a=doorStatus?.rotation;if(!doorStatus?.open||!Array.isArray(a)||a.length!==2||Math.abs(a[0]-1.48)>.025||Math.abs(a[1]+1.48)>.025)return null;
  ticket=F({destination:SANCTUARY_ID});return ticket;
 }
 function cancelPending(){ticket=null;}
 function frame(){
  const q=sanctuaryDiscoveryPose(elapsed,rm);
  camera.mode=ArcRotateCamera.PERSPECTIVE_CAMERA;camera.fovMode=ArcRotateCamera.FOVMODE_HORIZONTAL_FIXED;camera.minZ=.16;camera.maxZ=Math.max(saved.maxZ??100,100);camera.fov=q.fov;
  for(const k of ["Alpha","Beta","Radius"]){camera["lower"+k+"Limit"]=null;camera["upper"+k+"Limit"]=null;camera["inertial"+k+"Offset"]=0;}
  camera.setTarget(new Vector3(q.look.x,q.look.y,q.look.z));camera.setPosition(new Vector3(q.eye.x,q.eye.y,q.eye.z));controls.beat(q.beat);
 }
 function finish(){
  if(!active)return false;active=false;const old=saved;saved=null;
  try{if(old){for(const k of keys)camera[k]=old[k];camera.target.copyFrom(old.target);camera.getViewMatrix(true);}}
  finally{try{if(captured)restoreInput(input);}finally{captured=false;input=null;try{controls.hide();}finally{if(old&&Math.abs(aspect()-old.aspect)>.005)onProjectionRestore();focusReturn();}}}
  return true;
 }
 function fail(){try{finish();}catch{}onFeedback("A apresentação foi interrompida. Você continua no vestíbulo.");return false;}
 function start(entry,{now=performance.now()}={}){
  if(!entry||entry!==ticket)return false;ticket=null; // one-use, even when rejected
  if(disposed||shown||active||seenAlready()||!canStart()||scene.activeCamera!==camera)return false;
  const c=getContext?.();
  if(c?.room!==SANCTUARY_ID||!physicallyNear(c.position,SANCTUARY_SPAWN,.28)||sanctuaryBlocked(c.position.x,c.position.z)||!districtAuthorized(SANCTUARY_ID,c.story,c.wallet)||expeditionCount(c.story?.narrativeProgress?.sanctuaryExpedition)>0||
    c.world?.id!==SANCTUARY_ID||!c.world.root||c.world.root.getScene()!==scene||c.world.root.isDisposed())return false;
  rm=reducedMotion()===true;elapsed=0;began=now;
  try{saved=Object.fromEntries(keys.map(k=>[k,camera[k]]));saved.target=camera.target.clone();saved.aspect=aspect();active=true;input=captureInput();captured=true;freezeInput();controls.show();frame();shown=true;try{markSeen();}catch{}return true;}catch{return fail();}
 }
 function update(now){if(!active)return false;if(scene.activeCamera!==camera)return finish();elapsed=clamp(Number.isFinite(now-began)?now-began:elapsed,0,SANCTUARY_DISCOVERY_MS);try{if(elapsed>=SANCTUARY_DISCOVERY_MS)return finish();frame();return true;}catch{return fail();}}
 function skip(){return finish();}
 function dispose(){if(disposed)return;cancelPending();try{finish();}finally{disposed=true;controls.dispose();}}
 return {prepareEntry,cancelPending,start,update,skip,dispose,get active(){return active;},status:()=>({active,elapsed,shown,beat:active?sanctuaryDiscoveryPose(elapsed,rm).beat.title:null})};
}
