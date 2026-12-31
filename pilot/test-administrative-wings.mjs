import assert from "node:assert/strict";
import {blocked,plan,stops,hallLocation} from "./src/reception.js";
import {offices,officeRoofs,officeScenicCameraVolumes,officeScenicCameraBlocked} from "./src/administrative-wings.js";
import {NullEngine,Scene,Mesh,MeshBuilder,StandardMaterial,TransformNode} from "@babylonjs/core";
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
  assert(!blocked(27*s,-17));assert(blocked(40.5*s,-17));
  assert.throws(()=>validatePortableJourney(backup(pos("hall",99*s,-17),base)));
  assert(blocked(13.64*s,-22));
}
assert.equal(officeScenicCameraVolumes.length,38);
for(const v of officeScenicCameraVolumes)assert(officeScenicCameraBlocked(v.x,v.z,v.y),v.kind);
for(const side of [-1,1]){
 assert(!officeScenicCameraBlocked(side*38.2,-17.05,1.4));
 assert(!officeScenicCameraBlocked(side*33,-24.1,1.2),"camera can remain below overhead deck");
 assert(!blocked(side*38.2,-17.05),"walking unchanged");
}
console.log("OFFICE_BAYS_DESKS_PERIMETER_AND_SAVE_PASS");
// Roof exit bug: office roofs show inside, hide back at the reception desks.
const engine=new NullEngine(),scene=new Scene(engine),root=new TransformNode("t",scene);
const walnut=new StandardMaterial("w",scene);
const updateRoofs=officeRoofs({scene,root,Mesh,MeshBuilder,upperWall:()=>{},walnut});
const roofMeshes=scene.meshes.filter(m=>m.name.includes("tesouras")||m.name.includes("forro"));
assert.equal(roofMeshes.length,2);
for(const m of roofMeshes){
 m.computeWorldMatrix(true);const bb=m.getBoundingInfo().boundingBox,dir=m.name.includes("tesouras"),side=dir?1:-1;
 assert(side>0?bb.maximumWorld.x>=39.5:bb.minimumWorld.x<=-39.5,"extension has no physical roof");
 assert(Math.abs(bb.maximumWorld.y-(dir?8.42:7.37))<.015,"roof height changed");
 assert(m.getTotalIndices()/3<800,"roof ornament geometry exceeded budget");
 assert.equal(m.material,walnut);assert.equal(m.isPickable,false);
}
assert(!roofMeshes.some(m=>m.isEnabled()),"roofs start hidden");
updateRoofs({x:20,z:-20},{y:3},true);
assert(roofMeshes.find(m=>m.name.includes("tesouras")).isEnabled(),"director roof inside");
updateRoofs({x:7,z:-18},{y:3},true);
assert(!roofMeshes.some(m=>m.isEnabled()),"roof left hanging over reception after exit");
updateRoofs({x:-20,z:-20},{y:3},false);
assert(!roofMeshes.some(m=>m.isEnabled()),"classic view keeps roofs hidden");
updateRoofs({x:-20,z:-20},{y:3},true);
assert(roofMeshes.find(m=>m.name.includes("forro")).isEnabled(),"registry roof inside");
for(const x of [-37.8,37.8]){
 updateRoofs({x,z:-20},{y:2.6},true);
 assert.equal(roofMeshes.filter(m=>m.isEnabled()).length,1);
 assert(roofMeshes.find(m=>m.name.includes(x>0?"tesouras":"forro")).isEnabled());
 updateRoofs({x,z:-20},{y:2.6},false);
 assert(!roofMeshes.some(m=>m.isEnabled()),"classic cutaway must still remove full roof");
}
scene.dispose();engine.dispose();
console.log("OFFICE_ROOF_EXIT_HYSTERESIS_PASS");
