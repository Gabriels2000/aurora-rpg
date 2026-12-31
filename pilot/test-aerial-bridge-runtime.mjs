import assert from "node:assert/strict";
import {NullEngine,Scene,Vector3,Ray,ArcRotateCamera,Camera,VertexBuffer} from "@babylonjs/core";
import {ACADEMIC_ACCESS_EVENTS,grantAcademicAccess,emptyAcademicAccess,academicStateFromSave} from "./src/academic-access.js";
import {makeAcademicSector,academicPlan} from "./src/academic-sectors.js";
import {makeCorujal} from "./src/corujal.js";
import {buildCastleMasterplan} from "./src/castle-masterplan.js";
import {validatePortableJourney} from "./src/journey.js";
import {AERIAL_BRIDGE_ID as id,AERIAL_PORTALS} from "./src/aerial-bridge-geometry.js";
import {aerialBridgeById,canEnterAerialBridge,aerialBridgePlan,aerialBridgeSourceActor,aerialBridgeRecovery,aerialBridgeBlocked} from "./src/aerial-bridge.js";
const story={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"]},wallet={version:1,cutsceneCompleted:true,studentCoins:0,inventory:[]};
let access=emptyAcademicAccess();
for(const e of ACADEMIC_ACCESS_EVENTS){const r=grantAcademicAccess(access,{...story,prepared:true},{sectorId:e.source,actorId:e.actor});assert(r.changed,e.id);access=r.progress;}
const full={...story,academicAccess:access},state=academicStateFromSave(full,wallet),locked=academicStateFromSave(story,wallet);
assert(canEnterAerialBridge(id,state));assert(!canEnterAerialBridge(id,locked));
const backup=(s,x=0,z=0)=>({format:"Aurora.1",records:[{version:1,room:id,x,z},s,wallet,null,null]});
assert.deepEqual(validatePortableJourney(backup(full)),backup(full));
for(const [s,x,z] of [[story,0,0],[full,0,1.25],[full,99,0],[full,0,Infinity]])assert.throws(()=>validatePortableJourney(backup(s,x,z)));
const bridge=aerialBridgePlan(id,state);
assert.equal(aerialBridgeRecovery(id,{...state,temporaryRestrictions:["academic-north-tower"]},2).sector,"messenger-tower");
assert.equal(aerialBridgeRecovery(id,{...state,temporaryRestrictions:["messenger-tower"]},-2).sector,"academic-north-tower");
assert.equal(aerialBridgeRecovery(id,{...state,temporaryRestrictions:["academic-north-tower","messenger-tower"]}),null);
const master=buildCastleMasterplan({academicState:state,canEnterHall:true,canEnterGarden:true,canEnterCloister:true,canEnterResidence:()=>false,currentSector:id});
assert.equal(master.sectors.find(s=>s.id===id).status,"accessible");
const edges=master.edges.filter(e=>e.from===id||e.to===id);assert.equal(edges.length,4);assert(edges.every(e=>e.allowed&&e.mode==="physical-bridge"));
assert.equal(master.counts.academicRooms,55);assert.equal(master.counts.levels,8);
const denied=buildCastleMasterplan({academicState:locked,canEnterHall:true,canEnterGarden:true,canEnterCloister:false,canEnterResidence:()=>false,currentSector:"court"});
assert.equal(denied.sectors.find(s=>s.id===id).status,"locked");assert(!denied.edges.some(e=>e.from===id||e.to===id));
const e=new NullEngine(),scene=new Scene(e),cam=new ArcRotateCamera("camera",.5,1.05,4,new Vector3(-8,1.5,-7.4),scene);scene.activeCamera=cam;
// Actual triangle ray at the center of each authored doorway, short segment
// through just the old boundary. No debug position or fake visual mask.
function wallHits(world,portal,y){
 const ray=new Ray(new Vector3(portal.x+.52,y,portal.z),new Vector3(-1,0,0),1.04);let hits=0;
 for(const m of world.root.getChildMeshes().filter(m=>m.isEnabled())){
  const p=m.getVerticesData(VertexBuffer.PositionKind),idx=m.getIndices();if(!p||!idx)continue;const matrix=m.computeWorldMatrix(true);
  const point=i=>Vector3.TransformCoordinates(Vector3.FromArray(p,i*3),matrix);
  for(let i=0;i<idx.length;i+=3){const h=ray.intersectsTriangle(...idx.slice(i,i+3).map(point));if(h&&h.distance<=1.04)hits++;}
 }
 return hits;
}
for(const open of [false,true]){
 const n=makeAcademicSector(scene,"academic-north-tower",{...state,aerialBridgeOpen:open});assert.equal(n.plan.aerialBridgeOpen,open);
 cam.mode=Camera.PERSPECTIVE_CAMERA;n.updateView(cam.target);scene.render();
 const g=AERIAL_PORTALS["academic-north-tower"],lo=wallHits(n,g,.75),upper=wallHits(n,g,2.20);assert(open?lo===0&&upper===0:lo>0&&upper>0,JSON.stringify({open,lo,upper}));
 assert.equal(JSON.stringify(n.plan.walkable),JSON.stringify(academicPlan("academic-north-tower",state).walkable));n.dispose();
 const c=makeCorujal(scene,{aerialBridgeOpen:open,reducedMotion:true});assert.equal(c.aerialBridgeOpen,open);
 const gp=AERIAL_PORTALS["messenger-tower"],hits=wallHits(c,gp,6.75);assert(open?hits===0:hits>0,JSON.stringify({open,hits}));
 assert(c.stats().triangles<=25000);c.dispose();
}
scene.dispose();e.dispose();
console.log("AERIAL_BRIDGE_RUNTIME_PORTALS_PHYSICAL_GEOMETRY_ATLAS_PORTABLE_RECOVERY_PASS");
