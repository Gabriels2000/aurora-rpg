import assert from "node:assert/strict";
import {blocked,plan,stops,hallLocation} from "./src/reception.js";
import {offices} from "./src/administrative-wings.js";
import {validatePortableJourney} from "./src/journey.js";
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true};
const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[{id:"aurora_page_guardian_secret",name:"Anotação da guardiã",quantity:1}]};
const pos=(room,x,z)=>({version:1,room,x,z});
const backup=(location,story,economy=wallet,school=null)=>({format:"Aurora.1",records:[location,story,economy,{version:1,hp:76,maxHp:100},school]});
for(const o of offices){
  const s=o.side,actor=stops.find(a=>a.id===(o.director?"director":"register"));
  assert.equal(actor.x,s*7);
  assert.equal(actor.z,-18.35);
  assert(!blocked(actor.x,actor.z));
  for(let x=7;x<=23.5;x+=.05)assert(!blocked(s*x,-17.05),String(s*x));
  for(let z=-17.05;z>=-24.3;z-=.05)assert(!blocked(s*14.85,z),String(z));
  for(const f of o.furniture)assert(blocked(f.x,f.z),f.kind);
  for(const w of o.walls)assert(blocked(w.x,w.z));
  assert(plan.walkable.includes(o.floor));
  assert.equal(hallLocation(19*s,-17).id,o.director?"director":"registry");
  const data=backup(pos("hall",19*s,-17),base);
  assert.deepEqual(validatePortableJourney(structuredClone(data)),data);
  assert(blocked(27*s,-17));
  assert.throws(()=>validatePortableJourney(backup(pos("hall",99*s,-17),base)));
  assert(blocked(13.64*s,-22));
}
console.log("OFFICE_BAYS_DESKS_PERIMETER_AND_SAVE_PASS");
