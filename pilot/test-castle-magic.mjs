import assert from "node:assert/strict";
import {NullEngine,Scene,TransformNode,VertexBuffer} from "@babylonjs/core";
import {CASTLE_MAGIC_TARGETS,castleMagicAction,castleMagicCoherent,validCastleMagic,castleMagicNotes} from "./src/castle-magic-progress.js";
import {SUPERVISED_RESPONSE_DELAY_MS} from "./src/practice-visual-effects.js";
import {mountCastleMagic} from "./src/castle-magic-world.js";
import {planLote8Magic,canPresentLote8Magic} from "./src/lote8-magic-intent.js";
import {blocked,hallLocation} from "./src/reception.js";
import {gardenBlocked,gardenLocation} from "./src/greenhouse-garden.js";
import {narrativeFacts,narrativeProgressCoherent,narrativeView,normalizeNarrativeProgress} from "./src/narrative-engine.js";
import {validatePortableJourney} from "./src/journey.js";
import {recordedAtlasDiscoveries} from "./src/ui/lote8-atlas.js";
import {castleMagicFixture} from "./castle-magic-fixture.mjs";
const {story,wallet,position}=castleMagicFixture(),facts=narrativeFacts(story,wallet),base=story.narrativeProgress;
const state={spellUnlocked:true,registered:true,accessEvents:facts.accessEvents,lessonProgress:story.lessonProgress,spellPractice:base.spellPractice};
const states={...base};let record;
function route(start,end,isBlocked){
 const step=.4,key=(x,z)=>x+","+z,initial=[Math.round(start.x/step),Math.round(start.z/step)],queue=[initial],seen=new Set([key(...initial)]);
 for(let i=0;i<queue.length;i++){
  const [a,b]=queue[i],x=a*step,z=b*step;
  if(Math.hypot(x-end.x,z-end.z)<.5&&!isBlocked(x,z))return queue.length;
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=a+dx,nz=b+dz,k=key(nx,nz);if(seen.has(k)||isBlocked(nx*step,nz*step))continue;seen.add(k);queue.push([nx,nz]);}
 }
 return 0;
}
for(const t of CASTLE_MAGIC_TARGETS){
 const collision=t.room==="hall"?blocked:gardenBlocked,location=t.room==="hall"?hallLocation:gardenLocation;
 assert.equal(location(t.x,t.z).label,t.place);assert(!collision(t.x,t.z)&&collision(t.target.x,t.target.z));
 assert(route(t.room==="hall"?{x:0,z:-12.1}:{x:0,z:5.25},t,collision)>0,t.id+" unreachable");
 const origin={x:t.x,y:0,z:t.z},action={type:"cast",actor:t.id,spell:t.spell,room:t.room,position:origin};
 assert(!castleMagicAction(record,base.spellPractice,facts,{...action,position:{...origin,y:4}}).changed);
 assert(!castleMagicAction(record,base.spellPractice,facts,{...action,position:{...origin,x:t.x+5}}).changed);
 assert(!castleMagicAction(record,base.spellPractice,facts,{...action,spell:"lumen"}).changed);
 assert(!castleMagicAction(record,base.spellPractice,{...facts,accessEvents:[]},action).changed);
 assert(!castleMagicAction(undefined,undefined,facts,action).changed);
 if(t.requires.length){assert(!castleMagicAction(undefined,base.spellPractice,facts,action).changed);for(const req of t.requires)assert(!castleMagicAction({version:1,completed:t.requires.filter(x=>x!==req)},base.spellPractice,facts,action).changed);assert(!validCastleMagic({version:1,completed:[t.id,...t.requires]}));}
 const result=castleMagicAction(record,base.spellPractice,facts,action);assert(result.changed&&result.cast===t.spell);
 const args={spell:t.spell,state,kind:"castle-target",room:t.room,origin,actor:t,authority:result,isBlocked:collision};
 const plan=planLote8Magic(args);assert(plan.ok,t.id+" "+plan.message);assert.deepEqual(plan.target,t.target);
 assert(plan.requiresCommit&&!canPresentLote8Magic(plan)&&canPresentLote8Magic(plan,{committed:true}));
 assert(!planLote8Magic({...args,authority:null}).ok);assert(!planLote8Magic({...args,actor:{...t,x:t.x+.2}}).ok);
 assert(!planLote8Magic({...args,state:{...state,spellPractice:undefined}}).ok);
 assert(!planLote8Magic({...args,isBlocked:()=>true}).ok);
 assert(!planLote8Magic({...args,origin:{...origin,x:t.x+2}}).ok);
 assert(!planLote8Magic({...args,origin:{...origin,y:4}}).ok);
 record=result.record;assert(castleMagicCoherent(record,base.spellPractice,facts));
 assert(!castleMagicAction(record,base.spellPractice,facts,action).changed);
}
const legacy={version:1,completed:CASTLE_MAGIC_TARGETS.slice(0,3).map(t=>t.id)};
assert(castleMagicCoherent(legacy,base.spellPractice,facts));assert.deepEqual(normalizeNarrativeProgress({...base,castleMagic:legacy},facts).castleMagic,legacy);
for(const t of CASTLE_MAGIC_TARGETS.slice(3)){const action={type:"cast",actor:t.id,spell:t.spell,room:t.room,position:{x:t.x,y:0,z:t.z}};assert(!castleMagicAction(undefined,{version:1,completed:["ventus","motus","aqua"]},facts,action).changed);assert(!castleMagicAction(undefined,base.spellPractice,{...facts,practiceLessons:facts.practiceLessons.filter(id=>id!==t.spell)},action).changed);}
states.castleMagic=record;
assert(narrativeProgressCoherent(states,facts));assert.deepEqual(normalizeNarrativeProgress(states,facts).castleMagic,record);
const restored=JSON.parse(JSON.stringify({format:"Aurora.1",records:[position,{...story,narrativeProgress:states},wallet,null,null]}));
assert(validatePortableJourney(restored));const incoherent={version:1,completed:record.completed.filter(id=>id!=="castle-refectio-reading-disc")};assert.throws(()=>validatePortableJourney({...restored,records:[position,{...story,narrativeProgress:{...states,castleMagic:incoherent}},wallet,null,null]}));assert(!normalizeNarrativeProgress({...states,castleMagic:incoherent},facts).castleMagic.completed.includes("castle-motus-balance"));assert.throws(()=>validatePortableJourney({...restored,records:[position,{...story,narrativeProgress:{...states,spellPractice:undefined}},wallet,null,null]}));
assert(!validCastleMagic({version:1,completed:[record.completed[0],record.completed[0]]}));
assert(!validCastleMagic({version:1,completed:["unknown"]}));
assert.deepEqual(normalizeNarrativeProgress({...states,castleMagic:{version:1,completed:["unknown"]}},facts).spellPractice,states.spellPractice);
assert.equal(castleMagicNotes(record).length,CASTLE_MAGIC_TARGETS.length);assert.equal(narrativeView(states,facts).fieldNotes.length,CASTLE_MAGIC_TARGETS.length);assert.equal(recordedAtlasDiscoveries({castleMagic:record}).length,CASTLE_MAGIC_TARGETS.length);assert.deepEqual(recordedAtlasDiscoveries(),[]);
const engine=new NullEngine(),scene=new Scene(engine),root=new TransformNode("parent",scene);
for(const room of ["hall","garden"]){
 const world=mountCastleMagic(scene,root,room),expected=CASTLE_MAGIC_TARGETS.filter(t=>t.room===room);
 assert.equal(world.actors.length,expected.length);assert(world.snapshot().triangles<1200&&world.snapshot().meshes<=expected.length*3);
 assert(scene.lights.length===0&&scene.textures.length===0);
 if(room==="hall"){const m=scene.getMeshByName("Mostrador dos ventos · movimento"),colors=m.getVerticesData(VertexBuffer.ColorKind),palette=new Set();for(let i=0;i<colors.length;i+=4)palette.add(colors.slice(i,i+3).join(","));assert(palette.size>=8);assert(m.getVerticesData(VertexBuffer.NormalKind).every(Number.isFinite));}
 for(const t of expected){
  const initial=world.snapshot().entries.find(e=>e.id===t.id),delay=["refectio_minor","aeris_levitas","flamma_minor","sphaera","custodia_minor"].includes(t.spell)?SUPERVISED_RESPONSE_DELAY_MS:0;world.animate(t.id,0);if(delay){world.update(delay-1);assert.equal(world.snapshot().entries.find(e=>e.id===t.id).amount,0);}world.update(delay+675);
  const midway=world.snapshot().entries.find(e=>e.id===t.id);assert.equal(midway.amount,.5);
  world.update(delay+1350);const final=world.snapshot().entries.find(e=>e.id===t.id);assert.equal(final.amount,1);
  if(t.id==="castle-motus-balance"){assert(initial.beamTilt===.25&&midway.beamTilt===.125&&final.beamTilt===0);assert(final.counterweight>.17&&midway.counterweight>.10);}
  if(t.spell==="ventus"){assert.equal(initial.rotation,0);assert(midway.rotation>6);assert(final.rotation>12);assert(midway.markY>.17&&midway.markY<.19&&final.markY===.36);}
  if(t.spell==="refectio_minor"){assert(initial.fragmentGap>.4&&midway.fragmentGap>.18&&midway.fragmentGap<.24);assert(final.fragmentGap<.001&&final.fragmentCount===3);}
  if(t.spell==="aeris_levitas"){assert(midway.level>.23);assert(final.level<.001&&final.peakHeight>.23&&final.markY>.21);}
  if(t.spell==="flamma_minor"){assert(initial.indicatorLevel<.04&&midway.indicatorLevel>.5&&midway.indicatorLevel<.55&&final.indicatorLevel===1);}
  if(t.spell==="sphaera"){assert(initial.shapeX<.6&&initial.shapeY>1.4&&midway.shapeX>.77&&midway.shapeY>1.2);assert(final.shapeX===1&&final.shapeY===1&&final.shapeZ===1);}
  if(t.spell==="custodia_minor"){assert(!initial.shieldVisible&&initial.pulseZ>.14&&midway.shieldVisible&&midway.pulseZ<-.04);assert(!final.shieldVisible&&final.deflected&&final.pulseZ>.14&&final.markX>.06);}
 }
 world.refresh(undefined);assert(world.snapshot().entries.every(e=>e.amount===0));world.refresh(record);assert(world.snapshot().entries.every(e=>e.amount===1));for(const e of world.snapshot().entries){if(e.id==="castle-refectio-reading-disc")assert(e.fragmentGap<.001);if(e.id==="castle-aeris-calibration")assert(e.level<.001&&e.markY>.21);if(e.id==="castle-flamma-club-disc")assert(e.indicatorLevel===1);if(e.id==="castle-sphaera-club-model")assert(e.shapeX===1&&e.shapeY===1&&e.shapeZ===1);if(e.id==="castle-custodia-reading-plate")assert(!e.shieldVisible&&e.markX>.06);}
 world.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.materials.length,0);
}
engine.dispose();
console.log("CASTLE_MAGIC_9_AUTHORIZED_ENVIRONMENTAL_TARGETS_ROUTE_OBSTACLE_SAVE_ATLAS_DISPOSAL_PASS");
