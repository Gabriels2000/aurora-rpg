import assert from "node:assert/strict";
import {NullEngine,Scene,TransformNode,FreeCamera,Vector3,Color3} from "@babylonjs/core";
import {createAmbientGovernor,createAmbientObjects,createPortraitAtlasMotion,portraitFrame,ambientInFrustum,AMBIENT_ACTIVE_CAP,AMBIENT_DISTANCE} from "./src/enchanted-ambient.js";
import {galleryExtensionDrawing,GALLERY_EXTENSION_FURNITURE} from "./src/gallery-expansion.js";
import {makeAcademicSector,academicPlan,academicBlocked} from "./src/academic-sectors.js";
const engine=new NullEngine(),scene=new Scene(engine),root=new TransformNode("ambient-test",scene);
let ticks=0,resets=0,disposed=0;
const gov=createAmbientGovernor({scene,reducedMotion:false});
for(const [id,x] of [["nearest",1],["second",2],["third",3],["distant",20]])gov.register({id,kind:"test",x,y:1,z:0,tick:()=>ticks++,reset:()=>resets++,dispose:()=>disposed++});
gov.update({x:0,z:0},0);assert.deepEqual(gov.snapshot().active,["nearest","second"]);assert.equal(ticks,AMBIENT_ACTIVE_CAP);
gov.update({x:0,z:0},.02);assert.equal(ticks,AMBIENT_ACTIVE_CAP,"animation sampled too frequently");
gov.update({x:100,z:0},.25);assert.equal(gov.snapshot().active.length,0);assert.equal(resets,2);
gov.update({x:19,z:0},.5);assert.deepEqual(gov.snapshot().active,["distant"]);gov.dispose();gov.dispose();assert.equal(disposed,4);
const motionless=createAmbientGovernor({scene,reducedMotion:true});motionless.register({id:"still",kind:"test",x:0,y:1,z:0,tick:()=>assert.fail("reduced motion ran animation")});motionless.update({x:0,z:0},0);assert.equal(motionless.snapshot().active.length,0);motionless.dispose();
const camera=new FreeCamera("view",new Vector3(0,1,-5),scene);camera.setTarget(new Vector3(0,1,0));scene.activeCamera=camera;camera.getViewMatrix(true);camera.getProjectionMatrix(true);
assert(ambientInFrustum({x:0,y:1,z:0},camera));assert(!ambientInFrustum({x:0,y:1,z:-20},camera));scene.activeCamera=null;
let uploads=0,draw=0;const context={save(){},restore(){},translate(){},fillRect(){draw++},beginPath(){},moveTo(){},quadraticCurveTo(){},stroke(){},ellipse(){},fill(){}};
const portrait=createPortraitAtlasMotion({update(){uploads++;}},context);portrait.apply(0,"neutral");portrait.flush();assert.equal(uploads,0);
portrait.apply(0,"blink");portrait.apply(1,"left");portrait.flush();assert.equal(uploads,1);assert.equal(draw,4);portrait.apply(0,"blink");portrait.flush();assert.equal(uploads,1);
portrait.apply(0,"neutral");portrait.flush();assert.equal(uploads,2);assert(["neutral","left","right","blink"].includes(portraitFrame(3.8,0)));
const objectGov=createAmbientGovernor({scene,reducedMotion:false}),objects=createAmbientObjects(scene,root,{prefix:"test",governor:objectGov});
objects.armor(0,1.83,0,{stone:Color3.Gray(),shadow:Color3.Black(),brass:Color3.Yellow()});objects.quill(7,1.2,0);objects.globe(20,1.5,0,1.4);
assert.equal(objects.meshes.length,3);assert(objects.meshes.every(m=>!m.isPickable&&!m.checkCollisions));
objectGov.update({x:0,z:0},0);objectGov.update({x:0,z:0},.25);assert(objectGov.snapshot().entries.find(a=>a.kind==="armadura").yaw!==0);assert(objectGov.snapshot().entries.find(a=>a.kind==="pena").y!==1.2);
objectGov.update({x:20,z:0},.5);assert.deepEqual(objectGov.snapshot().active,["study-globe"]);assert(objectGov.snapshot().entries.find(a=>a.kind==="globo").yaw!==0);
objectGov.dispose();objects.dispose();objects.dispose();assert.equal(root.getChildMeshes().length,0);assert.equal(scene.materials.length,0);
const calls=[],dummy=()=>({rotation:{}});galleryExtensionDrawing({box:dummy,cone:dummy,orb:dummy,picture:dummy,lantern:dummy,m:{},ambientArmor:(x,y,z)=>calls.push({kind:"l7-armor",x,z}),ambientQuill:(x,y,z,id)=>calls.push({kind:"l7-reading",x,z,id})});
assert.equal(new Set(calls.filter(c=>c.kind==="l7-reading").map(c=>c.id)).size,2);
assert.equal(calls.length,3,"armor + two reading quills");for(const call of calls){assert(GALLERY_EXTENSION_FURNITURE.some(a=>a.kind===call.kind&&Math.abs(call.x-a.x)<=a.w/2&&Math.abs(call.z-a.z)<=a.d/2));}
const state={questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,prepared:true,litLanterns:["lantern1","lantern2","lantern3"],permissions:["academic-floor-4","academic-floor-8"],year:1};
for(const id of ["academic-floor-4","academic-floor-8"]){
 const s=makeAcademicSector(scene,id,state);const entries=s.ambientStatus().entries;assert.equal(entries.length,id==="academic-floor-4"?2:1);assert.equal(entries.filter(a=>a.kind==="globo").length,1);if(id==="academic-floor-4")assert.equal(entries.filter(a=>a.kind==="form-study").length,1);assert.equal(s.ambientStatus().cap,1);assert(s.stats.batches<=11);assert.equal(s.root.getChildMeshes().length,s.stats.batches);
 const plan=academicPlan(id,state),r=plan.rooms.find(r=>r.id===(id==="academic-floor-4"?"sala_de_magia_i":"observatorio_da_torre_norte"));assert(r&&!r.locked);assert(!academicBlocked(id,r.x,r.z,plan));
 s.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.materials.length,0);assert.equal(scene.textures.length,0);
}
scene.dispose();engine.dispose();console.log("ENCHANTED_AMBIENT_NEAREST_FRUSTUM_CADENCE_REDUCED_MOTION_FOOTPRINTS_BUDGET_DISPOSAL_PASS");
