import assert from "node:assert/strict";
import {Scene,NullEngine} from "@babylonjs/core";
import {gardenBlocked,gardenLocation,makeGreenhouseGarden} from "./src/greenhouse-garden.js";

import {wings} from "./src/reserve-wings.js";
import {validatePortableJourney} from "./src/journey.js";
const story={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"]},wallet={version:1,cutsceneCompleted:true,studentCoins:8,inventory:[]};
const packet=(x,z,s=story)=>({format:"Aurora.1",records:[{version:1,room:"garden",x,z},s,wallet,null,null]});
const cells=new Set();
let old=0,now=0;
for(let i=-170;i<=170;i++)for(let j=-314;j<=38;j++){
 const x=i*.2,z=j*.2;
 if(gardenBlocked(x,z))continue;
 cells.add(i+","+j);
 if(z>=-43.4&&z< -29.3){
   now++;
   if(Math.abs(x)<=12.80)old++;
 }
}
const queue=["0,-180"],seen=new Set(queue);
for(const p of queue){
 const [x,z]=p.split(",").map(Number);
 for(const key of [[x+1,z],[x-1,z],[x,z-1],[x,z+1]].map(pair=>pair.join(","))){
   if(cells.has(key)&&!seen.has(key)){seen.add(key);queue.push(key);}
 }
}
assert.equal(cells.size,seen.size);
const engine=new NullEngine(),scene=new Scene(engine),garden=makeGreenhouseGarden(scene);
for(const wing of wings){
 for(const a of wing.actors){
   assert(!gardenBlocked(a.x,a.z));assert.equal(gardenLocation(a.x,a.z).id,wing.id);
   assert.doesNotThrow(()=>validatePortableJourney(packet(a.x,a.z)));
   assert.throws(()=>validatePortableJourney(packet(a.x,a.z,{...story,registration:4})));
   garden.updateReserve(a);
 }
 for(const item of wing.items)assert(gardenBlocked(item.x,item.z));
 console.log(wing.id,garden.reserveStatus().triangles);
}
assert(now/old>=2.5&&now/old<=3.0);
console.log({old:old*.04,now:now*.04,ratio:now/old,connected:seen.size});
garden.dispose();scene.dispose();engine.dispose();
