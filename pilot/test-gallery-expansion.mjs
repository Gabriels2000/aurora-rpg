import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {blocked,plan,wingRooms,hallLocation} from "./src/reception.js";
import {validPopulationRoutes} from "./src/school-population.js";
import {GALLERY_EXTENSION_FURNITURE,GALLERY_EXTENSION_ROUTES,LEGACY_GALLERY_EDGE,GALLERY_WALK_EDGE} from "./src/gallery-expansion.js";
const legacy=JSON.parse(readFileSync(new URL("./test-fixtures/pre-lote7-gallery-plan.json",import.meta.url)));
const contains=(r,x,z,m)=>x>=r.minX-m&&x<=r.maxX+m&&z>=r.minZ-m&&z<=r.maxZ+m;
function oldBlocked(x,z){return !legacy.walkable.some(r=>contains(r,x,z,-.34))||legacy.obstacles.some(r=>contains(r,x,z,.34));}
let oldClear=0,newClear=0;
for(let x=legacy.bounds.minX;x<=legacy.bounds.maxX;x+=.25)for(let z=legacy.bounds.minZ;z<=legacy.bounds.maxZ;z+=.25)
 if(!oldBlocked(x,z)){oldClear++;assert(!blocked(x,z),"old valid point newly blocked "+x+","+z);}
for(let x=plan.bounds.minX;x<=plan.bounds.maxX;x+=.25)for(let z=plan.bounds.minZ;z<=plan.bounds.maxZ;z+=.25)if(!blocked(x,z))newClear++;
const area=r=>(r.maxX-r.minX)*(r.maxZ-r.minZ);
for(const room of wingRooms){
 const old=legacy.rooms.find(r=>r.id===room.id);assert(old);
 const ratio=area(room)/area(old);assert(ratio>2.1&&ratio<2.5,ratio);
 assert.equal(hallLocation(room.side*45,room.z).id,room.id);
 const step=.25,key=(x,z)=>x+","+z,start=[Math.round(room.side*26.2/step),Math.round(room.z/step)],queue=[start],seen=new Set([key(...start)]);
 for(let i=0;i<queue.length;i++){const [x,z]=queue[i];for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,b=z+dz,k=key(a,b);if(!seen.has(k)&&!blocked(a*step,b*step)){seen.add(k);queue.push([a,b]);}}}
 const target=[Math.round(room.side*(room.id==="clubs"?42:45)/step),Math.round(room.z/step)];
 assert(seen.has(key(...target)),room.id+" deep display wing unreachable");
 assert(blocked(room.side*(GALLERY_WALK_EDGE+.3),room.z));
 console.log("GALLERY_ROOM_AREA_REAL_PATH_PASS",room.id,ratio.toFixed(3),area(old),area(room));
}
assert(GALLERY_EXTENSION_FURNITURE.every(p=>Math.abs(p.x)>LEGACY_GALLERY_EDGE&&blocked(p.x,p.z)));
const routes=validPopulationRoutes(GALLERY_EXTENSION_ROUTES,blocked);assert.equal(routes.length,4,"new contextual routes not collision safe");
assert(newClear>oldClear*1.15);
console.log("LOTE7_GALLERY_LEGACY_COORDINATES_NEW_AREA_COLLISION_ROUTES_PASS",{oldClear,newClear,additionalProps:GALLERY_EXTENSION_FURNITURE.length});

// Actual CI route regression: fixture at (-35.7,-37.6) remains valid but
// the new gallery cabinet obstructs the old horizontal destination.
// Check the new route, plus clearance, without moving a collider.
assert(!blocked(-35.7,-37.6));assert(blocked(-44,-37.6));
for(let z=-37.6;z>=-38.95;z-=.05)assert(!blocked(-35.7,z));
for(let x=-35.7;x>=-44.2;x-=.05)for(const z of [-39.17,-38.95,-38.73])assert(!blocked(x,z));
assert.equal(hallLocation(-44.2,-38.95).id,hallLocation(-44,-37.6).id);
console.log("RETRATOS_DEEP_GALLERY_ALTERNATE_AISLE_COLLISION_PASS");
