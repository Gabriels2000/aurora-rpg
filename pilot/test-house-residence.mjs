import assert from "node:assert/strict";
import {NullEngine,Scene} from "@babylonjs/core";
import {houseResidences,residenceById,residencePlan,residenceBlocked,residenceLocation,
  makeHouseResidence,canEnterResidence,canUseResidenceBed,residenceInteractions} from "./src/house-residence.js";

assert.equal(houseResidences.length,3);
for(const house of houseResidences){
  const{id,name,sector}=house,plan=residencePlan(id);
  assert.equal(residenceById(name),house);
  assert.equal(residenceById(sector),house);
  assert.equal(plan.rooms.length,2);
  assert.equal(residenceInteractions(id).length,8);
  assert(canUseResidenceBed(id,id));
  assert(!canUseResidenceBed(id,null));
  assert.equal(residenceLocation(id,0,2).label,house.common);
  assert.equal(residenceLocation(id,0,-7).label,house.dorm);
  assert(!canEnterResidence(id,{selectedHouse:id,registration:4}));
  assert(!canEnterResidence(id,{selectedHouse:null,registration:5}));
  assert(canEnterResidence(id,{selectedHouse:id,registration:5}));
  for(const other of houseResidences.filter(h=>h!==house)){
    assert(!canUseResidenceBed(id,other.id));
    assert(!canEnterResidence(id,{selectedHouse:other.id,registration:5}));
    assert(!canEnterResidence(id,{selectedHouse:other.id,registration:5,permissions:[id]}));
    assert(!canEnterResidence(id,{selectedHouse:other.id,registration:5,permissions:[{house:id,type:"password"}]}));
    assert(!canEnterResidence(id,{selectedHouse:other.id,registration:5,permissions:[{house:other.id,type:"invitation",verified:true}]}));
    assert(!canEnterResidence(id,{selectedHouse:other.id,registration:5,permissions:[{house:id,type:"unknown",verified:true}]}));
    assert(!canEnterResidence(id,{selectedHouse:other.id,registration:5,permissions:[{house:id,type:"password",verified:true,revoked:true}]}));
    for(const type of ["invitation","password","professor"])assert(canEnterResidence(id,{selectedHouse:other.id,registration:5,permissions:[{house:id,type,verified:true}]}));
  }
  // Center aisle links entry, communal, real divider door and beds.
  for(let z=7.5;z>=-11.9;z-=.1)assert(!residenceBlocked(id,0,z),id+" center aisle blocked at "+z);
  for(const x of [-5,-2,2,5])assert(residenceBlocked(id,x,-2),id+" missing divider wall "+x);
  for(const x of [-5.75,5.75])for(const z of [-9.65,-5.85]){
    assert(residenceBlocked(id,x,z),id+" bed footprint not blocked");
    assert(residenceBlocked(id,x,z+1.92),id+" chest footprint not blocked");
    assert(!residenceBlocked(id,Math.sign(x)*4.15,z),id+" no approach to bed");
  }
  for(const point of [[-7.6,0],[7.6,0],[0,-12.7],[0,9],[Infinity,0],[0,NaN]])assert(residenceBlocked(id,...point),id+" outside footprint");
  for(const a of Object.values(plan.anchors))assert(!residenceBlocked(id,a.x,a.z),id+" anchor blocked "+a.id);

  // BFS on a grid proves every furnished zone has a traversable route from entrance.
  const step=.25,key=(x,z)=>x+","+z;const queue=[[0,30]],visited=new Set([key(...queue[0])]);
  for(let i=0;i<queue.length;i++){
    const [x,z]=queue[i];
    for(const[dx,dz]of [[1,0],[-1,0],[0,1],[0,-1]]){
      const nx=x+dx,nz=z+dz,k=key(nx,nz);
      if(!visited.has(k)&&!residenceBlocked(id,nx*step,nz*step)){visited.add(k);queue.push([nx,nz]);}
    }
  }
  for(const [x,z] of [[0,-7],[-4.0,-9.5],[4,-9.5],[-4,-5.75],[4,-5.75],[-3,2.5],[3,3.25],[-2.75,-9.75],[2.75,-9.75]]){
    assert(visited.has(key(Math.round(x/step),Math.round(z/step))),id+" no physical path to "+x+","+z);
  }
}
assert.equal(residencePlan("unknown"),null);
assert(!canEnterResidence("unknown",{selectedHouse:"aurora",registration:5}));
assert(residenceBlocked("unknown",0,0));

const engine=new NullEngine(),scene=new Scene(engine);
const baseline=scene.meshes.length,baseMaterials=scene.materials.length,baseTextures=scene.textures.length;
for(const house of houseResidences){
  const sector=makeHouseResidence(scene,house.id);
  assert.equal(sector.stats.rooms,2);
  assert.equal(sector.stats.beds,4);
  assert.equal(sector.stats.chests,4);
  assert.equal(sector.stats.desks,2);
  assert.equal(sector.stats.surfaceTextures,4);
  assert.equal(scene.textures.length,baseTextures+4);
  assert(sector.stats.batches<=12&&sector.stats.batches>5,JSON.stringify(sector.stats));
  const triangles=sector.root.getChildMeshes().reduce((n,m)=>n+m.getTotalIndices()/3,0);
  assert(triangles<15000,"too many triangles: "+triangles);
  const audit=sector.dispose();assert.equal(audit.remainingChildren,0);
  assert.equal(scene.meshes.length,baseline);
  assert.equal(scene.materials.length,baseMaterials);
  assert.equal(scene.textures.length,baseTextures);
  assert(sector.dispose().disposed);
  console.log("HOUSE_RESIDENCE_SECTOR_PASS",house.id,sector.stats.batches,triangles);
}
scene.dispose();engine.dispose();
console.log("HOUSE_RESIDENCE_ACCESS_WALLS_ROUTES_FURNITURE_AND_DISPOSAL_PASS");
