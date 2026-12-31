import {buildRefinedSpellGeometry} from "./lote8-refined-spell-geometry.js";
import {castPose,strokes} from "./spell-motion.js";
// Phased original effects built on the existing cast-presentation. The old
// animation group and hand tracking remain the caller's responsibility.
import {Color3,PointLight,TransformNode,Vector3} from "@babylonjs/core";
import {makePracticeVisual,supportsPracticeVisual,SUPERVISED_CAST_SECONDS} from "./practice-visual-effects.js";
import {createCastPresentation} from "./cast-presentation.js";
import {DEFAULT_MAGIC_LIGHT_CAP,EXPERIMENTAL_MAGIC_LIGHT_CAP,clearMagicLightPool} from "./magic-light-experiment.js";
import {LOTE8_MAGIC_IDS,canPresentLote8Magic} from "./lote8-magic-intent.js";
const colors={lumen:"#ffcf76",clarus:"#79dfff",ventus:"#9de0c6",motus:"#c3a3ff",aqua:"#78c8e7",flamma_minor:"#f0a05b",aeris_levitas:"#b1efd6",sphaera:"#eea9ca",custodia_minor:"#68b8f3",refectio_minor:"#f1dca0"};
const spectralBreathing=new Set(["ventus","aqua","refectio_minor"]),spectralOptical=new Set(["clarus","flamma_minor","aeris_levitas","sphaera","custodia_minor"]);
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>{x=clamp(x);return x*x*(3-2*x);};
export const LOTE8_LIGHT_CAP=DEFAULT_MAGIC_LIGHT_CAP;
export function createLote8MagicLightPool(scene){
 return [0,1].map(i=>{const l=new PointLight("Lote8 · luz mágica reutilizada "+i,Vector3.Zero(),scene);l.range=2.8;l.shadowEnabled=false;l.intensity=0;l.setEnabled(false);return l;});
}
export function lote8MagicPhase(elapsed,duration=1.6,hasTarget=true){
 if(!Number.isFinite(elapsed)||elapsed<0||elapsed>=duration)return {phase:"idle",envelope:0,progress:0};
 const p=elapsed/duration;
 if(p<.22)return {phase:"gather",progress:p/.22,envelope:ease(p/.22)};
 if(p<.42)return {phase:"release",progress:(p-.22)/.20,envelope:1};
 if(p<.72)return {phase:hasTarget?"response":"sustain",progress:(p-.42)/.30,envelope:1};
 return {phase:"dissipate",progress:(p-.72)/.28,envelope:1-ease((p-.72)/.28)};
}
export function createLote8CastPresentation(scene,{reducedMotion=false,getQuality=()=>"low",maxActiveLights=LOTE8_LIGHT_CAP,allowMagicLights=()=>true,allowExperimentalFiveLights=()=>false,useLightPool=true,externalLightPool=null}={}){
 const base=createCastPresentation(scene,{reducedMotion}),practice=makePracticeVisual(scene),root=new TransformNode("Lote8 · conjuração em fases",scene);
 const ownsLights=externalLightPool===null;
 const lightPool=useLightPool?(ownsLights?createLote8MagicLightPool(scene):externalLightPool.slice(0,2)):[];
 const all=[];
 function part(name,mesh,mat){mesh.name=name;mesh.parent=root;mesh.material=mat;mesh.isPickable=false;mesh.setEnabled(false);all.push(mesh);return mesh;}
 const refined=buildRefinedSpellGeometry(scene);for(const m of refined.meshes)part(m.name,m,refined.material);
 root.setEnabled(false);
 let current=null,start=0,duration=1.6,target=null,supervised=false,refinedEmission=null,phase={phase:"idle",envelope:0,progress:0},disposed=false,activeEffect=null;
 const clearLights=()=>clearMagicLightPool(lightPool);
 function updateLights(hand,point,envelope,phaseName){
  const quality=getQuality?.();
  if(quality!=="balanced"&&quality!=="high"||reducedMotion||!allowMagicLights?.()){clearLights();return;}
  const requested=typeof maxActiveLights==="function"?maxActiveLights():maxActiveLights;
  const ceiling=quality==="high"&&allowExperimentalFiveLights?.()===true?EXPERIMENTAL_MAGIC_LIGHT_CAP:LOTE8_LIGHT_CAP;
  const cap=Math.max(0,Math.min(ceiling,Number.isFinite(requested)?Math.floor(requested):0));
  const nonMagic=scene.lights.filter(l=>!lightPool.includes(l)&&l.isEnabled()).length;
  const slots=Math.min(lightPool.length,Math.max(0,cap-nonMagic));
  if(slots<=0||envelope<=.01){clearLights();return;}
  const col=Color3.FromHexString(colors[current]);
  // Prefer the real response target during response, otherwise the wand.
  const response=point&&phaseName==="response";
  const desired=[{position:response?point:hand,intensity:response?.22:.20}];
  if(slots>1&&point)desired.push({position:response?hand:point,intensity:.10});
  // Disable only surplus lights first; no off/on churn or shader dirtiness
  // each frame. Then reuse the already active objects and their uniforms.
  for(let i=desired.length;i<lightPool.length;i++){const l=lightPool[i];l.intensity=0;if(l.isEnabled())l.setEnabled(false);}
  for(let i=0;i<desired.length;i++){const l=lightPool[i],d=desired[i];l.position.copyFrom(d.position);l.diffuse.copyFrom(col);l.intensity=d.intensity*envelope;if(!l.isEnabled())l.setEnabled(true);}
 }

 function stop(){
  base.stop();practice.stop();supervised=false;root.setEnabled(false);for(const m of all)m.setEnabled(false);activeEffect=null;root.rotation.set(0,0,0);clearLights();current=null;target=null;phase={phase:"idle",envelope:0,progress:0};
 }
 // Drop-in presentation only: caller remains authoritative (existing playLumen
 // is invoked after successful gameplay resolution). New flows should use
 // playAuthorized to enforce the preflight/commit contract.
 function play(now,{spell="lumen",learning=false,target:point=null,practiceCast=false}={}){
  if(disposed||!LOTE8_MAGIC_IDS.includes(spell)||!Number.isFinite(now))return false;
  stop();current=spell;start=now;supervised=practiceCast===true&&supportsPracticeVisual(spell)&&!!point;duration=supervised?SUPERVISED_CAST_SECONDS:learning?2.5:1.6;
  target=point&&Number.isFinite(point.x)&&Number.isFinite(point.z)?new Vector3(point.x,Number.isFinite(point.y)?point.y:.1,point.z):null;
  if(refined.stages[spell]){refinedEmission=Color3.FromHexString(colors[spell]).scale(.79);refined.material.emissiveColor.copyFrom(refinedEmission);}
  root.setEnabled(true);activeEffect=refined.stages[spell].gather;activeEffect.setEnabled(true);if(supervised)practice.start(spell);base.play(now,{spell,learning,target,durationOverride:duration,suppressGeometry:supervised||!["lumen","motus"].includes(spell)});return true;
 }
 function playAuthorized(now,plan,{committed=false,learning=false,target:reviewTarget=null}={}){
  if(!canPresentLote8Magic(plan,{committed}))return false;
  return play(now,{spell:plan.spell,learning,target:plan.mode==="review"?reviewTarget:plan.target,practiceCast:plan.mode==="live"&&plan.kind==="practice"});
 }
 function update(now,hand){
  if(!current||disposed||!hand)return false;
  const t=Math.max(0,(now-start)/1000);phase=lote8MagicPhase(t,duration,!!target);
  if(phase.phase==="idle"||!base.update(now,hand)){stop();return false;}
  const polished=refined.stages[current],e=phase.envelope,p=phase.progress;
  const stage=phase.phase==="release"?"release":(target&&(phase.phase==="response"||phase.phase==="dissipate"))?"response":"gather";
  const m=polished[stage];
  if(m!==activeEffect){activeEffect?.setEnabled(false);activeEffect=m;m.setEnabled(true);}
  const responding=target&&(phase.phase==="response"||phase.phase==="dissipate");
  const practiceUpdated=supervised&&practice.update(hand,target,phase,t);
  const where=responding?target:supervised?practice.tip:hand;
  root.position.copyFrom(where);root.position.y+=responding?(supervised&&current==="aqua"?.18*(1-p)+.025:.06):supervised?.02:.14;
  if(target&&!supervised&&!reducedMotion&&phase.phase==="release"){
    const q=ease(p);
    Vector3.LerpToRef(hand,target,q,root.position);
    root.position.y+=.14-.08*q+strokes[current][4]*Math.sin(Math.PI*q);
  }
  // The refined projectile follows the actual release head, not the camera
  // or an independently invented target. Only geometry is repositioned.
  if(polished&&practiceUpdated&&phase.phase==="release")root.position.copyFrom(practice.head);
  if(polished){
    const dx=target?target.x-hand.x:0,dy=target?target.y-hand.y:0,dz=target?target.z-hand.z:1;
    const yaw=Math.atan2(dx,dz),pitch=stage==="release"?-Math.atan2(dy,Math.max(.001,Math.hypot(dx,dz))):0;
    root.rotation.set(pitch,yaw,0);
  }else root.rotation.set(0,0,0);
  const spin=reducedMotion?0:t*(current==="ventus"?5:current==="clarus"?1.5:2);
  if(polished){
    // Directional Motus remains aligned to the wand/target axis; it never
    // spins into an unrelated direction. Lumen opens a gently turning halo.
    if(current==="lumen")m.rotation.set(0,stage==="release"?0:spin*.62,stage==="release"?spin*.28:0);
    else if(current==="motus")m.rotation.set(0,0,reducedMotion?0:Math.sin(t*8)*.08);
    else if(current==="clarus"||current==="custodia_minor")m.rotation.set(0,0,stage==="gather"?spin*.25:0);
    else if(current==="ventus")m.rotation.set(0,stage==="release"?0:spin*.54,stage==="release"?spin*.68:0);
    else if(current==="aeris_levitas")m.rotation.set(0,stage==="release"?0:spin*.38,0);
    else m.rotation.set(0,stage==="release"?0:spin*.55,stage==="release"?spin*.12:0);
  }else m.rotation.set(current==="motus"?.10:0,spin,current==="aqua"?.18:0);
  const scale=Math.max(.015,e*(supervised?(responding?.85+.25*p:.35+.25*p):reducedMotion?.85:phase.phase==="response"?1+p*.45:.75+p*.18));
  // A single impulse, continuous at both ends of release and impact.
  const pulse=reducedMotion?0:Math.sin(Math.PI*p)*(phase.phase==="response"?.19:phase.phase==="release"?.10:0);
  m.scaling.setAll(scale*(1+pulse));if(current==="aqua")m.scaling.y*=1.15;
  // Small organic breathing, not additional emitters or lights. Applied
  // only to the three finer strands; approved Lumen/Motus remain unchanged.
  const spectral=spectralBreathing.has(current),breath=spectral&&!reducedMotion?Math.sin(t*9.5+Math.sin(t*3.1))*.065*Math.sin(Math.PI*p):0;
  if(spectral){m.scaling.x*=1+breath;m.scaling.y*=1-breath*.65;m.scaling.z*=1+breath*.4;}
  if(polished&&stage==="release")m.scaling.z*=.68+.55*p;
  if(responding){m.scaling.y*=1-pulse; m.scaling.x*=1+pulse*.42; m.scaling.z*=1+pulse*.42;}
  // Five optical motifs use distinct, gentle responses without changing
  // the actual target or duration. Luminosity fades with the native phase.
  if(spectralOptical.has(current)){
    const swell=reducedMotion?0:Math.sin(Math.PI*p)*.085;
    if(stage==="response"){
      if(current==="clarus"){m.scaling.x*=1+swell;m.scaling.z*=1+swell*.6;}
      else if(current==="aeris_levitas")m.scaling.y*=1+swell*1.5;
      else if(current==="sphaera"){m.scaling.x*=1+swell*.25;m.scaling.z*=1+swell*.25;}
      else if(current==="custodia_minor")m.scaling.z*=1+swell*1.5;
      else if(current==="flamma_minor"){m.scaling.x*=1+swell;m.scaling.z*=1+swell;}
    }
    const strength=.52+.48*e+swell*.21;
    refined.material.emissiveColor.set(refinedEmission.r*strength,refinedEmission.g*strength,refinedEmission.b*strength);
  }
  if(polished)refined.material.alpha=Math.min(.98,(stage==="response"?.94:.88)*e*(1+pulse+breath*.55));updateLights(hand,target,e,phase.phase);return true;
 }
 const status=()=>({...base.status(),phase:phase.phase,phaseEnvelope:phase.envelope,phaseProgress:phase.progress,pooledLightsEnabled:lightPool.filter(l=>l.isEnabled()).length,
  refined:refined.stages[current]?{stage:activeEffect?.name??null,triangles:activeEffect?.getTotalIndices()/3??0,position:root.position.asArray(),rotation:root.rotation.asArray()}:null,supplementalMeshes:all.filter(m=>m.isEnabled()).map(m=>m.name),practice:practice.status(),variant:current??base.status().variant});
 function dispose(){if(disposed)return;stop();disposed=true;base.dispose();practice.dispose();root.dispose(false,false);refined.material.dispose();if(ownsLights)for(const l of lightPool)l.dispose();}
 return {pose(bend){if(current&&!reducedMotion)castPose(bend,current,phase.phase,phase.progress);},root:base.root,targetRoot:base.targetRoot,play,playAuthorized,update,stop,status,dispose};
}
