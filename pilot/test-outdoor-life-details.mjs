import assert from "node:assert/strict";
import {NullEngine,Scene,ArcRotateCamera,Vector3,TransformNode} from "@babylonjs/core";
import {greenhouses,gardenBlocked,makeGreenhouseGarden} from "./src/greenhouse-garden.js";
import {OUTDOOR_DETAIL_BUDGET as B,outdoorLifePlan,createOutdoorLifeDetails} from "./src/outdoor-life-details.js";
const plan=outdoorLifePlan(greenhouses);
assert.equal(new Set(plan.map(p=>p.id)).size,plan.length);
for(const p of plan){
  assert(Number.isFinite(p.x)&&Number.isFinite(p.y)&&Number.isFinite(p.z));
  if(p.anchor){assert(Math.abs(p.x-p.anchor.x)<p.anchor.w/2&&Math.abs(p.z-p.anchor.z)<p.anchor.d/2,p.id);assert(gardenBlocked(p.x,p.z),p.id);}
  if(p.kind==="lily")assert(gardenBlocked(p.x,p.z)&&p.y<0,p.id);
  if(p.kind==="bird")assert(p.y-0.29>2.6,p.id);
  if(p.role==="wall-trellis"||p.role==="perimeter-pot")assert(gardenBlocked(p.x,p.z),p.id);
}
const total=(f)=>plan.filter(f).length;
const counts={
 reserveSpecimens:{before:24,added:total(p=>p.kind==="flora"&&p.role==="specimen"&&p.zone==="reserve")},
 westSpecimens:{before:40,added:total(p=>p.kind==="flora"&&p.role==="specimen"&&p.zone==="west")},
 eastSpecimens:{before:40,added:total(p=>p.kind==="flora"&&p.role==="specimen"&&p.zone==="east")},
 lilyPads:{before:8,added:total(p=>p.kind==="lily"&&p.role!=="water-flower")},
 hangingPlanters:{before:0,added:total(p=>p.kind==="hanging"&&p.role!=="perimeter-pot")},perimeterPots:{before:0,added:total(p=>p.role==="perimeter-pot")},
 animatedLeafSprigs:{before:0,added:total(p=>p.role==="moving-leaf")},
 flyingBirds:{before:0,added:total(p=>p.kind==="bird")},
 borderPlants:{before:0,added:total(p=>p.role==="border-plant")},treeUnderplants:{before:0,added:total(p=>p.role==="tree-underplant")},trellises:{before:0,added:total(p=>p.role==="wall-trellis")},waterFlowers:{before:0,added:total(p=>p.role==="water-flower")}
};
for(const [key,c] of Object.entries(counts)){c.after=c.before+c.added;c.percent=c.before?100*c.added/c.before:null;}
assert.deepEqual([counts.borderPlants.added,counts.treeUnderplants.added,counts.trellises.added,counts.perimeterPots.added,counts.waterFlowers.added],[32,24,30,24,6]);
assert.deepEqual([counts.reserveSpecimens.after,counts.westSpecimens.after,counts.eastSpecimens.after,counts.lilyPads.after],[72,120,120,24]);
const engine=new NullEngine(),scene=new Scene(engine);scene.activeCamera=new ArcRotateCamera("details-camera",1.4,.95,18,new Vector3(0,1,0),scene);
const parent=new TransformNode("details-test-root",scene),controller=createOutdoorLifeDetails(scene,parent,greenhouses);
const routes=[
 [{x:0,z:0},[]],[{x:0,z:-16},[]],[{x:0,z:-24},["reserve"]],[{x:0,z:-36},["reserve"]],
 [{x:-24,z:-36},["reserve","west"]],[{x:24,z:-36},["reserve","east"]],[{x:0,z:-51},["reserve","lake"]],[{x:0,z:-60},["reserve","lake"]]
];let max={triangles:0,groups:0,instances:0},t=0,results=[];
for(const [position,chunks] of routes){
 t+=200;controller.update(position,chunks,t);const s=controller.snapshot();
 assert(s.groups<=B.groups&&s.triangles<=B.triangles&&s.instances<=B.instances);
 assert(s.groups>0&&s.instances>0&&s.triangles>0);
 for(const m of parent.getChildMeshes()){assert(!m.isPickable&&!m.checkCollisions);assert(m.thinInstanceCount>0);}
 const submitted=parent.getChildMeshes().reduce((sum,m)=>sum+m.thinInstanceCount*m.getTotalIndices()/3,0);assert.equal(submitted,s.triangles);
 for(const key of Object.keys(max))max[key]=Math.max(max[key],s[key]);
 results.push({position,chunks,...s});
}
controller.update({x:0,z:-36},["reserve"],t+200);
const before=controller.snapshot().animationUpdates;
const birds=parent.getChildMeshes().find(m=>m.name.endsWith(" bird"));
assert(birds);const first=birds.thinInstanceGetWorldMatrices()[0].getTranslation().clone();
controller.update({x:0,z:-36},["reserve"],t+210);
assert.equal(controller.snapshot().animationUpdates,before);
controller.update({x:0,z:-36},["reserve"],t+400);
const moved=birds.thinInstanceGetWorldMatrices()[0].getTranslation();
assert(Vector3.Distance(first,moved)>.02,"bird path must actually move");
controller.update({x:190,z:190},[],t+600);assert.equal(controller.snapshot().instances,0);assert.equal(scene.meshes.length,0);assert.equal(scene.materials.length,0);
controller.dispose();parent.dispose();assert.equal(scene.lights.length,0);scene.dispose();engine.dispose();
console.log("OUTDOOR_LIFE_DETAIL_COUNTS_ROUTE_GEOMETRY_ANIMATION_BUDGET_PASS",JSON.stringify({counts,totalAdded:plan.length,max,results}));
