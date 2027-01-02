import assert from "node:assert/strict";
import {NullEngine,Scene,TransformNode} from "@babylonjs/core";
import {HOUSE_PORTALS,housePortalByHouse,housePortalAvailable,mountHousePortals,housePortalAtlasEntries,paintHousePortalPins,RAIZALTA_VESTIBULE} from "./src/house-portals.js";
import {blocked,plan} from "./src/reception.js";
import {buildCastleMasterplan} from "./src/castle-masterplan.js";
import {academicStateFromSave} from "./src/academic-access.js";
import {canEnterResidence,residencePlan} from "./src/house-residence.js";
import {validatePortableJourney} from "./src/journey.js";
import {readFileSync} from "node:fs";
const courtyard=JSON.parse(readFileSync(new URL("./public/assets/courtyard_meta.json",import.meta.url)));
const base={version:1,questStep:6,registration:5,spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"]};
const wallet={version:1,studentCoins:0,inventory:[],cutsceneCompleted:true};
assert.equal(HOUSE_PORTALS.length,3);
const atlasEntries=housePortalAtlasEntries(id=>id==="aurora");
assert.deepEqual(atlasEntries.map(a=>[a.initial,a.allowed]),[["A",true],["B",false],["R",false]]);
const calls=[],canvasMock={save(){},restore(){},fillRect(...args){calls.push(args);},strokeRect(){},fillText(){},beginPath(){},arc(){},fill(){},stroke(){}};
assert.equal(paintHousePortalPins(canvasMock,atlasEntries,(x,z)=>({x:200-x*5,y:300+z*5}),400,400),3);
assert.equal(calls.length,3);
for(const own of HOUSE_PORTALS){
 const story={...base,selectedHouse:own.house[0].toUpperCase()+own.house.slice(1)};
 const master=buildCastleMasterplan({courtyard,academicState:academicStateFromSave(story,wallet),canEnterHall:true,canEnterGarden:true,canEnterResidence:id=>canEnterResidence(id,story),privateWingFor:()=>null,currentSector:own.destination,residencePortalReturn:own.id});
 for(const portal of HOUSE_PORTALS){
  assert(!blocked(portal.x,portal.z));assert.equal(plan.anchors[portal.id],portal);
  assert.equal(housePortalAvailable(portal.id,{x:portal.x,y:0,z:portal.z},story,blocked).ok,own===portal);
  assert.equal(housePortalAvailable(portal.id,{x:portal.x,y:2,z:portal.z},story,blocked).reason,"approach");
  assert.equal(housePortalAvailable(portal.id,{x:portal.x,y:0,z:portal.z}, {...story,registration:4},blocked).reason,"permission");
  assert(master.sectors.find(s=>s.id==="hall").rooms.some(r=>r.id===portal.id&&r.status==="accessible"));
  assert.equal(master.edges.find(e=>e.mode==="house-portal"&&e.to===portal.destination).allowed,portal===own);
 }
 assert.equal(master.edges.find(e=>e.mode==="house-portal-return").toActor,own.id);
 const p=residencePlan(own.house).anchors.entrance;
 const backup={format:"Aurora.1",records:[{version:1,room:own.destination,x:p.x,z:p.z,residencePortalReturn:own.id},story,wallet,null,null]};
 assert.deepEqual(validatePortableJourney(backup),backup);
 const forged=structuredClone(backup);forged.records[0].residencePortalReturn=HOUSE_PORTALS.find(a=>a!==own).id;
 assert.throws(()=>validatePortableJourney(forged));
 const legacy=structuredClone(backup);delete legacy.records[0].residencePortalReturn;assert.deepEqual(validatePortableJourney(legacy),legacy);
}
const engine=new NullEngine(),scene=new Scene(engine),parent=new TransformNode("test-parent",scene);
const before=scene.meshes.length,matBefore=scene.materials.length;const mounted=mountHousePortals(scene,parent);
assert.equal(mounted.snapshot().batches,13);assert.equal(scene.lights.length,0);
const brumaMeshes=mounted.root.getChildMeshes().filter(m=>m.name.startsWith("Casa brumafria"));
assert.equal(brumaMeshes.length,3);
for(const mesh of brumaMeshes){mesh.computeWorldMatrix(true);assert(mesh.getBoundingInfo().boundingBox.maximumWorld.y<2.445,mesh.name+":"+mesh.getBoundingInfo().boundingBox.maximumWorld.y);}
assert(mounted.snapshot().doors.every(d=>d.visible&&d.progress===0));
assert(RAIZALTA_VESTIBULE.outerFace>=13.5);
assert(blocked(RAIZALTA_VESTIBULE.outerFace,-27.4));
assert(!blocked(11.7,-27.4));
assert(RAIZALTA_VESTIBULE.entryGapMinZ<-29.95&&RAIZALTA_VESTIBULE.entryGapMaxZ>-29.95);
for(let x=8.5;x<=11.7;x+=.2)assert(!blocked(x,-29.95),"Original navigable crossing must remain open");
mounted.updateView({x:11.7,y:0,z:-27.4},{x:12.0,y:2.7,z:-23.8},{nearMode:true});
assert(mounted.snapshot().alcove.outer&&mounted.snapshot().alcove.inner&&mounted.snapshot().alcove.ceiling);
mounted.updateView({x:11.7,y:0,z:-27.4},{x:20,y:9,z:-23.8},{nearMode:false});
assert(!mounted.snapshot().alcove.outer||!mounted.snapshot().alcove.ceiling);
assert(mounted.open("aurora"));for(let i=0;i<10;i++)mounted.update(.1);
assert.equal(mounted.snapshot().doors.find(d=>d.house==="aurora").progress,1);
assert(mounted.snapshot().doors.filter(d=>d.house!=="aurora").every(d=>d.progress===0));
mounted.dispose();assert.equal(scene.meshes.length,before);assert.equal(scene.materials.length,matBefore);
scene.dispose();engine.dispose();
console.log("HOUSE_PORTALS_DISTINCT_ACCESS_ATLAS_LEGACY_AND_PORTABLE_RETURN_PASS",HOUSE_PORTALS.map(p=>p.id));
