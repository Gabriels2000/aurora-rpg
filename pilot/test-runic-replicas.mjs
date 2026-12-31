import assert from "node:assert/strict";
import {ArcRotateCamera,NullEngine,Scene,Vector3} from "@babylonjs/core";
import {academicSectors,academicById,academicPlan,academicArrivalPosition,academicBlocked,academicLocation,academicActors,academicRouteChoices,canAccessAcademicSector,canAccessAcademicRoom,canRestoreAcademicPosition,makeAcademicSector} from "./src/academic-sectors.js";
import {SectorManager} from "./src/sector-manager.js";
const base={questStep:6,registration:5,spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],selectedHouse:"Aurora",prepared:true,year:1,masteredYear:0,permissions:[]};
const all={...base,year:8,masteredYear:7,seals:[1],permissions:academicSectors.flatMap(s=>[s.id,...s.rooms.map(r=>r.id)])};
import {mountReplica,exhibits,attachReplicaBench} from "./src/runic-replicas.js";
import {TransformNode} from "@babylonjs/core";
const id="academic-floor-7",plan=academicPlan(id,all),bench=plan.actors.find(a=>a.kind==="replica-bench");
assert(bench);assert(!academicBlocked(id,bench.x,bench.z,plan));
assert(!academicActors(id,base).some(a=>a.kind==="replica-bench"));
const engine=new NullEngine(),scene=new Scene(engine),root=new TransformNode("atelier",scene);
scene.activeCamera=new ArcRotateCamera("camera",1,1,5,Vector3.Zero(),scene);
const sector={root,plan,updateView(){},dispose(){root.dispose();}};
attachReplicaBench(scene,sector);sector.updateView(bench);
const seen=new Set();
for(let i=0;i<6;i++){
 const world=sector.replicas;seen.add(world.entry[0]);
 assert.equal(scene.meshes.length,2);assert.equal(scene.materials.filter(m=>m.name==="Ardósia e latão").length,1);
 const moving=scene.meshes[1],start=moving.getWorldMatrix().clone();
 scene.render();assert(world.advance());for(let t=0;t<12;t++)scene.render();
 assert(!moving.getWorldMatrix().equals(start));world.step();
}
assert.equal(seen.size,6);sector.updateView({x:0,z:0});assert.equal(scene.meshes.length,0);
sector.dispose();scene.dispose();engine.dispose();console.log("RUNIC_EXHIBITS_PASS",Array.from(seen));
