import assert from "node:assert/strict";
import {NullEngine,Scene,TransformNode} from "@babylonjs/core";
import {CASTLE_MAGIC_TARGETS,castleMagicAction,castleMagicCoherent,validCastleMagic,castleMagicNotes} from "./src/castle-magic-progress.js";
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
states.castleMagic=record;
assert(narrativeProgressCoherent(states,facts));assert.deepEqual(normalizeNarrativeProgress(states,facts).castleMagic,record);
const restored=JSON.parse(JSON.stringify({format:"Aurora.1",records:[position,{...story,narrativeProgress:states},wallet,null,null]}));
assert(validatePortableJourney(restored));assert.throws(()=>validatePortableJourney({...restored,records:[position,{...story,narrativeProgress:{...states,spellPractice:undefined}},wallet,null,null]}));
assert(!validCastleMagic({version:1,completed:[record.completed[0],record.completed[0]]}));
assert(!validCastleMagic({version:1,completed:["unknown"]}));
assert.deepEqual(normalizeNarrativeProgress({...states,castleMagic:{version:1,completed:["unknown"]}},facts).spellPractice,states.spellPractice);
assert.equal(castleMagicNotes(record).length,3);assert.equal(narrativeView(states,facts).fieldNotes.length,3);assert.equal(recordedAtlasDiscoveries({castleMagic:record}).length,3);assert.deepEqual(recordedAtlasDiscoveries(),[]);
const engine=new NullEngine(),scene=new Scene(engine),root=new TransformNode("parent",scene);
for(const room of ["hall","garden"]){
 const world=mountCastleMagic(scene,root,room),expected=CASTLE_MAGIC_TARGETS.filter(t=>t.room===room);
 assert.equal(world.actors.length,expected.length);assert(world.snapshot().triangles<1200&&world.snapshot().meshes<=expected.length*3);
 assert(scene.lights.length===0&&scene.textures.length===0);
 for(const t of expected){world.animate(t.id,0);world.update(675);assert.equal(world.snapshot().entries.find(e=>e.id===t.id).amount,.5);world.update(1350);assert.equal(world.snapshot().entries.find(e=>e.id===t.id).amount,1);}
 world.refresh(undefined);assert(world.snapshot().entries.every(e=>e.amount===0));world.refresh(record);assert(world.snapshot().entries.every(e=>e.amount===1));
 world.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.materials.length,0);
}
engine.dispose();
console.log("CASTLE_MAGIC_3_AUTHORIZED_ENVIRONMENTAL_TARGETS_ROUTE_OBSTACLE_SAVE_ATLAS_DISPOSAL_PASS");
