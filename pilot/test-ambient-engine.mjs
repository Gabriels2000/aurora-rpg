import assert from "node:assert/strict";
import {ambientProfile,ambientSamples,createAmbientEngine,AMBIENT_DEFAULT_VOLUME,AMBIENT_MAX_SOURCES,AMBIENT_SAMPLE_RATE,AMBIENT_SECONDS} from "./src/ambient-engine.js";
const profile=ambientProfile({sector:"court",hour:8,occupancy:0});
assert.equal(AMBIENT_DEFAULT_VOLUME,30);assert.equal(AMBIENT_MAX_SOURCES,6);assert.equal(profile.group,"outdoor");
assert.equal(ambientProfile({sector:"unknown"}).layers.length,0);
for(const sector of ["court","garden","cloister","ceremony-selection","hall","academic-floor-2","academic-floor-3","academic-floor-4","academic-floor-5","academic-floor-6","academic-floor-7","academic-floor-8","academic-basement","academic-north-tower","academic-clock-tower","academic-south-tower","academic-library-mezzanine","residence-aurora","residence-raizalta","residence-brumafria"]){
 const day=ambientProfile({sector,hour:10,occupancy:5}),night=ambientProfile({sector,hour:21,occupancy:5});
 assert(day.layers.length>=2&&day.layers.length<=3);assert(night.night);assert(night.layers.every((l,i)=>l.gain<day.layers[i].gain));
}
assert(ambientProfile({sector:"hall",occupancy:8}).layers[0].gain>ambientProfile({sector:"hall",occupancy:0}).layers[0].gain);
for(const name of ["air","leaves","water","stone","paper","warm"]){
 const sample=ambientSamples(name);assert(sample instanceof Float32Array);assert.equal(sample.length,AMBIENT_SAMPLE_RATE*AMBIENT_SECONDS);assert.equal(Math.abs(sample[0]),0);assert.equal(Math.abs(sample.at(-1)),0);assert(sample.every(s=>Number.isFinite(s)&&Math.abs(s)<=.821));assert(sample.some(s=>Math.abs(s)>.015));assert.deepEqual(sample,ambientSamples(name),"deterministic local procedural noise");
}
let created=0,context,hidden=false,state={sector:"court",hour:8},written=[],ticks=new Map(),tickId=0;
class Param{value=0;cancelScheduledValues(){}cancelAndHoldAtTime(){}setValueAtTime(v){this.value=v;}linearRampToValueAtTime(v){this.value=v;}}
class Gain{gain=new Param();connect(){}disconnect(){}}
class Source{constructor(c){this.c=c;}connect(){}disconnect(){}start(){this.c.playing.add(this);}stop(time){if(time>this.c.currentTime){this.end=time;return;}this.c.playing.delete(this);}}
class FakeContext{
 state="suspended";currentTime=0;destination={};playing=new Set();
 createGain(){return new Gain();}
 createBuffer(ch,length,rate){assert.equal(ch,1);assert.equal(rate,AMBIENT_SAMPLE_RATE);return {length,copyToChannel(samples,channel){assert.equal(channel,0);assert.equal(samples.length,length);}};}
 createBufferSource(){return new Source(this);}
 async resume(){this.state="running";}async suspend(){this.state="suspended";}async close(){this.state="closed";}
 tick(){this.currentTime++;for(const s of [...this.playing])if(s.end<=this.currentTime){this.playing.delete(s);s.onended?.();}}
}
const engine=createAmbientEngine({getState:()=>state,isHidden:()=>hidden,writeVolume:v=>written.push(v),createContext:()=>{created++;return context=new FakeContext();},interval:f=>{ticks.set(++tickId,f);return tickId;},clearIntervalFn:id=>ticks.delete(id)});
assert.deepEqual(engine.status(),{enabled:false,muted:false,failed:false,volume:30,contextCount:0,contextState:"uncreated",profile:null,night:false,activeSources:0,maxSources:6,cachedBuffers:0});
engine.reconcile();engine.setVolume(35);assert.equal(created,0);assert.deepEqual(written,[35]);
hidden=true;assert.equal(await engine.enableFromGesture(),false);assert.equal(created,0);hidden=false;
assert(await engine.enableFromGesture());assert.equal(created,1);assert.equal(engine.status().activeSources,3);assert.equal(ticks.size,1);
for(const sector of ["academic-floor-6","residence-aurora","garden","academic-clock-tower","academic-basement","court"]){
 state={sector,hour:21,occupancy:8};engine.reconcile();assert(engine.status().activeSources<=6);assert(context.playing.size<=6);context.tick();engine.reconcile();assert(engine.status().activeSources<=3);assert(context.playing.size<=3);assert.equal(engine.status().profile,ambientProfile(state).group);
}
engine.mute();assert(engine.status().muted);assert.equal(engine.status().activeSources,0);assert.equal(context.playing.size,0);assert.equal(ticks.size,0);
assert(await engine.enableFromGesture());assert.equal(created,1);hidden=true;engine.visibility();assert.equal(context.state,"suspended");assert.equal(engine.status().activeSources,0);assert.equal(ticks.size,0);
hidden=false;engine.visibility();await Promise.resolve();assert.equal(context.state,"running");assert(engine.status().activeSources>0);assert.equal(created,1);
engine.setVolume(1000);assert.equal(engine.status().volume,100);engine.disable();assert.equal(engine.status().activeSources,0);assert.equal(context.state,"suspended");assert.equal(ticks.size,0);engine.dispose();
const unsupported=createAmbientEngine({createContext:()=>null});assert.equal(await unsupported.enableFromGesture(),false);assert(unsupported.status().failed);assert.equal(unsupported.status().activeSources,0);
const denied=createAmbientEngine({createContext:()=>({state:"suspended",createGain:()=>new Gain(),destination:{},resume:async()=>{throw Error("blocked")},close:async()=>{}})});assert.equal(await denied.enableFromGesture(),false);assert(denied.status().failed);assert.equal(denied.status().activeSources,0);
console.log("AMBIENT_ORIGINAL_NONMUSICAL_PROFILES_DEFAULT_SILENCE_ONE_CONTEXT_SIX_SOURCE_GATE_VISIBILITY_FAILURE_PASS");
