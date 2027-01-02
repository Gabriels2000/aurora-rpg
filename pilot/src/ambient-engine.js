// Original, deterministic non-musical contextual ambience. No external assets,
// media requests, voices, discrete action cues or gameplay state writes.
export const AMBIENT_DEFAULT_VOLUME=30, AMBIENT_MAX_SOURCES=6;
export const AMBIENT_SAMPLE_RATE=16000, AMBIENT_SECONDS=6, AMBIENT_OWL_SECONDS=24;
export const AMBIENT_MAX_PCM_BYTES=(6*AMBIENT_SECONDS+AMBIENT_OWL_SECONDS)*AMBIENT_SAMPLE_RATE*4;
export const AMBIENT_CROSSFADE_SECONDS=1.2;
const fade=AMBIENT_CROSSFADE_SECONDS;
const layers=Object.freeze({
 outdoor:["air","leaves","water"], garden:["leaves","air","water"], greenhouse:["leaves","warm","air"], reserve:["leaves","air"], lake:["water","air","leaves"],
 cloisterGallery:["air","stone"], cloisterReading:["air","stone","paper"], hall:["stone","air"], library:["paper","stone"],
 residence:["warm","stone"], residenceStudy:["paper","warm"], dormitory:["stone","warm"],
 dining:["stone","warm"], ceremony:["stone","water"], tower:["air","stone"],
 academic:["stone","paper"], interiorLab:["stone","warm"], basement:["stone","air"], messengerVestibule:["stone","paper"], messengerGallery:["air","stone"], messengerPerches:["air","stone","owls"]
});
const gain=Object.freeze({air:.22,leaves:.24,water:.24,stone:.23,paper:.21,warm:.23,owls:.20});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function normalizeAmbientPreferences(raw){
 return {version:1,volume:Number.isFinite(raw?.volume)?clamp(Math.round(raw.volume),0,100):AMBIENT_DEFAULT_VOLUME,
   desiredEnabled:raw?.desiredEnabled===true,muted:raw?.muted===true};
}
export function ambientProfile({sector="",area="",hour=8,occupancy=0,waterDistance=Infinity,activeOwls=0,owlDistance=Infinity}={}){
 const gardenIndoor=sector==="garden"&&(/greenhouse|estufa|annex/i.test(area));
 const residenceSector=sector.startsWith("residence-");
 const group=sector==="court"||sector==="court-fundadores"?"outdoor":sector==="court-artes"?(area==="artes-west"||area==="artes-north"?"cloisterReading":"cloisterGallery"):
  sector==="garden"?(area==="garden-botanical-reserve"?"reserve":/garden-(?:ornamental-lake|lake-bank|monumental-bridge|lake-lookout)/.test(area)?"lake":gardenIndoor?"greenhouse":"garden"):
  sector==="cloister"?(area==="cloister-garden"?"garden":area==="cloister-west"?"cloisterReading":"cloisterGallery"):
  sector==="ceremony-selection"?"ceremony":sector==="hall"?"hall":
  sector==="messenger-tower"?(area==="corujal-perches"?"messengerPerches":area==="corujal-vestibule"?"messengerVestibule":"messengerGallery"):
  residenceSector?(/(?:study|reading|annex|estudo|leitura)/i.test(area)?"residenceStudy":/(?:dorm|quarto|private)/i.test(area)?"dormitory":"residence"):
  area==="grande_salao_e_refeitorio"?"dining":
  sector==="academic-library-mezzanine"||sector==="academic-floor-6"&&area!=="academic-corridor"?"library":
  sector.includes("tower")||sector==="academic-floor-8"?"tower":
  sector==="academic-basement"?"basement":
  sector.startsWith("academic-")?(/laboratorio|pocoes|criaturas|alquimia/.test(area)?"interiorLab":"academic"):null;
 if(!group)return {group:null,night:false,layers:[]};
 const night=hour<6||hour>=19;
 const people=clamp(Number.isFinite(occupancy)?occupancy/8:0,0,1);
 const water=Number.isFinite(waterDistance)?clamp(1-waterDistance/15,0,1):0;
 const owls=activeOwls>0&&Number.isFinite(owlDistance)?clamp(1-owlDistance/11,0,1)*clamp(activeOwls/3,0,1):0;
 let ids=[...layers[group]];
 if(group==="reserve"&&water>.02)ids=["leaves","air","water"];
 // Only existing modeled water within range contributes water; a greenhouse
 // with its real small fountain replaces a quiet interior layer, never adds
 // a fourth source. No triggers depend on actions, lessons or discoveries.
 if(group==="greenhouse"&&water>.02)ids=["leaves","warm","water"];
 const profileLayers=ids.map(id=>({id,gain:gain[id]*(id==="owls"?(night?1:.45):night?(id==="air"?.8:.56):1)*
   (id==="water"?water:id==="owls"?owls:id==="paper"||id==="stone"?(0.55+people*.45):1)*
   (group==="dormitory"?.65:group==="greenhouse"&&id==="air"?.48:1)})).filter(l=>l.gain>.006);
 return {group,night,layers:profileLayers};
}
// A sparse, breathy environmental owl-like texture uses only two irregular
// filtered-noise envelopes per 24 s, not an oscillator, reproduced recording,
// melody, or discrete player/animation-triggered SFX.
function owlAmbientSamples(){
 const rate=AMBIENT_SAMPLE_RATE,out=new Float32Array(rate*AMBIENT_OWL_SECONDS);
 let seed=0x876c3dd5,fast=0,slow=0;
 const rand=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296*2-1;};
 for(const [at,length,level] of [[5.3,.84,.56],[19.1,.58,.35]]){
  const start=Math.floor(at*rate),n=Math.floor(length*rate);fast=0;slow=0;
  for(let i=0;i<n;i++){
   const w=rand();fast+=.11*(w-fast);slow+=.035*(w-slow);
   const u=i/(n-1),envelope=Math.sin(Math.PI*u)**2;
   out[start+i]=clamp((fast-slow)*4.4,-.82,.82)*envelope*level;
  }
 }
 return out;
}
export function ambientSamples(kind){
 if(kind==="owls")return owlAmbientSamples();
 const seed=Object.keys(gain).indexOf(kind)+1;if(!seed)throw Error("Unknown ambient layer");
 const n=AMBIENT_SAMPLE_RATE*AMBIENT_SECONDS,out=new Float32Array(n);
 let x=(seed*2654435761)>>>0,slow=0,mid=0,alt=0;
 const rand=()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296*2-1;};
 // Band-shaped noise, not notes/oscillators; slow randomized modulation
 // gives softly irregular textures without identifiable repeated events.
 for(let i=0;i<n;i++){
  const w=rand();slow+=.008*(w-slow);mid+=.09*(w-mid);alt+=.00045*(w-alt);
  const swell=Math.min(1.15,Math.max(.18,.64+alt*19));
  const hiss=w-mid,body=mid-slow;
  const sample=kind==="air"?slow*6+mid*.36:kind==="leaves"?hiss*.16+body*.40:kind==="water"?hiss*.18+body*.32:kind==="stone"?slow*5+mid*.12:kind==="paper"?hiss*.085+body*.18:slow*3.8+mid*.11;
  out[i]=Math.max(-.82,Math.min(.82,sample*swell));
 }
 // Normalize approximate energy, not peak, so the quiet paper layer is
 // audible at modest settings without letting any profile dominate.
 const rms=Math.sqrt(out.reduce((sum,v)=>sum+v*v,0)/n);
 const scale=.13/Math.max(.001,rms);
 for(let i=0;i<n;i++)out[i]=Math.max(-.81,Math.min(.81,out[i]*scale));
 // A very short raised-cosine taper makes the circular join clickless.
 const blend=AMBIENT_SAMPLE_RATE/12;
 for(let i=0;i<blend;i++){
  const t=i/(blend-1),weight=t*t*(3-2*t);
  out[i]*=weight;out[n-1-i]*=weight;
 }
 return out;
}
export function createAmbientEngine({
 getState,readPreferences=()=>({}),writePreferences=()=>{},isHidden=()=>globalThis.document?.hidden===true,
 createContext=()=>{const C=globalThis.AudioContext||globalThis.webkitAudioContext;return C?new C({latencyHint:"playback"}):null;},
 onChange=()=>{},interval=globalThis.setInterval,clearIntervalFn=globalThis.clearInterval
}={}){
 let context=null,master=null,enabled=false,failed=false,disposed=false,busy=false,loop=null,created=0;
 let preference;try{preference=normalizeAmbientPreferences(readPreferences());}catch{preference=normalizeAmbientPreferences();}
 let {volume,desiredEnabled,muted}=preference;
 function persist(){try{writePreferences({version:1,volume,desiredEnabled,muted});}catch{}}
 const buffers=new Map(),active=new Map(),retiring=new Set();
 let profile={group:null,night:false,layers:[]};
 const status=()=>({enabled,desiredEnabled,muted,failed,volume,crossfadeSeconds:fade,contextCount:created,contextState:context?.state??"uncreated",profile:profile.group,night:profile.night,activeSources:active.size+retiring.size,activeLayers:[...active.keys()],maxSources:AMBIENT_MAX_SOURCES,cachedBuffers:buffers.size});
 const notify=()=>onChange(status());
 function ramp(node,target,seconds=fade){
  const p=node.gain,t=context.currentTime;
  if(typeof p.cancelAndHoldAtTime==="function")p.cancelAndHoldAtTime(t);
  else{p.cancelScheduledValues(t);p.setValueAtTime(Number.isFinite(p.value)?p.value:0,t);}
  p.linearRampToValueAtTime(target,t+seconds);
 }
 const release=node=>{try{node.source.stop();}catch{}try{node.source.disconnect();node.gain.disconnect();}catch{}retiring.delete(node);};
 function clearSources(){for(const node of active.values())release(node);for(const node of retiring)release(node);active.clear();retiring.clear();}
 function stopTick(){if(loop!==null){clearIntervalFn(loop);loop=null;}}
 function setMaster(){if(master&&context?.state==="running")ramp(master,enabled&&!muted&&!isHidden()?volume/100*.75:0,.14);}
 function fail(){failed=true;enabled=false;stopTick();clearSources();try{master?.disconnect();context?.close().catch(()=>{});}catch{}notify();}
 function reconcile(){
  if(!enabled||muted||isHidden()||context?.state!=="running")return;
  try{
   const next=ambientProfile(getState?.()??{});const changed=next.group!==profile.group||next.night!==profile.night;
   profile=next;const wanted=new Set(next.layers.map(l=>l.id));
   for(const [id,node] of active)if(!wanted.has(id)){active.delete(id);retiring.add(node);ramp(node.gain,0);node.source.onended=()=>{release(node);};node.source.stop(context.currentTime+fade+.03);}
   for(const layer of next.layers){
    const old=active.get(layer.id);
    if(old){if(Math.abs(old.target-layer.gain)>.001){ramp(old.gain,layer.gain);old.target=layer.gain;}continue;}
    // A transition can include 3 old + 3 incoming sources; never exceed six.
    if(active.size+retiring.size>=AMBIENT_MAX_SOURCES)continue;
    if(!buffers.has(layer.id)){const samples=ambientSamples(layer.id),buffer=context.createBuffer(1,samples.length,AMBIENT_SAMPLE_RATE);buffer.copyToChannel(samples,0);buffers.set(layer.id,buffer);}
    const source=context.createBufferSource(),g=context.createGain();source.buffer=buffers.get(layer.id);source.loop=true;g.gain.value=0;source.connect(g);g.connect(master);source.start(0,(layer.id.length%4)*.37);ramp(g,layer.gain);active.set(layer.id,{source,gain:g,target:layer.gain});
   }
   if(changed)notify();
  }catch{fail();}
 }
 async function enableFromGesture(){
  if(disposed||failed||busy||isHidden())return false;
  desiredEnabled=true;enabled=true;persist();
  // A saved mute preference cannot be cleared by activating the session.
  // Explicit unmute is separate and is the only gesture that clears it.
  if(muted){notify();return true;}
  busy=true;
  try{
   if(!context){context=createContext();if(!context){fail();return false;}created++;master=context.createGain();master.gain.value=0;master.connect(context.destination);}
   await context.resume();
   if(!enabled||muted||disposed||isHidden()){await context.suspend();return false;}
   if(context.state!=="running"){fail();return false;}
   setMaster();reconcile();if(!failed&&loop===null)loop=interval(reconcile,1000);notify();return !failed;
  }catch{fail();return false;}finally{busy=false;}
 }
 function stopSession(){enabled=false;stopTick();clearSources();if(context){try{master.gain.value=0;context.suspend().catch(fail);}catch{fail();}}profile={group:null,night:false,layers:[]};notify();}
 function disable(){desiredEnabled=false;persist();stopSession();}
 function mute(){if(!enabled)return;muted=true;persist();stopTick();clearSources();setMaster();if(context)try{context.suspend().catch(fail);}catch{fail();}notify();}
 async function unmuteFromGesture(){
  if(!enabled||disposed||failed||busy||isHidden())return false;
  muted=false;persist();return enableFromGesture();
 }
 function setVolume(n){if(!Number.isFinite(n))return;volume=clamp(Math.round(n),0,100);persist();setMaster();notify();}
 function visibility(){
  if(isHidden()){stopTick();clearSources();if(context)try{master.gain.value=0;context.suspend().catch(fail);}catch{fail();}notify();return;}
  if(!enabled||muted||!context)return;
  // Foreground recovery can be denied on mobile. Stay silent and ask for a
  // new explicit gesture, never retry audio until a person requests it.
  context.resume().then(()=>{if(enabled&&!muted&&!isHidden()&&!disposed&&context.state==="running"){setMaster();reconcile();if(loop===null)loop=interval(reconcile,1000);}else if(context.state!=="running"){enabled=false;stopTick();clearSources();}notify();},()=>{enabled=false;stopTick();clearSources();notify();});
 }
 function dispose(){if(disposed)return;disposed=true;stopSession();if(context)try{context.close().catch(()=>{});}catch{}buffers.clear();}
 return {status,enableFromGesture,unmuteFromGesture,disable,stopSession,mute,setVolume,visibility,dispose,reconcile};
}
