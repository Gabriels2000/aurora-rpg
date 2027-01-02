import {castPose,strokes} from "./spell-motion.js";
// Phased original effects built on the existing cast-presentation. The old
// animation group and hand tracking remain the caller's responsibility.
import {Color3,Mesh,MeshBuilder,PointLight,StandardMaterial,TransformNode,Vector3} from "@babylonjs/core";
import {makePracticeVisual,supportsPracticeVisual,SUPERVISED_CAST_SECONDS} from "./practice-visual-effects.js";
import {createCastPresentation} from "./cast-presentation.js";
import {DEFAULT_MAGIC_LIGHT_CAP,EXPERIMENTAL_MAGIC_LIGHT_CAP,clearMagicLightPool} from "./magic-light-experiment.js";
import {LOTE8_MAGIC_IDS,canPresentLote8Magic} from "./lote8-magic-intent.js";
const colors={lumen:"#ffcf76",clarus:"#79dfff",ventus:"#9de0c6",motus:"#c3a3ff",aqua:"#78c8e7",flamma_minor:"#f0a05b",aeris_levitas:"#b1efd6",sphaera:"#eea9ca",custodia_minor:"#68b8f3",refectio_minor:"#f1dca0"};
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
 const material=new StandardMaterial("Lote8 · brilho geométrico",scene);material.disableLighting=true;material.specularColor=Color3.Black();material.alpha=.66;
 const ownsLights=externalLightPool===null;
 const lightPool=useLightPool?(ownsLights?createLote8MagicLightPool(scene):externalLightPool.slice(0,2)):[];
 const all=[];
 function part(name,mesh){mesh.name=name;mesh.parent=root;mesh.material=material;mesh.isPickable=false;mesh.setEnabled(false);all.push(mesh);return mesh;}
 function merge(name,items){const m=Mesh.MergeMeshes(items,true,true);return part(name,m);}
 const makeRing=(diameter,thickness=.025,tessellation=16)=>MeshBuilder.CreateTorus("magic-ring",{diameter,thickness,tessellation},scene);
 const halo=part("Lote8-Lumen-halo",makeRing(.72,.028));
 const aperture=merge("Lote8-Clarus-aperture",Array.from({length:4},(_,i)=>{
  const m=MeshBuilder.CreateBox("tick",{width:.065,height:.065,depth:.25},scene),a=i*Math.PI/2;m.position.set(Math.sin(a)*.38,0,Math.cos(a)*.38);m.rotation.y=a;return m;
 }));
 const wind=merge("Lote8-Ventus-streamlines",Array.from({length:3},(_,i)=>{
  const m=makeRing(.48+i*.16,.019,14);m.position.y=.12*(i-1);m.rotation.z=(i-1)*.42;return m;
 }));
 const bracket=merge("Lote8-Motus-direction",[-1,1].map(side=>{const m=MeshBuilder.CreateBox("marker",{width:.075,height:.08,depth:.40},scene);m.position.set(side*.24,0,0);return m;}));
 const droplets=merge("Lote8-Aqua-droplets",Array.from({length:5},(_,i)=>{const m=MeshBuilder.CreateSphere("droplet",{diameter:.105,segments:5},scene),a=i*Math.PI*2/5;m.position.set(Math.sin(a)*.23,.10+(i%2)*.14,Math.cos(a)*.23);m.scaling.y=1.45;return m;}));
 const flamma=merge("Lote8-Flamma-indicator-rings",[.37,.51].map((d,i)=>{const m=makeRing(d,.024,14);m.position.y=i*.08;return m;}));
 const aeris=merge("Lote8-Aeris-level-rings",Array.from({length:3},(_,i)=>{const m=makeRing(.46-i*.06,.019,14);m.position.y=i*.16;return m;}));
 const sphaera=merge("Lote8-Sphaera-stable-contour",[0,Math.PI/2].map(a=>{const m=makeRing(.48,.023,18);m.rotation.x=a;return m;}));
 const custodia=merge("Lote8-Custodia-protective-arc",[.49,.60].map((d,i)=>{const m=makeRing(d,.023,18);m.rotation.x=Math.PI/2;m.rotation.y=i*.6;return m;}));
 const refectio=merge("Lote8-Refectio-assembly-rings",Array.from({length:3},(_,i)=>{const m=makeRing(.26+i*.12,.019,14);m.rotation.z=i*.72;m.position.y=i*.10;return m;}));
 const effects={lumen:halo,clarus:aperture,ventus:wind,motus:bracket,aqua:droplets,flamma_minor:flamma,aeris_levitas:aeris,sphaera:sphaera,custodia_minor:custodia,refectio_minor:refectio};
 root.setEnabled(false);
 let current=null,start=0,duration=1.6,target=null,supervised=false,phase={phase:"idle",envelope:0,progress:0},disposed=false;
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
  base.stop();practice.stop();supervised=false;root.setEnabled(false);for(const m of all)m.setEnabled(false);clearLights();current=null;target=null;phase={phase:"idle",envelope:0,progress:0};
 }
 // Drop-in presentation only: caller remains authoritative (existing playLumen
 // is invoked after successful gameplay resolution). New flows should use
 // playAuthorized to enforce the preflight/commit contract.
 function play(now,{spell="lumen",learning=false,target:point=null,practiceCast=false}={}){
  if(disposed||!LOTE8_MAGIC_IDS.includes(spell)||!Number.isFinite(now))return false;
  stop();current=spell;start=now;supervised=practiceCast===true&&supportsPracticeVisual(spell)&&!!point;duration=supervised?SUPERVISED_CAST_SECONDS:learning?2.5:1.6;
  target=point&&Number.isFinite(point.x)&&Number.isFinite(point.z)?new Vector3(point.x,Number.isFinite(point.y)?point.y:.1,point.z):null;
  material.emissiveColor=Color3.FromHexString(colors[spell]);material.diffuseColor=material.emissiveColor;
  root.setEnabled(true);effects[spell].setEnabled(true);if(supervised)practice.start(spell);base.play(now,{spell,learning,target,durationOverride:duration,suppressGeometry:supervised});return true;
 }
 function playAuthorized(now,plan,{committed=false,learning=false,target:reviewTarget=null}={}){
  if(!canPresentLote8Magic(plan,{committed}))return false;
  return play(now,{spell:plan.spell,learning,target:plan.mode==="review"?reviewTarget:plan.target,practiceCast:plan.mode==="live"&&plan.kind==="practice"});
 }
 function update(now,hand){
  if(!current||disposed||!hand)return false;
  const t=Math.max(0,(now-start)/1000);phase=lote8MagicPhase(t,duration,!!target);
  if(phase.phase==="idle"||!base.update(now,hand)){stop();return false;}
  const m=effects[current],e=phase.envelope,p=phase.progress;
  const responding=target&&(phase.phase==="response"||phase.phase==="dissipate");
  if(supervised)practice.update(hand,target,phase,t);
  const where=responding?target:supervised?practice.tip:hand;
  root.position.copyFrom(where);root.position.y+=responding?(supervised&&current==="aqua"?.18*(1-p)+.025:.06):supervised?.02:.14;
  if(target&&!supervised&&!reducedMotion&&phase.phase==="release"){
    const q=ease(p);
    Vector3.LerpToRef(hand,target,q,root.position);
    root.position.y+=.14-.08*q+strokes[current][4]*Math.sin(Math.PI*q);
  }
  const spin=reducedMotion?0:t*(current==="ventus"?5:current==="clarus"?1.5:2);
  m.rotation.set(current==="motus"?.10:0,spin,current==="aqua"?.18:0);
  const scale=Math.max(.015,e*(supervised?(responding?.85+.25*p:.35+.25*p):reducedMotion?.85:phase.phase==="response"?1+p*.45:.75+p*.18));
  // A single impulse, continuous at both ends of release and impact.
  const pulse=reducedMotion?0:Math.sin(Math.PI*p)*(phase.phase==="response"?.19:phase.phase==="release"?.10:0);
  m.scaling.setAll(scale*(1+pulse));if(current==="aqua")m.scaling.y*=1.15;
  if(responding){m.scaling.y*=1-pulse; m.scaling.x*=1+pulse*.42; m.scaling.z*=1+pulse*.42;}
  material.alpha=Math.min(1,(supervised?.88:.54)*e*(1+pulse));updateLights(hand,target,e,phase.phase);return true;
 }
 const status=()=>({...base.status(),phase:phase.phase,phaseEnvelope:phase.envelope,pooledLightsEnabled:lightPool.filter(l=>l.isEnabled()).length,
  supplementalMeshes:all.filter(m=>m.isEnabled()).map(m=>m.name),practice:practice.status(),variant:current??base.status().variant});
 function dispose(){if(disposed)return;stop();disposed=true;base.dispose();practice.dispose();root.dispose(false,false);material.dispose();if(ownsLights)for(const l of lightPool)l.dispose();}
 return {pose(bend){if(current&&!reducedMotion)castPose(bend,current,phase.phase,phase.progress);},root:base.root,targetRoot:base.targetRoot,play,playAuthorized,update,stop,status,dispose};
}
