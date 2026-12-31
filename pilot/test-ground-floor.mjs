import assert from "node:assert/strict";
import {entranceGalleryFixtures} from "./src/entrance-rich-detail.js";
import {readFileSync} from "node:fs";
import {blocked,hallLocation,wingRooms,hallDialogue,stops,plan,WING_LAYOUT,expandedWingFurniture} from "./src/reception.js";
import {gardenBlocked,greenhouses,bridges,gardenGate,gardenGateCollider,gardenSpawn,gardenReturn,gardenLocation,gardenAuthorized,makeGreenhouseGarden,makeGardenGateway} from "./src/greenhouse-garden.js";
for(const room of wingRooms){
  for(let x=13.1;x<=35.7;x+=.25)assert(!blocked(x*room.side,room.z),"blocked passage "+room.id);
  for(const offset of [-2.8,2.8])assert(blocked(room.side*23.85,room.z+offset),"missing wall "+room.id);
  assert.equal(hallLocation(room.side*26.2,room.z).label,room.label);
  assert.equal(hallLocation(room.centerX,room.centerZ).label,room.label);
  assert(room.maxX-room.minX>=26&&room.maxX-room.minX<=28,"room width "+room.id);
  assert(room.maxZ-room.minZ>=11&&room.maxZ-room.minZ<=15,"room depth "+room.id);
  assert(!blocked(room.side*35.7,room.z),"expanded room path "+room.id);
  assert(blocked(room.side*(WING_LAYOUT.outerX+.1),room.z),"outer wall "+room.id);
}
for(const id of ["grand-stairs","portrait","trophy","monitor","student"])assert(stops.some(s=>s.id===id)&&hallDialogue[id]);
// Previously decorative stairs are now real walkable flights; their rails
// and the center menu approach remain solid/accessible as intended.
for(const cx of [-7.7,7.7]){
  assert(!blocked(cx,-52));
  assert(blocked(cx-2.37,-52)&&blocked(cx+2.37,-52));
}
assert(!blocked(0,-53.2));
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
assert.equal(entranceGalleryFixtures.length,10);
for(const f of entranceGalleryFixtures){
 assert(Math.abs(f.x)-f.w/2>13.5&&Math.abs(f.x)+f.w/2<14.35+.01);
 assert(![-50.5,-39.5].some(z=>Math.abs(z-f.z)<1.75+f.d/2),"gallery doorway overlapped");
 if(f.y===0){
   for(let x=f.x-f.w/2-.34;x<=f.x+f.w/2+.34;x+=.025)
     for(let z=f.z-f.d/2-.34;z<=f.z+f.d/2+.34;z+=.025)
       assert(blocked(x,z),"new ground furniture cannot overlap existing walkable capsule: "+f.kind+" "+x+","+z);
 }else assert(f.y>2.15,"elevated display must not intersect avatar");
}
const legacy=JSON.parse(readFileSync(new URL("./test-fixtures/legacy-g0-navigation.json",import.meta.url),"utf8"));
const contains=(r,x,z,m)=>x>=r.minX-m&&x<=r.maxX+m&&z>=r.minZ-m&&z<=r.maxZ+m;
function oldBlocked(x,z){return !legacy.walkable.some(r=>contains(r,x,z,-.34))||legacy.obstacles.some(r=>contains(r,x,z,.34));}
let legacyPoints=0;
for(let x=legacy.bounds.minX;x<=legacy.bounds.maxX;x+=.125)for(let z=legacy.bounds.minZ;z<=legacy.bounds.maxZ;z+=.125){
  if(!oldBlocked(x,z)){legacyPoints++;assert(!blocked(x,z),"legacy valid save became blocked: "+x+","+z);}
}
for(const prop of expandedWingFurniture)assert(blocked(prop.x,prop.z),"furniture needs collision "+prop.kind);
assert.equal(plan.bounds.minX,-WING_LAYOUT.outerX-1.15);assert.equal(plan.bounds.maxX,WING_LAYOUT.outerX+1.15);
assert.equal(plan.bounds.minZ,-61.5);
for(const side of [-1,1]){
  assert(blocked(side*22.175,WING_LAYOUT.north));
  assert(blocked(side*22.175,WING_LAYOUT.south));
  assert(!blocked(side*22.175,-55.5));
  assert(!blocked(side*22.175,-34.8));
}
console.log("G0_EXPANDED_ROOM_AND_LEGACY_SAVE_GRID_PASS",JSON.stringify({legacyPoints,rooms:wingRooms.map(r=>({id:r.id,width:r.maxX-r.minX,depth:r.maxZ-r.minZ}))}));
console.log("G0_ROOM_WALLS_DOORS_STAIRS_AND_GARDEN_BRIDGES_PASS");
