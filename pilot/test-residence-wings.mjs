import assert from "node:assert/strict";
import {NullEngine,Scene} from "@babylonjs/core";
import {houseResidences,residencePlan,residenceBlocked,residenceLocation,residenceInteractions,makeHouseResidence} from "./src/house-residence.js";
import {residenceWings,validHousingWing,wingAssignmentAllowed,canEnterPrivateWing,
  privateResidenceWingPlan,wingGateActors} from "./src/residence-wings.js";
assert(validHousingWing(null));assert(validHousingWing(undefined));assert(!validHousingWing("unknown"));assert(!validHousingWing(true));
assert(wingAssignmentAllowed({ownHouse:true,registration:5,selectedWing:null}));
for(const w of residenceWings){
  assert(validHousingWing(w.id));
  assert(!wingAssignmentAllowed({ownHouse:true,registration:5,selectedWing:w.id}));
  assert(!wingAssignmentAllowed({ownHouse:false,registration:5,selectedWing:null}));
  assert(!canEnterPrivateWing(w.id,{ownHouse:true,registration:5,selectedWing:null}));
  assert(!canEnterPrivateWing(w.id,{ownHouse:false,registration:5,selectedWing:w.id}));
  assert(!canEnterPrivateWing(w.id,{ownHouse:true,registration:4,selectedWing:w.id}));
  assert(!canEnterPrivateWing(w.id,{ownHouse:true,registration:5,selectedWing:w.id,year:2}));
  assert(canEnterPrivateWing(w.id,{ownHouse:true,registration:5,selectedWing:w.id,year:1}));
}
for(const house of houseResidences){
  const legacy=residencePlan(house.id);
  assert.equal(legacy.rooms.length,2);
  for(const gate of wingGateActors)assert(residenceBlocked(house.id,Math.sign(gate.x)*7.6,gate.z));
  for(const w of residenceWings){
    const sign=w.side,id=w.id,p=residencePlan(house.id,id),pr=privateResidenceWingPlan(id);
    assert.equal(p.rooms.length,4);
    assert(p.bounds.maxX-p.bounds.minX>30);
    assert.equal(pr.beds.length,6);
    // A legacy position that was walkable remains walkable after assignment.
    for(let x=-7.2;x<=7.2;x+=.16)for(let z=-12.1;z<=8.1;z+=.16){
      if(!residenceBlocked(house.id,x,z))assert(!residenceBlocked(house.id,x,z,id),"old position invalidated "+x+","+z);
    }
    assert(residenceBlocked(house.id,-sign*7.6,5.75,id),"unassigned wing opened");
    assert(!residenceBlocked(house.id,sign*7.6,5.75,id),"assigned entry blocked");
    for(let u=6.9;u<=13.0;u+=.1)assert(!residenceBlocked(house.id,u*sign,5.75,id),"door route disconnected "+u+","+id);
    for(const b of pr.beds){
      assert(residenceBlocked(house.id,b.u*sign,b.z,id));
      assert(residenceBlocked(house.id,b.u*sign,b.z+b.direction*1.72,id));
      assert(!residenceBlocked(house.id,b.u*sign,b.z+b.direction*2.9,id));
    }
    for(const a of Object.values(pr.anchors))assert(!residenceBlocked(house.id,a.x,a.z,id),a.id+" anchor blocked");
    assert(residenceLocation(house.id,16*sign,3,id).label.includes(w.dorm));
    assert.equal(residenceLocation(house.id,0,-7,id).label,house.dorm);
    assert(residenceInteractions(house.id,id).some(a=>a.id==="residence-private-rest"));
    // Test physical connectivity from old shared room to every new actor, not
    // merely geometric bounds. Grid BFS traverses both genuine door openings.
    const step=.25,key=(x,z)=>x+","+z,start=[0,24],queue=[start],seen=new Set([key(...start)]);
    for(let i=0;i<queue.length;i++){
      const [x,z]=queue[i];
      for(const[dx,dz]of [[1,0],[-1,0],[0,1],[0,-1]]){
        const nx=x+dx,nz=z+dz,k=key(nx,nz);
        if(!seen.has(k)&&!residenceBlocked(house.id,nx*step,nz*step,id)){seen.add(k);queue.push([nx,nz]);}
      }
    }
    for(const a of Object.values(pr.anchors))assert(seen.has(key(Math.round(a.x/step),Math.round(a.z/step))),"unreachable "+a.id);
  }
}
const engine=new NullEngine(),scene=new Scene(engine),before=scene.meshes.length,materials=scene.materials.length,textures=scene.textures.length;
for(const house of houseResidences)for(const wing of residenceWings){
  const sector=makeHouseResidence(scene,house.id,wing.id);
  assert.equal(sector.stats.privateWing,wing.id);
  assert.equal(sector.stats.privateBeds,6);
  assert.equal(sector.stats.rooms,4);assert.equal(sector.stats.beds,10);
  assert(sector.stats.batches<=12);assert.equal(sector.stats.surfaceTextures,4);assert.equal(scene.textures.length,textures+4);
  const tris=sector.root.getChildMeshes().reduce((n,m)=>n+m.getTotalIndices()/3,0);
  assert(tris<12000,"triangle budget exceeded "+tris);
  assert(sector.dispose().disposed);
  assert.equal(scene.meshes.length,before);assert.equal(scene.materials.length,materials);assert.equal(scene.textures.length,textures);
  console.log("PRIVATE_HOUSE_WING_GEOMETRY_PASS",house.id,wing.id,sector.stats.batches,tris);
}
scene.dispose();engine.dispose();
console.log("RESIDENCE_WINGS_LEGACY_COLLISION_PRIVATE_ASSIGNMENT_AND_ROUTES_PASS");
