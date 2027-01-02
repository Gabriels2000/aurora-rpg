import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {NullEngine,Scene,ArcRotateCamera,Vector3} from "@babylonjs/core";
import {gardenBlocked,gardenPlan,greenhouses,bridges,gardenActors,gardenSpawn,gardenReturn,makeGreenhouseGarden,gardenLocation} from "./src/greenhouse-garden.js";
import {gardenAnnexes,gardenExpansion,gardenRearBridges,gardenTerraces,gardenExpansionAtlas} from "./src/garden-expansion.js";
import {TEMPORUS_ENCOUNTER} from "./src/temporus-quest.js";
import {RESEARCH_RUNES} from "./src/research-data.js";
const oldRects=greenhouses.map(({x})=>({minX:x-5.3,maxX:x+5.3,minZ:-7.2,maxZ:7.2}));
oldRects.push(...bridges.map(b=>({minX:b.x-b.width/2,maxX:b.x+b.width/2,minZ:b.z-b.depth/2,maxZ:b.z+b.depth/2})));
const oldObs=greenhouses.flatMap(({x})=>[
  {minX:x-4.3,maxX:x-4.05,minZ:-5.8,maxZ:2.7},{minX:x+4.05,maxX:x+4.3,minZ:-5.8,maxZ:2.7},
  {minX:x-4.3,maxX:x+4.3,minZ:-5.8,maxZ:-5.55},{minX:x-4.3,maxX:x-1.45,minZ:2.4,maxZ:2.7},{minX:x+1.45,maxX:x+4.3,minZ:2.4,maxZ:2.7},
  ...[-1,1].flatMap(side=>[-3.8,-.7].map(z=>({minX:x+side*2.65-.62,maxX:x+side*2.65+.62,minZ:z-.87,maxZ:z+.87})))
]);
function oldBlocked(x,z){const c=(r,m)=>x>=r.minX-m&&x<=r.maxX+m&&z>=r.minZ-m&&z<=r.maxZ+m;return !oldRects.some(r=>c(r,-.34))||oldObs.some(r=>c(r,.34));}
let legacy=0,expanded=0;const step=.10;
for(let i=-220;i<=220;i++)for(let j=-261;j<=77;j++){
  const x=i*step,z=j*step;if(!oldBlocked(x,z)){legacy++;assert(!gardenBlocked(x,z),"Legacy route invalid "+x+","+z);}if(!gardenBlocked(x,z))expanded++;
}
const ratio=expanded/legacy;assert(ratio>=2&&ratio<=3,"Walkable area must be between 2 and 3 times baseline "+ratio);
for(const a of [gardenSpawn,gardenReturn,TEMPORUS_ENCOUNTER,...gardenActors,...RESEARCH_RUNES.filter(r=>r.room==="garden")])assert(!gardenBlocked(a.x,a.z),"Blocked legacy or new anchor "+a.id);
for(const a of gardenAnnexes){
  assert(!gardenBlocked(a.x,a.z));assert.equal(gardenLocation(a.x,a.z).id,a.id);
  // Real clear axis along both doors, side approach, and north patio.
  for(let i=0;i<131;i++)assert(!gardenBlocked(a.x,-8-i*.1));
  for(let i=0;i<262;i++)assert(!gardenBlocked(a.x+5.5,2-i*.1),"Annex perimeter seam "+a.id);
  for(const sign of [-1,1])assert(gardenBlocked(a.x+sign*4.65,-14.5),"Annex wall lacks collision");
}
for(const p of gardenExpansion.fixtures)assert(gardenBlocked(p.x,p.z),"Fixture lacks collision "+p.kind);
for(let x=-19;x<=19;x+=.1)assert(!gardenBlocked(x,4.5),"Old bridge");
for(let x=-20;x<=20;x+=.1)assert(!gardenBlocked(x,-24.1),"Rear bridge");
// Direct connection from the legacy bridge surface to the widened walkway.
for(let z=4.5;z>=-7;z-=.1)for(const x of [-9.5,-5.5,5.5,9.5])assert(!gardenBlocked(x,z),"Legacy bridge/side apron seam");
for(const b of gardenRearBridges){assert(gardenBlocked(b.x,-18));assert.equal(gardenLocation(b.x,b.z).id,b.id);}
for(const t of gardenTerraces)assert.equal(gardenLocation(t.x,t.z).id,t.id);
const world=JSON.parse(readFileSync(new URL("./data/world.json",import.meta.url)));
const locate=o=>o&&typeof o==="object"?(o.id==="jardins_e_estufas_externas"?o:Object.values(o).map(locate).find(Boolean)):null;
const layout=locate(world)?.implementedLayout;
assert(layout);assert.deepEqual(layout.bounds,gardenPlan.bounds);assert.deepEqual(layout.walkableAnnexes,gardenAnnexes.map(a=>a.label));
assert.equal(layout.additionalBridges,gardenRearBridges.length);assert.equal(gardenExpansionAtlas.length,6);
const e=new NullEngine(),s=new Scene(e),c=new ArcRotateCamera("test",1.41,.94,22,new Vector3(0,1.05,5.25),s);s.activeCamera=c;
const count=s.onBeforeRenderObservable.observers.length,g=makeGreenhouseGarden(s),roof=g.root.getChildMeshes().find(m=>m.name.includes("recortável"));
assert(roof?.isVisible);const meshes=g.root.getChildMeshes(),triangles=meshes.reduce((n,m)=>n+m.getTotalIndices()/3,0);
assert(meshes.length<=13);assert(triangles<=40000);assert.equal(s.lights.length,0);
for(const a of gardenAnnexes){c.target.set(a.x,1.05,a.z);s.onBeforeRenderObservable.notifyObservers(s);assert(!roof.isVisible);c.alpha+=Math.PI/2;s.onBeforeRenderObservable.notifyObservers(s);assert(!roof.isVisible);c.target.set(a.x,1.05,-24.1);s.onBeforeRenderObservable.notifyObservers(s);assert(roof.isVisible);}
g.dispose();assert.equal(s.onBeforeRenderObservable.observers.filter(o=>!o._willBeUnregistered).length,count);assert.equal(s.meshes.length,0);assert.equal(s.materials.length,0);s.dispose();e.dispose();
console.log("GARDEN_REAL_AREA_LEGACY_COORDS_FOUR_BRIDGES_COLLISIONS_ATLAS_ROOF_AND_DISPOSAL_PASS",{legacySquareM:legacy*.01,expandedSquareM:expanded*.01,ratio,batches:meshes.length,triangles});
