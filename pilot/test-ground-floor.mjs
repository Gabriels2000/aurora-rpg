import assert from "node:assert/strict";
import {blocked,hallLocation,wingRooms,hallDialogue,stops} from "./src/reception.js";
import {gardenBlocked,greenhouses,bridges,gardenGate,gardenGateCollider,gardenSpawn,gardenReturn,gardenLocation,gardenAuthorized,makeGreenhouseGarden,makeGardenGateway} from "./src/greenhouse-garden.js";
for(const room of wingRooms){
  for(let x=13.1;x<=29.3;x+=.25)assert(!blocked(x*room.side,room.z),"blocked passage "+room.id);
  for(const offset of [-2.8,2.8])assert(blocked(room.side*23.85,room.z+offset),"missing wall "+room.id);
  assert.equal(hallLocation(room.side*26.2,room.z).label,room.label);
}
for(const id of ["grand-stairs","portrait","trophy","monitor","student"])assert(stops.some(s=>s.id===id)&&hallDialogue[id]);
assert(blocked(7.7,-52)&&blocked(-7.7,-52)&&!blocked(0,-53.2));
assert(!blocked(0,-12.1));
assert.equal(greenhouses.length,3);assert.equal(bridges.length,2);
for(let x=-19;x<=19;x+=.1)assert(!gardenBlocked(x,4.5),"bridge route disconnected "+x);
for(const b of bridges){assert(gardenBlocked(b.x,0));assert(gardenBlocked(b.x,6.2));}
for(const g of greenhouses)for(let z=4.5;z>=-4;z-=.2)assert(!gardenBlocked(g.x,z),"greenhouse entrance blocked");
assert(!gardenBlocked(gardenSpawn.x,gardenSpawn.z));assert(!gardenBlocked(gardenReturn.x,gardenReturn.z));
assert.equal(gardenLocation(-15,-1).id,"greenhouse-1");assert.equal(gardenLocation(7.5,4.5).id,"greenhouse-bridge-2");
for(const g of greenhouses){assert(gardenBlocked(g.x+2.65,-3.8));assert(!gardenBlocked(g.x,-2.1));}
const story={questStep:6,registration:5,spellUnlocked:true,selectedHouse:"Aurora",litLanterns:["lantern1","lantern2","lantern3"]};
assert(gardenAuthorized(story,{cutsceneCompleted:true}));assert(!gardenAuthorized({...story,registration:4},{cutsceneCompleted:true}));assert(!gardenAuthorized(story,{cutsceneCompleted:false}));
assert(gardenGate.z<gardenGateCollider.minZ&&Math.abs(gardenGate.x)<12);
console.log("G0_ROOM_WALLS_DOORS_STAIRS_AND_GARDEN_BRIDGES_PASS");
