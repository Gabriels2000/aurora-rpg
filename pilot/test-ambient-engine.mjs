import assert from "node:assert/strict";
import {ambientProfile,ambientSamples,createAmbientEngine,AMBIENT_DEFAULT_VOLUME,AMBIENT_MAX_SOURCES,AMBIENT_SAMPLE_RATE,AMBIENT_SECONDS,AMBIENT_CROSSFADE_SECONDS,normalizeAmbientPreferences,AMBIENT_OWL_SECONDS,AMBIENT_MAX_PCM_BYTES} from "./src/ambient-engine.js";
const profile=ambientProfile({sector:"court",hour:8,occupancy:0});
assert.equal(AMBIENT_CROSSFADE_SECONDS,1.2);assert.equal(AMBIENT_MAX_PCM_BYTES,3840000);assert.equal(AMBIENT_DEFAULT_VOLUME,30);assert.equal(AMBIENT_MAX_SOURCES,6);assert.equal(profile.group,"outdoor");
assert.equal(ambientProfile({sector:"unknown"}).layers.length,0);
for(const sector of ["court","court-artes","court-fundadores","garden","cloister","ceremony-selection","hall","academic-floor-2","academic-floor-3","academic-floor-4","academic-floor-5","academic-floor-6","academic-floor-7","academic-floor-8","academic-basement","academic-north-tower","academic-clock-tower","academic-south-tower","academic-library-mezzanine","residence-aurora","residence-raizalta","residence-brumafria"]){
 const day=ambientProfile({sector,hour:10,occupancy:5}),night=ambientProfile({sector,hour:21,occupancy:5});
 assert(day.layers.length>=1&&day.layers.length<=3);assert(night.night);assert(night.layers.every((l,i)=>l.gain<day.layers[i].gain));
}
assert(ambientProfile({sector:"hall",occupancy:8}).layers[0].gain>ambientProfile({sector:"hall",occupancy:0}).layers[0].gain);
assert.equal(ambientProfile({sector:"garden",area:"greenhouse-annex-herbs",waterDistance:2}).group,"greenhouse");
assert(ambientProfile({sector:"garden",area:"greenhouse-annex-herbs",waterDistance:2}).layers.some(l=>l.id==="water"));
assert(!ambientProfile({sector:"garden",area:"greenhouse-annex-herbs",waterDistance:25}).layers.some(l=>l.id==="water"));
assert.equal(ambientProfile({sector:"academic-floor-2",area:"grande_salao_e_refeitorio"}).group,"dining");
assert.equal(ambientProfile({sector:"garden",area:"garden-botanical-reserve",waterDistance:12}).group,"reserve");
for(const area of ["garden-ornamental-lake","garden-lake-bank","garden-monumental-bridge","garden-lake-lookout"]){
 const near=ambientProfile({sector:"garden",area,waterDistance:1}),far=ambientProfile({sector:"garden",area,waterDistance:30});
 assert.equal(near.group,"lake");assert(near.layers.some(l=>l.id==="water"));assert(!far.layers.some(l=>l.id==="water"||l.id==="owls"));
}
for(const area of ["corujal-vestibule","corujal-gallery","corujal-stair"]){const p=ambientProfile({sector:"messenger-tower",area,activeOwls:4,owlDistance:2});assert(!p.layers.some(l=>l.id==="owls"));}
const owlFacts={sector:"messenger-tower",area:"corujal-perches",activeOwls:4,owlDistance:2};
const owlDay=ambientProfile({...owlFacts,hour:8}),owlNight=ambientProfile({...owlFacts,hour:22});
assert.equal(owlDay.group,"messengerPerches");assert(owlNight.layers.find(l=>l.id==="owls").gain>owlDay.layers.find(l=>l.id==="owls").gain);
assert(!ambientProfile({...owlFacts,activeOwls:0}).layers.some(l=>l.id==="owls"));assert(!ambientProfile({...owlFacts,owlDistance:12}).layers.some(l=>l.id==="owls"));
const owl=ambientSamples("owls");assert.equal(owl.length,AMBIENT_SAMPLE_RATE*AMBIENT_OWL_SECONDS);assert.equal(owl[0],0);assert.equal(owl.at(-1),0);assert(owl.every(v=>Number.isFinite(v)&&Math.abs(v)<=.46));assert(owl.some(v=>Math.abs(v)>.015));assert(owl.filter(v=>v!==0).length<owl.length*.07,"owl texture is sparse, not constant");assert.deepEqual(owl,ambientSamples("owls"));

assert.equal(ambientProfile({sector:"cloister",area:"cloister-west"}).group,"cloisterReading");
assert.equal(ambientProfile({sector:"residence-aurora",area:"aurora-common-study"}).group,"residenceStudy");
assert.equal(ambientProfile({sector:"residence-aurora",area:"aurora-dorm"}).group,"dormitory");
assert.deepEqual(normalizeAmbientPreferences({volume:400,desiredEnabled:true,muted:true}),{version:1,volume:100,desiredEnabled:true,muted:true});
for(const name of ["air","leaves","water","stone","paper","warm"]){
 const sample=ambientSamples(name);assert(sample instanceof Float32Array);assert.equal(sample.length,AMBIENT_SAMPLE_RATE*AMBIENT_SECONDS);assert.equal(Math.abs(sample[0]),0);assert.equal(Math.abs(sample.at(-1)),0);assert(sample.every(s=>Number.isFinite(s)&&Math.abs(s)<=.821));assert(sample.some(s=>Math.abs(s)>.015));assert.deepEqual(sample,ambientSamples(name),"deterministic local procedural noise");
}
let created=0,context,hidden=false,state={sector:"court",hour:8,waterDistance:2},written=[],ticks=new Map(),tickId=0;
class Param{value=0;cancelScheduledValues(){}cancelAndHoldAtTime(){}setValueAtTime(v){this.value=v;}linearRampToValueAtTime(v){this.value=v;}}
class Gain{gain=new Param();connect(){}disconnect(){}}
class Source{constructor(c){this.c=c;}connect(){}disconnect(){}start(){this.c.playing.add(this);}stop(time){if(time>this.c.currentTime){this.end=time;return;}this.c.playing.delete(this);}}
class FakeContext{
 state="suspended";currentTime=0;destination={};playing=new Set();
 createGain(){return new Gain();}
 createBuffer(ch,length,rate){assert.equal(ch,1);assert.equal(rate,AMBIENT_SAMPLE_RATE);return {length,copyToChannel(samples,channel){assert.equal(channel,0);assert.equal(samples.length,length);}};}
 createBufferSource(){return new Source(this);}
 async resume(){this.state="running";}async suspend(){this.state="suspended";}async close(){this.state="closed";}
 tick(){this.currentTime+=2;for(const s of [...this.playing])if(s.end<=this.currentTime){this.playing.delete(s);s.onended?.();}}
}
const engine=createAmbientEngine({getState:()=>state,isHidden:()=>hidden,writePreferences:v=>written.push(v),createContext:()=>{created++;return context=new FakeContext();},interval:f=>{ticks.set(++tickId,f);return tickId;},clearIntervalFn:id=>ticks.delete(id)});
assert.deepEqual(engine.status(),{enabled:false,desiredEnabled:false,muted:false,failed:false,volume:30,crossfadeSeconds:1.2,contextCount:0,contextState:"uncreated",profile:null,night:false,activeSources:0,activeLayers:[],maxSources:6,cachedBuffers:0});
engine.reconcile();engine.setVolume(35);assert.equal(created,0);assert.deepEqual(written.at(-1),{version:1,volume:35,desiredEnabled:false,muted:false});
hidden=true;assert.equal(await engine.enableFromGesture(),false);assert.equal(created,0);hidden=false;
assert(await engine.enableFromGesture());assert.equal(created,1);assert.equal(engine.status().activeSources,3);assert.equal(ticks.size,1);
for(const sector of ["academic-floor-6","residence-aurora","garden","academic-clock-tower","academic-basement","court"]){
 state={sector,hour:21,occupancy:8};engine.reconcile();assert(engine.status().activeSources<=6);assert(context.playing.size<=6);context.tick();engine.reconcile();assert(engine.status().activeSources<=3);assert(context.playing.size<=3);assert.equal(engine.status().profile,ambientProfile(state).group);
}
state={...owlFacts,hour:22};engine.reconcile();assert(engine.status().activeSources<=6);context.tick();engine.reconcile();assert.equal(engine.status().profile,"messengerPerches");assert(engine.status().cachedBuffers<=7);engine.mute();assert(engine.status().muted);assert.equal(engine.status().activeSources,0);assert.equal(context.playing.size,0);assert.equal(ticks.size,0);
assert(await engine.enableFromGesture());assert(engine.status().muted&&engine.status().activeSources===0);assert(await engine.unmuteFromGesture());assert.equal(created,1);hidden=true;engine.visibility();assert.equal(context.state,"suspended");assert.equal(engine.status().activeSources,0);assert.equal(ticks.size,0);
hidden=false;engine.visibility();await Promise.resolve();assert.equal(context.state,"running");assert(engine.status().activeSources>0);assert.equal(created,1);
engine.setVolume(1000);assert.equal(engine.status().volume,100);engine.disable();assert.equal(engine.status().activeSources,0);assert.equal(context.state,"suspended");assert.equal(ticks.size,0);engine.dispose();
let restoredCreated=0,restoredPrefs={volume:43,desiredEnabled:true,muted:true};
const restored=createAmbientEngine({getState:()=>({sector:"ceremony-selection",waterDistance:3}),readPreferences:()=>restoredPrefs,writePreferences:p=>restoredPrefs=p,isHidden:()=>false,createContext:()=>{restoredCreated++;return new FakeContext();},interval:()=>1,clearIntervalFn:()=>{}});
assert.equal(restored.status().contextCount,0);assert.equal(restored.status().enabled,false);assert(restored.status().desiredEnabled&&restored.status().muted);
restored.visibility();restored.reconcile();assert.equal(restoredCreated,0);
assert(await restored.enableFromGesture());assert(restored.status().enabled&&restored.status().muted);assert.equal(restoredCreated,0);
assert(await restored.unmuteFromGesture());assert.equal(restoredCreated,1);assert.equal(restored.status().volume,43);assert(!restored.status().muted);
restored.stopSession();assert(restoredPrefs.desiredEnabled&&!restoredPrefs.muted);assert.equal(restored.status().enabled,false);restored.dispose();
const unsupported=createAmbientEngine({createContext:()=>null});assert.equal(await unsupported.enableFromGesture(),false);assert(unsupported.status().failed);assert.equal(unsupported.status().activeSources,0);
const denied=createAmbientEngine({createContext:()=>({state:"suspended",createGain:()=>new Gain(),destination:{},resume:async()=>{throw Error("blocked")},close:async()=>{}})});assert.equal(await denied.enableFromGesture(),false);assert(denied.status().failed);assert.equal(denied.status().activeSources,0);
console.log("AMBIENT_ORIGINAL_NONMUSICAL_PROFILES_DEFAULT_SILENCE_ONE_CONTEXT_SIX_SOURCE_GATE_VISIBILITY_FAILURE_PASS");
