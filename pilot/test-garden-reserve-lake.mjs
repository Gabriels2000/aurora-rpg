import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {NullEngine,Scene,ArcRotateCamera,Vector3} from "@babylonjs/core";
import {gardenPlan,gardenBlocked,gardenLocation,gardenAuthorized,gardenActors,greenhouses,bridges,gardenSpawn,gardenReturn,makeGreenhouseGarden} from "./src/greenhouse-garden.js";
import {gardenExpansion,gardenRearBridges,gardenAnnexes,gardenTerraces} from "./src/garden-expansion.js";
import {GARDEN_RESERVE_BOUNDS,RESERVE_WALKABLE,RESERVE_OBSTACLES,RESERVE_FIXTURES,RESERVE_WATER_AREAS,RESERVE_BRIDGE_RAILS,RESERVE_SHORE_RAILS,RESERVE_PERIMETER_RAILS,RESERVE_ACTORS,MONUMENTAL_BRIDGE,LAKE_LOOKOUT,RESERVE_CHUNK_BUDGET} from "./src/garden-reserve-plan.js";
import {validatePortableJourney} from "./src/journey.js";
import {TEMPORUS_ENCOUNTER} from "./src/temporus-quest.js";
import {RESEARCH_RUNES} from "./src/research-data.js";
const oldWalkable=gardenPlan.walkable.slice(0,-RESERVE_WALKABLE.length),oldObstacles=gardenPlan.obstacles.slice(0,-RESERVE_OBSTACLES.length);
const contains=(r,x,z,m)=>x>=r.minX-m&&x<=r.maxX+m&&z>=r.minZ-m&&z<=r.maxZ+m;
const oldBlocked=(x,z)=>!oldWalkable.some(r=>contains(r,x,z,-.34))||oldObstacles.some(r=>contains(r,x,z,.34));
const step=.20,grid=new Set(),legacy=new Set();let reserveCells=0,lakeCells=0,bridgeCells=0;
for(let ix=-110;ix<=110;ix++)for(let iz=-314;iz<=39;iz++){
 const x=ix*step,z=iz*step,k=ix+","+iz,prior=oldBlocked(x,z),after=gardenBlocked(x,z);
 if(!prior){legacy.add(k);assert(!after,"old save/route invalidated "+x+","+z);}
 if(!after){grid.add(k);if(prior){if(z>=-43.4)reserveCells++;else lakeCells++;if(z<-44.5&&z>-57.6&&Math.abs(x)<MONUMENTAL_BRIDGE.width/2)bridgeCells++;}}
}
const start="0,26",queue=[start],seen=new Set(queue);assert(grid.has(start));
for(let i=0;i<queue.length;i++){const [x,z]=queue[i].split(",").map(Number);for(const [dx,dz] of [[0,1],[0,-1],[1,0],[-1,0]]){const k=(x+dx)+","+(z+dz);if(grid.has(k)&&!seen.has(k)){seen.add(k);queue.push(k);}}}
// Both newly added shores, reserve trails and bridge must belong to same component.
for(const k of grid)if(!legacy.has(k))assert(seen.has(k),"isolated new walkable cell "+k);
assert.equal(bridges.length+gardenRearBridges.length,4);assert.equal(greenhouses.length,3);
assert.deepEqual(gardenPlan.bounds,GARDEN_RESERVE_BOUNDS);
for(const a of [gardenSpawn,gardenReturn,TEMPORUS_ENCOUNTER,...greenhouses,...gardenAnnexes,...gardenTerraces,...gardenActors,...RESEARCH_RUNES.filter(r=>r.room==="garden")])assert(!gardenBlocked(a.x,a.z),"blocked anchor "+a.id);
for(const x of [-19,0,19])assert(!gardenBlocked(x,4.5)&&!gardenBlocked(x,-24.1));
function route(points){for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.08);for(let j=0;j<=n;j++){const x=a[0]+(b[0]-a[0])*j/n,z=a[1]+(b[1]-a[1])*j/n;assert(!gardenBlocked(x,z),"route collision "+x+","+z);}}}
route([[0,-24.1],[0,-31.5],[0,-42.4],[0,-44.2],[0,-58.8],[0,-60.4]]);
for(const side of [-1,1])route([[0,-42.6],[side*9.4,-42.6],[side*9.4,-59.25],[0,-59.25],[0,-60.4]]);
for(let z=-45;z>=-57;z-=.2){assert(gardenBlocked(-5,z)&&gardenBlocked(5,z));assert(gardenBlocked(-2.2,z)&&gardenBlocked(2.2,z));assert(!gardenBlocked(0,z));assert.equal(gardenLocation(0,z).id,MONUMENTAL_BRIDGE.id);}
for(const r of [...RESERVE_WATER_AREAS,...RESERVE_BRIDGE_RAILS,...RESERVE_SHORE_RAILS,...RESERVE_PERIMETER_RAILS])assert(gardenBlocked((r.minX+r.maxX)/2,(r.minZ+r.maxZ)/2));
for(const p of RESERVE_FIXTURES)assert(gardenBlocked(p.x,p.z),p.id);
for(const a of RESERVE_ACTORS)assert(!gardenBlocked(a.x,a.z));
assert.equal(gardenLocation(0,-60.2).id,LAKE_LOOKOUT.id);
const world=JSON.parse(readFileSync(new URL("./data/world.json",import.meta.url),"utf8"));
const locate=o=>o&&typeof o==="object"?(o.id==="jardins_e_estufas_externas"?o:Object.values(o).map(locate).find(Boolean)):null;
const layout=locate(world).implementedLayout;assert.deepEqual(layout.bounds,gardenPlan.bounds);assert.deepEqual(layout.preReserveBounds,gardenExpansion.bounds);assert.equal(layout.additionalBridges,2);assert.equal(layout.botanicalReserveAndLake.additionalMonumentalBridge,1);
const engine=new NullEngine(),scene=new Scene(engine),camera=new ArcRotateCamera("garden-test",1.41,.94,22,new Vector3(0,1.05,5.25),scene);scene.activeCamera=camera;
const g=makeGreenhouseGarden(scene),baseMeshes=g.root.getChildMeshes().length,baseTriangles=g.root.getChildMeshes().reduce((n,m)=>n+m.getTotalIndices()/3,0),baseMats=scene.materials.length;
assert.equal(g.reserveStatus().active,0);g.updateReserve({x:0,z:-24.1},100);assert.equal(g.reserveStatus().active,1);g.updateReserve({x:0,z:-51.05},200);const stats=g.reserveStatus();assert.equal(stats.active,2);assert(stats.groups<=RESERVE_CHUNK_BUDGET.maxGroups&&stats.triangles<=RESERVE_CHUNK_BUDGET.maxTriangles);
assert.equal(g.root.getChildMeshes().length,baseMeshes+stats.groups+g.detailStatus().residentMeshes);assert.equal(scene.lights.length,0);assert(g.root.getChildMeshes().every(m=>!m.isPickable));
g.updateReserve({x:0,z:-30},300);assert.equal(g.reserveStatus().active,1);g.updateReserve({x:0,z:-15},400);assert.equal(g.reserveStatus().active,0);assert.equal(g.root.getChildMeshes().length,baseMeshes+g.detailStatus().residentMeshes);assert.equal(scene.materials.length,baseMats+g.detailStatus().materials);
g.updateReserve({x:0,z:-60.1});assert.equal(g.reserveStatus().active,2);const removal=g.dispose();assert.equal(removal.remainingChildren,0);assert.equal(scene.meshes.length,0);assert.equal(scene.materials.length,0);scene.dispose();engine.dispose();
const story={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"]},wallet={version:1,cutsceneCompleted:true,studentCoins:8,inventory:[]};
const packet=(x,z,s=story,w=wallet)=>({format:"Aurora.1",records:[{version:1,room:"garden",x,z},s,w,null,null]});
assert(gardenAuthorized(story,wallet));for(const [x,z] of [[0,5.25],[0,-24.1],[0,-36.2],[0,-51.05],[9.4,-51],[0,-60.2]])assert.doesNotThrow(()=>validatePortableJourney(packet(x,z)));
for(const [x,z] of [[5,-51],[2.2,-51],[5.6,-32.8],[0,-64]])assert.throws(()=>validatePortableJourney(packet(x,z)));
assert.throws(()=>validatePortableJourney(packet(0,-36.2,{...story,registration:4})));
console.log("GARDEN_RESERVE_LAKE_CONNECTIVITY_LEGACY_BRIDGES_WATER_RAILS_SAVE_BUDGET_PASS",JSON.stringify({oldCells:legacy.size,newCells:grid.size,connectedCells:seen.size,oldArea:legacy.size*step*step,addedReserveArea:reserveCells*step*step,addedLakeBanksBridgeArea:lakeCells*step*step,bridgeArea:bridgeCells*step*step,totalArea:grid.size*step*step,oldGroups:baseMeshes,oldTriangles:baseTriangles,newGroups:stats.groups,newTriangles:stats.triangles,chunks:stats.chunks}));
