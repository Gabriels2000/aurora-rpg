import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {NullEngine,Scene} from "@babylonjs/core";
import {makeCourtyardFacade} from "./src/courtyard-facade.js";
import {gardenGatewayColliders,gardenGate} from "./src/greenhouse-garden.js";
import {ARRIVAL_EXTENSION_BOUNDS,ARRIVAL_EXTENSION_OBSTACLES,ARRIVAL_EXTENSION_BUDGET,ARRIVAL_EXTENSION_PROPS,extendArrivalCourtyard,arrivalExtensionBlocked,canRestoreAddedArrivalPosition} from "./src/arrival-court-plan.js";
import {createArrivalExtensionController} from "./src/arrival-court-extension.js";
import {validatePortableJourney} from "./src/journey.js";
const old=JSON.parse(readFileSync(new URL("./public/assets/courtyard_meta.json",import.meta.url),"utf8"));
for(const [id,x,z,rx,rz] of [["benchWest",-8,7,1.3,.34],["benchEast",8,7,1.3,.34],["pineWest",-11,9,.22,.22],["pineEast",11,9,.22,.22],["lantern1",-6.8,-4.7,.14,.14],["lantern2",6.8,-4.7,.14,.14],["elowen",0,-1.5,.57,.57]])old.obstacles.push({id,minX:x-rx,maxX:x+rx,minZ:z-rz,maxZ:z+rz});
old.obstacles.push(...gardenGatewayColliders);old.anchors[gardenGate.id]=gardenGate;
const expanded=extendArrivalCourtyard(old),contains=(r,x,z,m)=>x>=r.minX+m&&x<=r.maxX-m&&z>=r.minZ+m&&z<=r.maxZ-m;
const blocked=(p,x,z)=>!contains(p.bounds,x,z,.34)||!p.walkable.some(r=>contains(r,x,z,.34))||p.obstacles.some(r=>contains(r,x,z,-.34));
assert.deepEqual(expanded.anchors,old.anchors);assert.equal(Object.keys(expanded.anchors).length,8);assert.deepEqual(expanded.walkable[0],old.walkable[0]);assert.equal(expanded.bounds.maxZ,58.4);
let oldCells=0,newCells=0;const grid=new Set(),step=.25;
for(let x=-12;x<=12;x+=step)for(let z=-12;z<=58.25;z+=step){
 if(!blocked(old,x,z)){oldCells++;assert(!blocked(expanded,x,z),"legacy saved position invalidated "+x+","+z);}
 if(!blocked(expanded,x,z)){newCells++;grid.add(Math.round(x/step)+","+Math.round(z/step));}
}
const start="0,40",queue=[start],seen=new Set(queue);assert(grid.has(start));
for(let i=0;i<queue.length;i++){const [x,z]=queue[i].split(",").map(Number);for(const [dx,dz] of [[0,1],[0,-1],[1,0],[-1,0]]){const k=(x+dx)+","+(z+dz);if(grid.has(k)&&!seen.has(k)){seen.add(k);queue.push(k);}}}
assert.equal(seen.size,grid.size,"new isolated walkable cells");const ratio=(newCells/oldCells);assert(ratio>=2.5&&ratio<=3.0,ratio);
const route=[[0,10],[7.6,11],[7.6,17.2],[0,22.5],[0,49.5]];
for(let i=1;i<route.length;i++){const a=route[i-1],b=route[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.1);for(let j=0;j<=n;j++)assert(!blocked(expanded,a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n),"route blocked at leg "+i);}
for(const p of ARRIVAL_EXTENSION_PROPS)assert(arrivalExtensionBlocked(p.x,p.z),p.id);
assert(arrivalExtensionBlocked(0,15));assert(arrivalExtensionBlocked(0,58.3));assert(arrivalExtensionBlocked(12.2,32));assert(!arrivalExtensionBlocked(0,49));
const engine=new NullEngine(),scene=new Scene(engine);
const originalFacade=makeCourtyardFacade(scene);for(const bound of originalFacade[0].metadata.terrainBounds.filter(b=>b.kind==="edge"&&b.minZ>=13.05&&b.maxX>-12&&b.minX<12)){
 for(const x of [bound.minX,(bound.minX+bound.maxX)/2,bound.maxX])for(const z of [bound.minZ,(bound.minZ+bound.maxZ)/2,bound.maxZ])assert(arrivalExtensionBlocked(x,z),"new walkability intersects original south visual solid");
}
for(const m of originalFacade){const mat=m.material;m.dispose(false,false);mat.dispose(false,false);}
const baseMaterialCount=scene.materials.length;const c=createArrivalExtensionController(scene);c.update(true,10);assert.equal(c.snapshot().active,0);c.update(true,11.5);assert.equal(c.snapshot().active,1);c.update(true,45);const stats=c.snapshot();assert.equal(stats.active,2);assert(stats.groups<=ARRIVAL_EXTENSION_BUDGET.maxGroups&&stats.triangles<=ARRIVAL_EXTENSION_BUDGET.maxTriangles);c.update(true,15);assert.equal(c.snapshot().active,1);c.update(true,0);assert.equal(c.snapshot().active,0);assert.equal(scene.meshes.length,0);c.update(true,45);assert.equal(c.snapshot().active,2);c.update(false,45);assert.equal(c.snapshot().active,0);assert.equal(scene.meshes.length,0);assert.equal(scene.materials.length,baseMaterialCount);c.dispose();scene.dispose();engine.dispose();
const story={version:1,questStep:0,registration:0,selectedHouse:null,spellUnlocked:false,litLanterns:[]};
const packet=(x,z)=>({format:"Aurora.1",records:[{version:1,room:"court",x,z},story,null,null,null]});
assert.doesNotThrow(()=>validatePortableJourney(packet(0,49.5)));assert.doesNotThrow(()=>validatePortableJourney(packet(0,10)));assert.doesNotThrow(()=>validatePortableJourney(packet(0,-30)));
for(const [x,z] of [[0,59],[12.2,50],[10.5,20.5],[0,55.1]]){assert(!canRestoreAddedArrivalPosition(x,z));assert.throws(()=>validatePortableJourney(packet(x,z)));}
console.log("ARRIVAL_COURT_LEGACY_GRID_CONNECTED_AREA_COLLISION_STREAM_SAVE_PASS",JSON.stringify({oldCells,newCells,ratio,oldWalkableSquare:oldCells*step*step,newWalkableSquare:newCells*step*step,...stats}));
